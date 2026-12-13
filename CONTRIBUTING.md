# Contributing

Thanks for helping improve RepoRadar!

## Development

- Install Node.js 20 or newer.
- Clone the repository.
- Run `npm test` before opening a pull request.

RepoRadar intentionally has no runtime dependencies. Prefer Node.js standard-library APIs unless a dependency is clearly justified.

## Adding a rule

1. Give the rule a stable, namespaced ID (for example, `security.example-check`).
2. Choose the narrowest accurate severity.
3. Explain what the rule detects and why it matters.
4. Include a practical suggestion in the finding.
5. Add tests for both matching and non-matching cases.
6. Avoid reading huge files or generated/dependency directories.

## Pull requests

- Keep changes focused and explain the problem being solved.
- Add or update tests for behavior changes.
- Update the README when user-facing behavior changes.
- Do not include real credentials, personal data, or generated output.
- Be respectful and constructive in reviews.

By participating, you agree to follow our Code of Conduct.
