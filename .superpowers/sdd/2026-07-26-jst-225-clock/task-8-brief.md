# Task 8: GitHub Pages Workflow, Documentation, and Final Verification

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- The directory is the standalone repository root.
- GitHub Pages assets must work at `/<repository-name>/`.
- CI must test, type-check, and build before deployment.
- Workflow permissions must be least privilege.

## Files

- Create: `.github/workflows/deploy-pages.yml`
- Create: `README.md`
- Modify: `vite.config.ts`
- Create: `vite.config.test.ts`
- Modify: `package.json`

## Interface

```ts
export function resolveBasePath(envValue?: string): string;
```

Required behavior:

```ts
expect(resolveBasePath(undefined)).toBe("./");
expect(resolveBasePath("/jst-225-clock/")).toBe("/jst-225-clock/");
expect(resolveBasePath("jst-225-clock")).toBe("/jst-225-clock/");
```

## Steps

1. Write failing `vite.config.test.ts` with the exact assertions above plus
normalization of duplicate leading/trailing slashes.

2. Run `npm test -- vite.config.test.ts`; record failure.

3. Export and implement `resolveBasePath`. Preserve `"./"` when unset.
Normalize configured repository name/path to exactly one leading and trailing
slash. Use it for Vite `base`.

4. Add an active LTS Node engine to `package.json` and keep scripts unchanged.

5. Create `.github/workflows/deploy-pages.yml`:
   - Trigger on push to `main` and `workflow_dispatch`.
   - Permissions only `contents: read`, `pages: write`, `id-token: write`.
   - Concurrency group `pages`, cancel in-progress true.
   - Checkout.
   - Setup Node using the package engine or an explicit active LTS major.
   - `npm ci`.
   - `npm test`.
   - `npm run typecheck`.
   - Build with `VITE_BASE_PATH=/${{ github.event.repository.name }}/`.
   - Configure Pages.
   - Upload `dist` with `actions/upload-pages-artifact`.
   - Deploy with `actions/deploy-pages`.
   - Expose deployment URL through the environment.

6. Write README in Japanese covering:
   - Purpose and the five approved clock fields.
   - `npm install`, `npm run dev`, `npm test`, `npm run typecheck`,
     `npm run build`.
   - Settings persistence and restore defaults.
   - Automatic Japan/overseas time-zone title behavior.
   - Fullscreen API browser limitations.
   - GitHub Pages setup using Actions and repository-name base path.

7. Run focused test, full `npm test`, `npm run typecheck`, and `npm run build`.

8. Inspect production `dist/index.html` to confirm relative/default asset paths
work locally. Run a second production build with
`VITE_BASE_PATH=/jst-225-clock/` and confirm generated asset URLs begin with
`/jst-225-clock/`.

9. Commit with message `ci: deploy JST 225 clock to Pages`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-8-report.md`
with status, files, red/green/base-path evidence, full verification,
workflow review, commit, self-review, and concerns.
