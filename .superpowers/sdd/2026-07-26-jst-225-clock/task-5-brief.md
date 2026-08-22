# Task 5: Approved Clock Board UI and Responsive Layout

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Match the approved visual direction: black title band, vivid blue rounded
panel, large white current-time box with blue numerals, red date row,
bilingual labels, dense right-aligned values.
- Optimize for 16:9 full-screen use; avoid horizontal scrolling on phones.
- Use genuine UTF-8 Japanese.
- UI must be semantic, keyboard-visible, and honor reduced motion.

## Files

- Modify: `index.html`
- Create: `src/styles.css`
- Create: `src/ui/clockView.ts`
- Create: `src/ui/clockView.test.ts`
- Modify: `src/main.ts`

## Interfaces

```ts
export interface ClockView {
  render(snapshot: ClockSnapshot, zone: TimeZoneInfo): void;
  setStatus(message: string): void;
}

export function createClockView(root: HTMLElement): ClockView;
```

## Required content

Header in Japan:

- `日本標準時`
- `Japan Standard Time 225`

Rows:

1. `現在時刻 / Current Time` → `14:35` in the largest white box.
2. `日付 / Date` → `2026.07.26` in the red accent row.
3. `曜日 / Day` → `日曜日 / Sunday`.
4. `秒 / Seconds` → `42`.
5. `時間帯 / Time Zone` → `Asia/Tokyo（JST）`.

The header must include a labeled settings button. Include a `role="status"`
region and a settings dialog shell for Task 6.

## Steps

1. Write failing `clockView` tests using a fixture root. Render a
`ClockSnapshot` and `TimeZoneInfo`; assert all title/value strings appear in
their designated `data-clock-field` elements.

2. Render a second snapshot and assert existing nodes update without duplicate
rows or nodes.

3. Assert `createClockView` throws a helpful error if a required hook is absent.

4. Run `npm test -- src/ui/clockView.test.ts`; record failure.

5. Replace the loading-only HTML with semantic clock markup:
   - `main#app`
   - Header/title group
   - Button `#settings-trigger` with `aria-label="表示設定を開く"`
   - Five labeled rows using genuine Japanese and English
   - `data-clock-field` hooks for title Japanese, title English, time, date,
     weekday, seconds, zone
   - `role="status"` live region
   - `<dialog id="settings-dialog">` shell

6. Implement `createClockView`. Cache and verify all required elements once.
Update only `textContent`; `setStatus` updates the live region.

7. Implement `src/styles.css`:
   - CSS variables from Task 4.
   - Near-black header.
   - Saturated blue panel with subtle depth/glow.
   - White main-value box and blue tabular numerals.
   - Red date row.
   - Large Japanese labels with smaller English labels.
   - `font-variant-numeric: tabular-nums`.
   - `clamp()` typography and overall `--display-scale`.
   - Centered 16:9-friendly maximum width.
   - `min-height: 100dvh` and safe-area padding.
   - Stack label/value rows below `760px`.
   - No horizontal overflow at `390px`.
   - Visible `:focus-visible`.
   - `@media (prefers-reduced-motion: reduce)`.

8. Import `styles.css` from `main.ts`. Keep `main.ts` limited to a temporary
static render using `formatClock(new Date())`, `resolveTimeZone(new Date())`,
and `createClockView`; full lifecycle moves to Task 7.

9. Run `npm test -- src/ui/clockView.test.ts`, then the complete `npm test`,
`npm run typecheck`, and `npm run build`.

10. Commit with message `feat: build responsive market-board clock UI`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-5-report.md`
with status, files, red/green commands and outputs, build output, commit,
self-review, and concerns.
