# Task 4 Report: Validated Settings, Persistence, and Theme Mapping

## Status

Completed and committed as `880ba4e` (`feat: add persistent visual settings`).

## Files

- `jst-225-clock/src/settings/settings.ts`
- `jst-225-clock/src/settings/settings.test.ts`
- `jst-225-clock/src/settings/storage.ts`
- `jst-225-clock/src/settings/storage.test.ts`
- `jst-225-clock/src/ui/theme.ts`
- `jst-225-clock/src/ui/theme.test.ts`

## TDD evidence

### Red

- `npm.cmd test -- src/settings/settings.test.ts` exited 1 because `./settings` did not exist.
- `npm.cmd test -- src/settings/storage.test.ts` exited 1 because `./storage` did not exist.
- `npm.cmd test -- src/ui/theme.test.ts` exited 1 because `./theme` did not exist.

### Green

- `npm.cmd test -- src/settings/settings.test.ts`: 1 file, 5 tests passed.
- `npm.cmd test -- src/settings/storage.test.ts`: 1 file, 5 tests passed.
- `npm.cmd test -- src/ui/theme.test.ts`: 1 file, 5 tests passed.
- `npm.cmd test -- src/settings src/ui/theme.test.ts`: 3 files, 15 tests passed.
- `npm.cmd run typecheck`: exited 0 (`tsc --noEmit`).

## Self-review

- Validation keeps valid fields while independently defaulting malformed fields; scales are clamped and colors require normalized six-digit hex.
- Storage catches JSON parsing and browser access/quota failures at the storage boundary without suppressing unrelated application errors.
- Theme writes each requested CSS custom property and checks WCAG luminance contrast before applying display text.
- The large display threshold is 3:1. It is applied to text against both panel and accent display colors, preserving the approved default red/white pairing; `hasMinimumContrast` remains exported for Task 6 to enforce 4.5:1 normal UI text.

## Concerns

- The theme fallback deliberately changes only text color. If a caller chooses panel/accent colors that also make the default text color unreadable, the UI integration should present validation feedback rather than silently selecting an arbitrary new palette.

## Fix round 1/5

- Ruling implemented: when the selected text is below 3:1 on either display background, `applyTheme` now compares black and white by each candidate's *minimum* contrast across panel and accent, then applies the stronger candidate.
- Regression red: `npm.cmd test -- src/ui/theme.test.ts` exited 1 with the previous fallback returning `#f7ffff` instead of white on dark backgrounds and black on light backgrounds.
- Regression green: `npm.cmd test -- src/ui/theme.test.ts` passed 6/6 tests; `npm.cmd test -- src/settings src/ui/theme.test.ts` passed 16/16 tests; `npm.cmd run typecheck` exited 0.
- Commit: `90574cb36b322df75b9fb80e1fa26bc0c2ae6922` (`fix: choose accessible display text fallback`).
- Self-review: light `#ffffff` / `#eeeeee` backgrounds choose black; dark `#000000` / `#111111` backgrounds choose white. The selection evaluates both backgrounds before choosing, so it cannot repeat the unverified default-color fallback.

## Independent review

### Verdicts

- **Spec compliance: Needs changes.** The implementation meets the required public interfaces, exact defaults, storage key, validation rules, persistence behavior, CSS-property mapping, and exposes WCAG contrast helpers. However, it does not enforce the required 3:1 display contrast for every valid settings combination.
- **Task quality: Needs changes.** The module structure, focused tests, and error handling are clear and appropriately scoped, but the unhandled contrast case is a functional accessibility defect rather than a cosmetic follow-up.

### Strengths

- `src/settings/settings.ts:9-15` uses the exact required defaults; `:17-40` independently clamps scales and normalizes only six-digit hex colors.
- `src/settings/storage.ts:3-18` uses the exact `jst-225-clock.settings.v1` key, validates on both load and save, and makes storage failures non-fatal.
- `src/ui/theme.ts:12-30` provides WCAG relative-luminance, contrast-ratio, and configurable-threshold helpers; `:44-48` maps every required CSS custom property.
- The review was static/read-only as requested; no broad test suite was rerun.

### Findings

#### Important

- `src/ui/theme.ts:33-37` falls back to `DEFAULT_SETTINGS.textColor` after detecting an unreadable combination but never verifies that fallback against the selected panel and accent colors. All six-digit colors are valid (`src/settings/settings.ts:17,25-28`), so `applyTheme(root, { ...DEFAULT_SETTINGS, panelColor: "#ffffff", accentColor: "#ffffff", textColor: "#ffffff" })` is accepted; it sets `--text-color` to `#f7ffff`, whose contrast against `#ffffff` is only about 1.01:1, not the mandated 3:1. The report's existing concern identifies the scenario, but user-selectable valid settings must not produce inaccessible large clock text. Add a deterministic accessible fallback/validation rule and regression coverage for this case while retaining the approved defaults and the required default-text fallback behavior.

#### Minor

- `src/ui/theme.test.ts:29-40` covers a low-contrast custom text color only with very dark backgrounds, where the default fallback happens to pass. It lacks a light-background regression case, allowing the Important defect above to pass all task tests.
