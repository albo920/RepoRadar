# RepoRadar

**A fast, dependency-free CLI for spotting repository maintenance issues before they become problems.**

RepoRadar scans a project locally and reports actionable findings for missing project essentials, risky environment files, possible hard-coded credentials, leftover debug logs, and unresolved TODO/FIXME markers.

> Early release: RepoRadar is intentionally conservative and its heuristic checks can produce false positives. It is not a substitute for a dedicated secret scanner, dependency vulnerability scanner, or code review.

## Quick start

Requires Node.js 20 or newer. No runtime dependencies.

```bash
git clone https://github.com/albo920/RepoRadar.git
cd RepoRadar
npm test
node ./bin/reporadar.js scan /path/to/your/project
```

Or install globally once published to npm:

```bash
npm install --global reporadar
reporadar scan .
```

## What it checks

| Rule | Severity | What it looks for |
| --- | --- | --- |
| `docs.readme-missing` | Warning | Missing README |
| `legal.license-missing` | Info | Missing license file |
| `ci.workflow-missing` | Info | Missing GitHub Actions workflow |
| `npm.package-json-invalid` | Error | Invalid package.json |
| `npm.name-missing` | Warning | Missing package name |
| `npm.test-script-missing` | Warning | Missing test script |
| `npm.license-missing` | Info | Missing package license metadata |
| `security.env-file` | Warning | Committed-looking .env files |
| `secret.*` | Error | A small set of common credential patterns |
| `quality.console-log` | Info | Potential leftover console.log calls |
| `maintenance.todo` | Info | TODO/FIXME markers |

RepoRadar skips common generated/dependency directories (including `node_modules`, `.git`, `dist`, and `build`) and ignores files larger than 1 MiB. It scans at most 5,000 files per run.

## Usage

```bash
reporadar scan [directory]
reporadar scan . --json
reporadar scan . --json report.json
reporadar scan . --no-color
reporadar --help
```

- `--json` prints a machine-readable report to stdout.
- `--json report.json` writes the report to a file.
- `--no-color` disables terminal colors.
- The process exits with code `1` when error-severity findings exist, `2` for usage or runtime errors, and `0` otherwise.

## JSON output

The report includes the project name, absolute scan root, number of scanned files, total discovered files, truncation status, severity counts, and an array of findings. Each finding includes a stable rule ID, severity, title, message, affected file (when applicable), and suggested next step.

## Design principles

- **Local-first:** scans run on your machine; project contents are not uploaded.
- **No runtime dependencies:** built on Node.js standard libraries.
- **Actionable:** findings include a rule ID and suggested next step.
- **Automation-friendly:** stable JSON output and meaningful exit codes.
- **Conservative:** heuristic checks are intentionally small and documented.

## Roadmap

- [x] Initial local scanner and JSON output
- [x] Test suite and GitHub Actions CI\n- [x] Scheduled CodeQL analysis and Dependabot updates\n- [x] Structured issue templates for bug reports and feature requests
- [ ] Dependency freshness and vulnerability checks (opt-in network mode)
- [ ] Config file and ignore rules
- [ ] SARIF output for GitHub Code Scanning
- [ ] Pluggable rule API
- [ ] Baseline mode to track newly introduced findings
- [ ] More language-aware rules

## Repository maintenance\n\nPull requests run the Node.js test matrix. CodeQL performs scheduled JavaScript security analysis, and Dependabot checks GitHub Actions dependencies weekly. Bug reports and feature requests use structured issue forms. Security concerns should be reported privately using the process in [SECURITY.md](SECURITY.md).\n\nSee [CONTRIBUTING.md](CONTRIBUTING.md) for development setup.

## License

MIT. See [LICENSE](LICENSE).
