# Rule reference

This document describes the checks currently implemented by RepoRadar 0.1.0.

## Project essentials

| Rule | Severity | Detection |
| --- | --- | --- |
| `docs.readme-missing` | Warning | No root file named README or README with an extension |
| `legal.license-missing` | Info | No root file beginning with LICENSE |
| `ci.workflow-missing` | Info | No YAML file under `.github/workflows/` |

These checks do not judge documentation quality, license compatibility, or whether a workflow is effective.

## npm metadata

When a root `package.json` exists, RepoRadar checks whether it parses as JSON and whether it contains a package name, test script, and license metadata (unless the package is private).

These checks are npm-specific. Repositories using other ecosystems are not evaluated for equivalent metadata yet.

## Security heuristics

- `security.env-file`: flags likely real `.env` files, excluding `.env.example` and `.env.sample`.
- `secret.private-key`: looks for common PEM private-key headers.
- `secret.aws-access-key`: looks for the common AWS access-key ID prefix and shape.
- `secret.generic-token`: looks for a small set of credential-like key names assigned long quoted values.

These are deliberately limited heuristics. They do not validate credentials, inspect Git history, or guarantee detection. False positives and false negatives are possible. If a real credential may have been exposed, revoke or rotate it.

## Maintenance hints

- `quality.console-log`: flags JavaScript-style `console.log(...)` lines unless the line contains `eslint-disable`.
- `maintenance.todo`: flags lines containing TODO or FIXME.

These are reminders, not proof of defects. Some projects intentionally keep debug logging or TODO markers.

## Scan limits

The scanner skips common generated/dependency directories, ignores files larger than 1 MiB, and traverses at most 5,000 files. Only supported text extensions and a small set of common build files are inspected for line-based checks.

## Severity meanings

- **Error:** potentially serious issue that should be reviewed promptly.
- **Warning:** likely maintenance or configuration concern.
- **Info:** useful maintenance reminder.

Severity is a prioritization hint, not a risk guarantee.
