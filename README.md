# RepoRadar

<p align="center">
  <strong>Know the health of your repository before it becomes a problem.</strong>
  <br />
  A lightweight, local-first repository health scanner for developers and maintainers.
</p>

<p align="center">
  <a href="https://github.com/albo920/RepoRadar/actions/workflows/ci.yml"><img alt="CI" src="https://github.com/albo920/RepoRadar/actions/workflows/ci.yml/badge.svg"></a>
  <a href="https://github.com/albo920/RepoRadar/blob/main/LICENSE"><img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-blue.svg"></a>
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white">
  <img alt="Dependencies: none" src="https://img.shields.io/badge/runtime%20dependencies-none-brightgreen">
</p>

RepoRadar checks the maintenance basics that are easy to overlook: project documentation, licensing, CI configuration, package metadata, suspicious environment files, common credential patterns, debug logging, and TODO/FIXME markers.

It runs **locally**. Your source files are not uploaded to a RepoRadar service.

> **Project status: early development (0.1.0).** Checks are heuristic and may produce false positives or miss issues. RepoRadar is not a replacement for dedicated secret detection, dependency auditing, SAST, or human review.

## Why RepoRadar?

- **Fast setup:** no runtime dependencies; uses Node.js built-ins.
- **Local-first:** scans a directory on your machine.
- **Actionable output:** every finding has a stable rule ID and a suggested next step.
- **Automation-ready:** JSON output and meaningful exit codes.
- **Bounded scanning:** skips common generated directories and limits file size and scan count.

## Requirements

- Node.js 20 or newer
- macOS, Linux, or Windows

## Get started

Clone the repository:

```bash
git clone https://github.com/albo920/RepoRadar.git
cd RepoRadar
npm test
node ./bin/reporadar.js scan .
```

RepoRadar is currently being developed from source and **is not yet published to npm**. Do not use `npm install -g reporadar` until an official package release is announced.

## Usage

```bash
# Scan the current directory
node ./bin/reporadar.js scan .

# Scan another project
node ./bin/reporadar.js scan ../my-project

# Print machine-readable JSON to stdout
node ./bin/reporadar.js scan . --json

# Save a JSON report
node ./bin/reporadar.js scan . --json report.json

# Disable terminal colors
node ./bin/reporadar.js scan . --no-color

# Show help and version
node ./bin/reporadar.js --help
node ./bin/reporadar.js --version
```

### Exit codes

| Code | Meaning |
| ---: | --- |
| `0` | Scan completed without error-severity findings |
| `1` | Scan completed and found one or more error-severity findings |
| `2` | Invalid usage or a runtime error |

## Checks included

| Rule ID | Severity | What it checks |
| --- | --- | --- |
| `docs.readme-missing` | Warning | A root README is present |
| `legal.license-missing` | Info | A root license file is present |
| `ci.workflow-missing` | Info | A GitHub Actions workflow exists |
| `npm.package-json-invalid` | Error | `package.json` contains valid JSON |
| `npm.name-missing` | Warning | npm package metadata has a name |
| `npm.test-script-missing` | Warning | npm package defines a test script |
| `npm.license-missing` | Info | npm package declares its license |
| `security.env-file` | Warning | A likely real `.env` file is present |
| `secret.*` | Error | A small set of common credential patterns |
| `quality.console-log` | Info | Potential leftover JavaScript debug logging |
| `maintenance.todo` | Info | TODO/FIXME markers that may need tracking |

See [the rule reference](docs/RULES.md) for scope and limitations.

## JSON reports

The JSON report includes:

- Project name and absolute scan root
- Number of scanned files and discovered files
- Whether the file-count limit was reached
- Counts grouped by severity
- Findings with rule ID, severity, title, message, affected file, and suggested next step

Example shape:

```json
{
  "project": "example",
  "scannedFiles": 12,
  "totalFiles": 15,
  "truncated": false,
  "counts": { "error": 0, "warning": 1, "info": 2 },
  "issues": [
    {
      "rule": "docs.readme-missing",
      "severity": "warning",
      "title": "README is missing",
      "message": "This repository has no README file.",
      "file": null,
      "suggestion": "Add a README explaining what the project does and how to use it."
    }
  ]
}
```

The absolute `root` field is included in actual output and is omitted above for readability.

## Safety and privacy

- Scanning is performed on your machine.
- RepoRadar does not intentionally transmit scanned file contents.
- Files larger than 1 MiB are skipped.
- Common generated and dependency directories are skipped.
- The scanner has a 5,000-file traversal limit.
- Secret checks are pattern-based and can produce false positives and false negatives.

If you suspect a credential was committed, treat it as exposed: revoke or rotate it. Removing it from the latest commit alone may not remove it from Git history.

## Development

```bash
npm test
node ./bin/reporadar.js scan .
```

Pull requests are checked by GitHub Actions on Node.js 20, 22, and 24. See [CONTRIBUTING.md](CONTRIBUTING.md) before opening a pull request.

## Roadmap

- [x] Initial local scanner and terminal output
- [x] JSON reports and exit codes
- [x] Node.js test suite and CI workflow
- [x] CodeQL workflow and Dependabot configuration
- [ ] Config file and ignore rules
- [ ] SARIF output for GitHub Code Scanning
- [ ] Baseline mode for tracking newly introduced findings
- [ ] Optional dependency freshness checks
- [ ] Pluggable rule API
- [ ] Broader language-aware checks

Roadmap items are plans, not promises or completed features. Suggestions and focused contributions are welcome.

## License

MIT. See [LICENSE](LICENSE).
