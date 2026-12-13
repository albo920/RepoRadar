import { readdir, readFile, stat } from "node:fs/promises";
import path from "node:path";
import { issue, SEVERITY, SECRET_PATTERNS, TEXT_EXTENSIONS } from "./rules.js";

const SKIP_DIRS = new Set([".git", "node_modules", "dist", "build", "coverage", ".next", ".turbo", "vendor"]);
const MAX_FILES = 5000;
const MAX_FILE_BYTES = 1024 * 1024;

async function walk(root) {
  const found = [];
  async function visit(dir) {
    let entries;
    try { entries = await readdir(dir, { withFileTypes: true }); } catch { return; }
    for (const entry of entries) {
      if (found.length >= MAX_FILES) return;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        // Keep .github so CI workflows can be detected; skip other hidden/generated trees.
        if (!SKIP_DIRS.has(entry.name) && (!entry.name.startsWith(".") || entry.name === ".github")) await visit(full);
      } else if (entry.isFile()) {
        found.push(full);
      }
    }
  }
  await visit(root);
  return found;
}

function relative(root, file) {
  return path.relative(root, file).split(path.sep).join("/");
}

export async function scanProject(target = process.cwd()) {
  const root = path.resolve(target);
  const rootStat = await stat(root).catch(() => null);
  if (!rootStat?.isDirectory()) throw new Error(`Not a directory: ${root}`);

  const files = await walk(root);
  const names = new Set(files.map(file => relative(root, file)));
  const issues = [];
  const add = (...args) => issues.push(issue(...args));

  if (![...names].some(name => /^README(?:\.[^/]*)?$/i.test(name))) {
    add("docs.readme-missing", SEVERITY.warning, "README is missing", "This repository has no README file.", null, "Add a README explaining what the project does and how to use it.");
  }
  if (![...names].some(name => /^LICENSE(?:\.|$)/i.test(path.basename(name)) && !name.includes("/"))) {
    add("legal.license-missing", SEVERITY.info, "License is missing", "No license file was found at the repository root.", null, "Add a license so others know how they may use your project.");
  }
  if (![...names].some(name => name.startsWith(".github/workflows/") && /\.(?:yml|yaml)$/i.test(name))) {
    add("ci.workflow-missing", SEVERITY.info, "CI workflow is missing", "No GitHub Actions workflow file was found.", null, "Add automated checks for tests and builds.");
  }

  if (names.has("package.json")) {
    try {
      const packageJson = JSON.parse(await readFile(path.join(root, "package.json"), "utf8"));
      if (!packageJson.name) add("npm.name-missing", SEVERITY.warning, "Package name is missing", "package.json does not define a name.", "package.json", "Set a unique package name.");
      if (!packageJson.scripts?.test) add("npm.test-script-missing", SEVERITY.warning, "Test script is missing", "package.json does not define scripts.test.", "package.json", "Add a test script and run it in CI.");
      if (packageJson.private !== true && !packageJson.license) add("npm.license-missing", SEVERITY.info, "Package license is missing", "The package does not declare a license.", "package.json", "Add a license field that matches the repository license.");
    } catch (error) {
      add("npm.package-json-invalid", SEVERITY.error, "package.json is invalid", error.message, "package.json", "Fix the JSON syntax and validate it again.");
    }
  }

  for (const name of names) {
    const base = path.basename(name);
    if (/^\.env(?:\..+)?$/.test(base) && base !== ".env.example" && base !== ".env.sample") {
      add("security.env-file", SEVERITY.warning, "Environment file may be committed", `${name} may contain credentials or local configuration.`, name, "Keep real .env files out of Git and provide a sanitized .env.example.");
    }
  }

  let scanned = 0;
  for (const file of files) {
    const name = relative(root, file);
    const ext = path.extname(name).toLowerCase();
    if (!TEXT_EXTENSIONS.has(ext) && !["Dockerfile", "Makefile"].includes(path.basename(name))) continue;
    const fileStat = await stat(file).catch(() => null);
    if (!fileStat || fileStat.size > MAX_FILE_BYTES) continue;
    const content = await readFile(file, "utf8").catch(() => "");
    if (content.includes("\\u0000")) continue;
    scanned++;
    const lines = content.split(/\r?\n/);
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/console\.log\s*\(/.test(line) && !/eslint-disable/.test(line)) {
        add("quality.console-log", SEVERITY.info, "Debug logging found", "A console.log statement may be leftover debugging code.", name, `Review or remove the log on line ${i + 1}.`);
      }
      if (/\bTODO\b|\bFIXME\b/.test(line)) {
        add("maintenance.todo", SEVERITY.info, "Unresolved TODO/FIXME", "A TODO or FIXME marker was found.", name, `Track or resolve the note on line ${i + 1}.`);
      }
      for (const secret of SECRET_PATTERNS) {
        secret.pattern.lastIndex = 0;
        if (secret.pattern.test(line)) {
          add(secret.rule, SEVERITY.error, "Possible secret detected", "A line matches a pattern commonly associated with a credential.", name, `Inspect line ${i + 1}, remove any exposed credential, and rotate it if it was real.`);
        }
      }
    }
  }

  const counts = { error: 0, warning: 0, info: 0 };
  for (const item of issues) counts[item.severity]++;
  return { project: path.basename(root), root, scannedFiles: scanned, totalFiles: files.length, truncated: files.length >= MAX_FILES, counts, issues };
}
