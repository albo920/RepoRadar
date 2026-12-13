#!/usr/bin/env node
import { writeFile } from "node:fs/promises";
import path from "node:path";
import { scanProject } from "../src/scanner.js";
import { formatTerminal } from "../src/reporters.js";

const HELP = `RepoRadar — repository health checks

Usage:
  reporadar scan [directory] [options]
  reporadar --help
  reporadar --version

Options:
  --json [file]   Write a JSON report (stdout when file is omitted)
  --no-color      Disable terminal colors
  --help          Show this help
  --version       Show version

Examples:
  reporadar scan .
  reporadar scan ./my-project
  reporadar scan . --json report.json
`;

async function main() {
  const args = process.argv.slice(2);
  if (args.includes("--help") || args.includes("-h")) { console.log(HELP); return; }
  if (args.includes("--version") || args.includes("-v")) { console.log("0.1.0"); return; }
  const command = args[0];
  if (command !== "scan") {
    console.error(HELP);
    process.exitCode = 2;
    return;
  }

  let target = ".";
  let jsonOutput = null;
  for (let i = 1; i < args.length; i++) {
    const arg = args[i];
    if (arg === "--json") {
      const next = args[i + 1];
      if (next && !next.startsWith("--")) { jsonOutput = next; i++; }
      else jsonOutput = "-";
    } else if (arg === "--no-color") {
      process.env.NO_COLOR = "1";
    } else if (!arg.startsWith("--") && target === ".") {
      target = arg;
    } else {
      console.error(`Unknown option: ${arg}\nRun "reporadar --help" for usage.`);
      process.exitCode = 2;
      return;
    }
  }

  try {
    const report = await scanProject(path.resolve(target));
    if (jsonOutput === "-") console.log(JSON.stringify(report, null, 2));
    else if (jsonOutput) await writeFile(path.resolve(jsonOutput), JSON.stringify(report, null, 2) + "\n");
    else console.log(formatTerminal(report));
    if (report.counts.error > 0) process.exitCode = 1;
  } catch (error) {
    console.error(`RepoRadar: ${error.message}`);
    process.exitCode = 2;
  }
}

main();
