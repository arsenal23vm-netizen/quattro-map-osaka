# Task 1 Report

Status: DONE_WITH_CONCERNS

## Files created

- `jst-225-clock/package.json`
- `jst-225-clock/package-lock.json`
- `jst-225-clock/tsconfig.json`
- `jst-225-clock/vite.config.ts`
- `jst-225-clock/index.html`
- `jst-225-clock/src/main.ts`
- `jst-225-clock/src/smoke.test.ts`
- `jst-225-clock/.gitignore`

## Commands run

- `npm.cmd install` — added 89 packages; audited 90 packages; 0 vulnerabilities.
- `npm.cmd test` — 1 test file and 1 test passed.
- `npm.cmd run typecheck` — passed with no TypeScript errors.
- `npm.cmd run build` — passed; produced `dist/index.html` and `dist/assets/index-Dy1rhr6U.js`.
- `git diff --cached --check` — passed before commit.
- `git status --short` — clean after `.gitignore` was added; generated `dist/` and `node_modules/` are ignored.

## Commit hash

`156e2fd283614120264a2c78d24c464062f5a0b1`

## Self-review findings

- `VITE_BASE_PATH` controls the Vite base path and falls back to `./` for GitHub Pages repository subpaths.
- TypeScript is strict and includes DOM and Vitest global types.
- Vitest uses the jsdom environment.
- The required `#app` mount and loading text are present, and `main.ts` replaces the text with `JST 225 Clock`.
- No clock UI or later-task behavior was added.

## Concerns

- In this environment, Vite/Vitest must run outside the filesystem sandbox because esbuild traverses parent directories while loading `vite.config.ts`; the sandboxed command fails with `Cannot read directory "../../../../..": Access is denied`. The required commands pass with approved escalation.
- None within the standalone repository. Generated `dist/` and `node_modules/` are ignored by `.gitignore`.

## Fix round 1/5

Changed files:

- `jst-225-clock/index.html` — replaced the literal `/main>` text with the semantic `</main>` closing tag.
- `jst-225-clock/src/smoke.test.ts` — added a regression test that reads `index.html`, requires the closing `</main>` tag, and rejects a malformed literal `/main>`.

Test and verification commands:

- `npm.cmd test -- src/smoke.test.ts` — exact output summary: 1 test file passed; 2 tests passed.
- `npm.cmd run typecheck` — passed with no TypeScript errors.
- `npm.cmd run build` — passed; emitted `dist/index.html` and hashed `dist/assets/index-Dy1rhr6U.js`.

Commit hash: `a2a230342630439663fe73e4481602b420f619da`
