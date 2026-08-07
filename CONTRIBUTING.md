# Contributing to file-organizer-cli

First off, thank you for considering contributing! 🙌

## Development setup

Requirements: Node.js ≥ 18.17 and npm.

```bash
git clone https://github.com/Pastalikek65/file-organizer-cli.git
cd file-organizer-cli
npm install
npm run dev -- --help        # run the CLI against source with tsx
```

## Quality gates

Every contribution must pass the full check suite before opening a pull request:

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
```

If a check fails, fix it — do not open a PR with failing checks.

## Commit style

We follow [Conventional Commits](https://www.conventionalcommits.org/):

```
feat: add heic filename to the built-in extension map
fix: resolve EXDEV destination names when files
test: add date fallback for birthtime missing
docs: document --exclude pattern syntax
ci: run the suite on Node 24
chore(deps): bump dependencies
```

Each logical change ships as its own commit.

## Pull request guidelines

1. Keep the change focused; one concern per PR.
2. Add or update unit tests in `tests/` using `mock-fs`.
3. Update the README when the CLI surface changes
   (options, defaults, config shape).
4. Fill in the PR template when creating the request.

## Testing

```bash
npm test               # run once
npm run test:watch     # watch mode
npm run test:coverage  # coverage report
```

## Good first issues

Look for issues labelled `good first issue` or `help wanted`. If you plan a
larger change, open an issue first so the approach can be discussed.
