import test from "node:test";
import assert from "node:assert/strict";
import { mkdtemp, mkdir, writeFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { scanProject } from "../src/scanner.js";
import { formatTerminal } from "../src/reporters.js";

async function fixture(files = {}) {
  const root = await mkdtemp(path.join(os.tmpdir(), "reporadar-"));
  for (const [name, content] of Object.entries(files)) {
    const full = path.join(root, name);
    await mkdir(path.dirname(full), { recursive: true });
    await writeFile(full, content);
  }
  return root;
}

test("reports missing project essentials", async () => {
  const root = await fixture();
  try {
    const report = await scanProject(root);
    assert.ok(report.issues.some(item => item.rule === "docs.readme-missing"));
    assert.ok(report.issues.some(item => item.rule === "legal.license-missing"));
    assert.ok(report.issues.some(item => item.rule === "ci.workflow-missing"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("recognizes README variants, root license and GitHub Actions workflows", async () => {
  const root = await fixture({
    "README.rst": "Project docs",
    "LICENSE": "MIT",
    ".github/workflows/test.yml": "name: test"
  });
  try {
    const report = await scanProject(root);
    assert.equal(report.issues.some(item => item.rule === "docs.readme-missing"), false);
    assert.equal(report.issues.some(item => item.rule === "legal.license-missing"), false);
    assert.equal(report.issues.some(item => item.rule === "ci.workflow-missing"), false);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("detects invalid package metadata and missing test script", async () => {
  const root = await fixture({ "package.json": '{"name":"demo"}' });
  try {
    const report = await scanProject(root);
    assert.ok(report.issues.some(item => item.rule === "npm.test-script-missing"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("detects likely secrets and debug logging", async () => {
  const root = await fixture({ "src/app.js": "console.log('debug');\nconst key = \"api_key = 'abcdefghijklmnopqrstuvwxyz123456'\";" });
  try {
    const report = await scanProject(root);
    assert.ok(report.issues.some(item => item.rule === "quality.console-log"));
    assert.ok(report.issues.some(item => item.rule === "secret.generic-token"));
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("ignores dependency folders", async () => {
  const root = await fixture({ "node_modules/pkg/index.js": "console.log('ignored')" });
  try {
    const report = await scanProject(root);
    assert.equal(report.scannedFiles, 0);
    assert.equal(report.issues.some(item => item.rule === "quality.console-log"), false);
  } finally { await rm(root, { recursive: true, force: true }); }
});

test("renders a useful terminal summary", () => {
  const output = formatTerminal({ project: "demo", scannedFiles: 4, totalFiles: 4, truncated: false, counts: { error: 0, warning: 0, info: 0 }, issues: [] }, { color: false });
  assert.match(output, /No issues found/);
  assert.match(output, /demo/);
});
