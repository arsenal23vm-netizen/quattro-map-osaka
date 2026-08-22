# Task 7: Application Composition and Browser Lifecycle

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Use fresh system `Date` values; never increment an internal clock counter.
- Load settings before the first visible clock render.
- Detect the device time zone and refresh date/zone after midnight or tab resume.
- Storage, Intl, or full-screen failures must not stop the clock.
- No API or backend.

## Files

- Modify: `src/main.ts`
- Create: `src/main.test.ts`

## Existing interfaces to compose

- `formatClock(date)`
- `startAlignedTicker(onTick)`
- `resolveTimeZone(date)`
- `loadSettings(storage)`, `saveSettings(storage, settings)`
- `applyTheme(root, settings)`
- `createClockView(root)`
- `createSettingsDialog(options)`

## Required application interface

Export a testable:

```ts
export interface AppDependencies {
  root: HTMLElement;
  storage: Storage;
  now?: () => Date;
  startTicker?: (onTick: (date: Date) => void) => () => void;
  resolveZone?: (date: Date) => TimeZoneInfo;
  document?: Document;
}

export function createApp(dependencies: AppDependencies): () => void;
```

Equivalent dependency names are acceptable only if the behavior and types stay
explicit and focused. The return value is cleanup.

## Steps

1. Write failing integration tests with injected dates, storage, ticker, zone,
and DOM. Assert startup:
   - Loads saved settings.
   - Applies theme before first clock render.
   - Renders the correct Japan title and initial snapshot.
   - Removes `aria-busy`.
   - Opens a working settings controller.
   - Persists and reapplies settings changes.

2. Capture the ticker callback. Advance the injected date across midnight;
invoke callback and assert date, weekday, and zone are refreshed.

3. Update the fake date, set document visibility to visible, dispatch
`visibilitychange`, and assert immediate fresh clock/zone render.

4. Call cleanup and assert ticker cleanup, dialog cleanup, and visibility
listener removal; later callbacks must not update the DOM.

5. Run `npm test -- src/main.test.ts`; record failure.

6. Implement `createApp`:
   - Load/validate saved settings.
   - Apply theme.
   - Create view and settings dialog.
   - On setting change, apply and save validated settings.
   - Use the ticker callback's fresh date for each render.
   - Resolve zone at startup and whenever the local `YYYY-MM-DD` key changes.
   - On document becoming visible, render immediately from `now()`.
   - Remove `aria-busy` after first successful render.
   - Cleanup ticker, dialog, and document listeners.

7. Production entry obtains `#app`, browser storage, and document, then calls
`createApp`. Show a stable Japanese error only if the root is missing; do not
swallow unexpected programmer errors.

8. Run focused test, full `npm test`, `npm run typecheck`, and `npm run build`.

9. Commit with message `feat: compose clock application lifecycle`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-7-report.md`
with status, files, red/green integration evidence, verification, commit,
self-review, and concerns.
