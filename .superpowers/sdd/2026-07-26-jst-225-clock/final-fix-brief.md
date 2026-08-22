# Final Review Fix Wave

Work only in the standalone `jst-225-clock` repository. Address all code
findings below in one commit series, with focused regression tests and full
verification. Do not perform browser QA or remote publication; the controller
does those after re-review.

## Required fixes

1. Per-surface display contrast:
   - The current single black/white fallback cannot meet 3:1 when the panel and
     accent are opposite extremes.
   - Preserve the user `ClockSettings.textColor` input.
   - Derive separate effective foreground CSS variables for the panel and
     accent row.
   - For each surface independently: keep selected text if it meets 3:1;
     otherwise choose black or white with the greater contrast on that surface.
   - Update CSS so general panel labels/values consume panel foreground and the
     date accent consumes accent foreground.
   - Add tests for black panel + white accent proving both effective colors meet
     3:1.

2. Same-day DST/offset refresh:
   - The zone cache key must include the local calendar date and
     `date.getTimezoneOffset()`.
   - Re-resolve the zone when either changes, while preserving forced refresh on
     tab resume.
   - Add a same-date/different-offset regression test that changes displayed
     abbreviation.

3. Full-screen feedback and state:
   - Make the dedicated status region visible to sighted users when non-empty,
     non-blocking, and still announced accessibly.
   - Track `fullscreenchange`.
   - Button copy/accessible state must reflect enter versus exit; use
     `全画面表示` when outside and `全画面表示を終了` when active, with correct
     `aria-pressed`.
   - Update after successful enter/exit and external Escape exit.
   - Keep exact failure message:
     `フルスクリーンに切り替えられませんでした`.
   - Add focused tests for state changes, unsupported request, request rejection,
     and exit rejection.

4. Suppress per-second screen-reader announcements:
   - Replace the five dynamic `<output>` elements with neutral semantic
     elements such as `<time>` or `<span>`.
   - Preserve all `data-clock-field` hooks and visual behavior.
   - Retain only the dedicated status region for live announcements.
   - Add/adjust DOM tests proving clock fields do not have implicit/explicit
     live-region roles.

5. Restore initial loading semantics:
   - `main#app` must start with `aria-busy="true"`.
   - Existing lifecycle removes it after successful first render.
   - Add a DOM or integration assertion.

## Low-cost final-review cleanup

6. Harden `resolveBasePath("/")` so slash-only input produces `"/"` rather
than `"//"`; add a test.

7. Preserve Vitest's normal default exclusions rather than replacing them with
only node_modules/dist, while still allowing `vite.config.test.ts` discovery.
Use Vitest's exported `configDefaults.exclude` and filter only the config-test
pattern if needed.

## Verification

- Run focused affected tests.
- Run full `npm test`.
- Run `npm run typecheck`.
- Run default `npm run build`.
- Run Pages build with `VITE_BASE_PATH=/jst-225-clock/`.
- Confirm generated paths.
- Commit with a concise message.

## Report contract

Append a complete fix report to:
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/final-fix-report.md`

Include files changed, per-finding fix summary, tests added, commands and exact
result summaries, commit hashes, self-review, and any concern. Return only
status, commits, one-line verification, and concerns.
