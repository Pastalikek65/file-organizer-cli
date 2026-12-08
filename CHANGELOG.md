# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [1.1.2](https://github.com/Pastalikek65/file-organizer-cli/compare/file-organizer-cli-v1.1.1...file-organizer-cli-v1.1.2) (2026-12-08)


### Documentation

* fix broken badges and install links ([90c9eca](https://github.com/Pastalikek65/file-organizer-cli/commit/90c9eca9b845110e678b3972154d968cc1998ac9))

## [1.1.1](https://github.com/Pastalikek65/file-organizer-cli/compare/file-organizer-cli-v1.1.0...file-organizer-cli-v1.1.1) (2026-08-07)


### Chores

* exclude auto-generated CHANGELOG from prettier ([dd6b959](https://github.com/Pastalikek65/file-organizer-cli/commit/dd6b9596d01a35aba7de884d0b4707007d3cc1cb))

## [1.1.0](https://github.com/Pastalikek65/file-organizer-cli/compare/file-organizer-cli-v1.0.0...file-organizer-cli-v1.1.0) (2026-08-07)


### Features

* implement core processing logic ([33d20f6](https://github.com/Pastalikek65/file-organizer-cli/commit/33d20f698c941db03818c165baea674bad8f7333))
* initial project structure and dependencies ([c9ea6ba](https://github.com/Pastalikek65/file-organizer-cli/commit/c9ea6baa7f3289113f9fc525438e983fba7161af))


### Bug Fixes

* drop invalid default-branch input ([a8655e6](https://github.com/Pastalikek65/file-organizer-cli/commit/a8655e6aee59633c22753949bc5b09f3517beec3))
* drop invalid versioning strategy from release config ([d2a5cb9](https://github.com/Pastalikek65/file-organizer-cli/commit/d2a5cb98884e3d33936af09246b5ff713137696d))
* drop platform-specific esbuild dev dependency ([6ee38dc](https://github.com/Pastalikek65/file-organizer-cli/commit/6ee38dc4ad172b3a4aef79272a9971b17efb0991))
* pass explicit release-please config paths ([789b046](https://github.com/Pastalikek65/file-organizer-cli/commit/789b046988bce70ef6c921322dda8c2ac27e8055))
* secrets cannot be used in if expression (workflow validation) ([36f116f](https://github.com/Pastalikek65/file-organizer-cli/commit/36f116fc745816454645d3b97808c53cae2184a4))


### Documentation

* update account references and add release badge ([00573eb](https://github.com/Pastalikek65/file-organizer-cli/commit/00573ebe22cfbe738889f7fc6eedf03ec5e787ba))
* update README with setup instructions ([08d87f6](https://github.com/Pastalikek65/file-organizer-cli/commit/08d87f66a9d099fb1ed7e725ae9afdea9e589b1c))


### Tests

* add unit tests for parsing modules ([a48a218](https://github.com/Pastalikek65/file-organizer-cli/commit/a48a218007e0af3e11773412efd3329bb97d4ea4))


### CI

* add GitHub Actions workflow ([42fc2ad](https://github.com/Pastalikek65/file-organizer-cli/commit/42fc2addcf588aa90c2b3809318b9a59c7b4648f))
* add release-please automation for versioning ([bd7629f](https://github.com/Pastalikek65/file-organizer-cli/commit/bd7629f0d32cdf6a237a1d1505ca951ccda573b6))
* allow manual release dispatch ([496f6cf](https://github.com/Pastalikek65/file-organizer-cli/commit/496f6cf7933a2c52561a0258e107dd7db78c1ce5))


### Chores

* normalize end-of-line marker ([33bb07e](https://github.com/Pastalikek65/file-organizer-cli/commit/33bb07e4c10e1d8a2c5a3b6630c74a1f485bbc6f))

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
