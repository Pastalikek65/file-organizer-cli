# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [1.0.0] - 2026-08-07

### Added

- Initial release.
- CLI built with `commander`, colored output with `chalk`.
- Categorization by file type (60+ extensions), date (`YYYY-MM`,
  `YYYY-MM-DD`, `YYYY`) and size tiers (Small / Medium / Large / Huge),
  including combined dimensions.
- `move` and `copy` modes with bounded concurrency; stream-based transfers.
- Conflict strategies: `keep`, `rename` and `overwrite`.
- Recursive scanning with `--max-depth`, hidden-file control and
  `--exclude` glob patterns.
- JSON config file support (`--config`) and JSON run reports (`--json`).
- Interactive confirmation before moving files in a TTY.
- Public programmatic API through `src/index.ts`.
- Jest unit tests using `mock-fs` (49 tests) and a GitHub Actions CI
  workflow (type-check + lint + format + tests on Node 18/20/22).

[Unreleased]: https://github.com/Pastalikek65/file-organizer-cli/compare/v1.0.0...HEAD
[1.0.0]: https://github.com/Pastalikek65/file-organizer-cli/releases/tag/v1.0.0
