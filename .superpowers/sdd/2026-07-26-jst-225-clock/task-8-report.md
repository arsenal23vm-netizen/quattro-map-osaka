# Task 8 report: GitHub Pages deployment assets

## Status

Completed and committed in `jst-225-clock`.

Commit: `b1c1bdc ci: deploy JST 225 clock to Pages`

## Files

- Created `jst-225-clock/.github/workflows/deploy-pages.yml`
- Created `jst-225-clock/README.md` (validated as UTF-8)
- Created `jst-225-clock/vite.config.test.ts`
- Modified `jst-225-clock/vite.config.ts`
- Modified `jst-225-clock/package.json`
- Modified `jst-225-clock/package-lock.json`

## Test-first evidence

### Red

`vite.config.test.ts` first needed a small Vitest discovery adjustment because
Vitest excludes `*.config.*` paths by default. Once the named test file was
discoverable, the focused run failed all four intended cases because
`resolveBasePath` was not exported or implemented:

```text
> vitest run vite.config.test.ts
vite.config.test.ts (4 tests | 4 failed)
TypeError: resolveBasePath is not a function
Test Files  1 failed (1)
Tests  4 failed (4)
```

### Green

The implementation retains `"./"` without a configured path and removes
extra leading/trailing slashes before adding exactly one of each. The focused
suite then passed all four cases, including duplicate slashes:

```text
> vitest run vite.config.test.ts
vite.config.test.ts (4 tests)
Test Files  1 passed (1)
Tests  4 passed (4)
```

## Base-path evidence

The default production build generated relative URLs suitable for local/static
opening:

```html
<script type="module" crossorigin src="./assets/index-BQ4Q9A9M.js"></script>
<link rel="stylesheet" crossorigin href="./assets/index-CmiRke2E.css">
```

The second build, with `VITE_BASE_PATH=/jst-225-clock/`, generated the Pages
repository path:

```html
<script type="module" crossorigin src="/jst-225-clock/assets/index-BQ4Q9A9M.js"></script>
<link rel="stylesheet" crossorigin href="/jst-225-clock/assets/index-CmiRke2E.css">
```

## Full verification

```text
> vitest run vite.config.test.ts
Test Files  1 passed (1)
Tests  4 passed (4)

> vitest run
Test Files  12 passed (12)
Tests  58 passed (58)

> tsc --noEmit
Exited successfully.

> npm run typecheck && vite build
12 modules transformed.
dist/index.html                 4.03 kB
dist/assets/index-CmiRke2E.css  5.92 kB
dist/assets/index-BQ4Q9A9M.js   8.43 kB
built successfully.

> VITE_BASE_PATH=/jst-225-clock/ npm run build
12 modules transformed.
dist/index.html                 4.06 kB
dist/assets/index-CmiRke2E.css  5.92 kB
dist/assets/index-BQ4Q9A9M.js   8.43 kB
built successfully.
```

## Workflow review

- Runs for pushes to `main` and manual dispatches.
- Uses only `contents: read`, `pages: write`, and `id-token: write`.
- Serializes deployments in the `pages` concurrency group and cancels stale
  in-progress runs.
- Uses Node 24, matching the active-LTS package engine.
- Runs `npm ci`, tests, typecheck, and a repository-name base-path build
  before uploading `dist` and deploying.
- Configures Pages, uploads with `actions/upload-pages-artifact`, and exposes
  the deployment URL through the `github-pages` environment.

## Self-review

- Checked `resolveBasePath` against each required input and a duplicate-slash
  boundary case; the assertions exercise the exported function directly.
- Confirmed the README contains the five approved clock fields, required
  commands, persisted settings/reset behavior, automatic title behavior,
  Fullscreen API limitations, and GitHub Pages setup.
- Decoded `README.md` with fatal UTF-8 decoding and checked for Japanese
  headings/field names successfully.
- Reviewed staged workflow permissions, triggers, build environment variable,
  artifact path, and deployment environment URL.
- `git diff --cached --check` completed with no whitespace errors before the
  commit.

## Concerns

- No product or workflow blockers found. In this Windows environment,
  PowerShell blocks `npm.ps1` and the filesystem sandbox blocks Vite/esbuild
  workspace resolution, so verification used the equivalent `npm.cmd` entry
  point with the permitted non-sandbox execution path. GitHub Actions runs the
  standard `npm` commands specified in the workflow.
