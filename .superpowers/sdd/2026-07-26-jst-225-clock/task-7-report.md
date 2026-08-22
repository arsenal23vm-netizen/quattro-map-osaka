# Task 7 report: application composition and browser lifecycle

## Status

Completed and committed in `jst-225-clock`.

Commit: `bbe6486 feat: compose clock application lifecycle`

## Files

- Modified `jst-225-clock/src/main.ts`
- Created `jst-225-clock/src/main.test.ts`

## Test-first evidence

### Red

The first focused integration run failed all four cases for the expected
missing application composition interface:

```text
> vitest run src/main.test.ts
src/main.test.ts (4 tests | 4 failed)
TypeError: createApp is not a function
Test Files  1 failed (1)
Tests  4 failed (4)
```

This established that startup composition, midnight refresh, visible-tab
refresh, and lifecycle cleanup were not yet implemented.

### Green

After implementing `createApp`, the focused suite passed:

```text
> vitest run src/main.test.ts
✓ src/main.test.ts (4 tests)
Test Files  1 passed (1)
Tests  4 passed (4)
```

The integration coverage uses the real formatter, view, theme, settings
dialog, settings validation, and persistence helpers. It injects only the
clock time, ticker, zone resolver, storage, and lifecycle document to keep
startup, midnight, visibility, and cleanup behavior deterministic.

## Implementation

- Loads validated settings and applies the theme before creating and first
  rendering the clock view.
- Renders the initial fresh `Date`, removes `aria-busy` only after that render,
  and starts the aligned ticker.
- Uses each ticker callback's supplied `Date`; it re-resolves the device zone
  whenever the local date key changes.
- Re-renders immediately from `now()` when the injected document becomes
  visible.
- Wires the existing settings dialog to validate, apply, and persist changes.
- Returns idempotent cleanup that stops the ticker, destroys dialog listeners,
  removes the visibility listener, and prevents late callbacks from rendering.
- Boots the browser application from `#app`, tolerates unavailable
  `localStorage`, and reports a stable Japanese root-missing error without
  catching unexpected composition errors.

## Verification

### Focused integration test

```text
> vitest run src/main.test.ts
Test Files  1 passed (1)
Tests  4 passed (4)
```

### Full test suite

```text
> vitest run
Test Files  11 passed (11)
Tests  53 passed (53)
```

### Typecheck

```text
> tsc --noEmit
```

Exited successfully.

### Production build

```text
> npm run typecheck && vite build
✓ 12 modules transformed.
dist/index.html                  4.03 kB │ gzip: 1.24 kB
dist/assets/index-CmiRke2E.css   5.92 kB │ gzip: 1.95 kB
dist/assets/index-CNBnKH56.js    8.39 kB │ gzip: 3.40 kB
✓ built in 665ms
```

## Self-review

- Checked every Task 7 startup, refresh, visibility, and teardown requirement
  against an observable integration assertion.
- Confirmed the first clock write observes the persisted theme already applied.
- Confirmed same-day ticker updates reuse the current zone while a local date
  rollover refreshes it.
- Confirmed cleanup is idempotent and blocks both retained ticker callbacks and
  later visibility events.
- Confirmed storage access and persistence remain failure-tolerant through the
  existing helpers and a browser-storage acquisition fallback.
- `git diff --cached --check` reported no whitespace errors before commit.

## Concerns

- `createSettingsDialog` is an existing module that internally uses the global
  browser `document`. Task 7 therefore injects `Document` for application
  visibility lifecycle handling while composing the dialog against the same
  browser DOM; changing that dialog interface would exceed this task's
  `src/main.ts`/`src/main.test.ts` scope.
- Vitest/Vite commands require the permitted non-sandbox execution path in this
  environment because Vite cannot load `vite.config.ts` inside the restricted
  filesystem sandbox.

## Review fix round 1/5

Commit: `26f9b00 fix: guard resumed clock lifecycle`

Two lifecycle defects were reproduced with integration regressions before the
fix:

```text
> vitest run src/main.test.ts
src/main.test.ts (5 tests | 2 failed)
expected 'Asia/Tokyo（JST）' to contain 'Asia/Osaka'
expected 'フルスクリーンに切り替えられませんでした' to be ''
Test Files  1 failed (1)
Tests  2 failed | 3 passed (5)
```

The first failure showed that visible-tab resume reused a zone cached solely by
the local date key, so a same-day device-zone change remained stale. The second
showed that the settings dialog's pending full-screen promise could call the
composed `onStatus` after application cleanup.

The visibility handler now invalidates the cached zone before rendering a fresh
`now()` value. All composed settings callbacks that can mutate theme, storage,
or status check the application's active state; in particular, a late
full-screen rejection cannot update the status DOM after cleanup.

Fresh verification:

```text
> vitest run src/main.test.ts
Test Files  1 passed (1)
Tests  5 passed (5)

> vitest run
Test Files  11 passed (11)
Tests  54 passed (54)

> tsc --noEmit
Exited successfully.

> npm run typecheck && vite build
✓ 12 modules transformed.
✓ built in 561ms
```

Self-review: the midnight ticker test remains independent from the new same-day
resume regression; the deferred rejection test invokes the real settings
dialog/full-screen promise path; `git diff --cached --check` reported no
whitespace errors before commit. The previously documented global-document
limitation of the existing settings dialog remains deferred as a non-blocking
minor concern per review direction.
