# Task 6: Accessible Settings Dialog and Full-screen Handling

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Settings are limited to text scale, display scale, blue panel color, red
accent color, text color, full-screen, and restore defaults.
- Setting changes preview immediately and are keyboard accessible.
- Normal-size settings UI text must maintain at least 4.5:1 contrast.
- Full-screen failure must not interrupt the clock.

## Files

- Create: `src/ui/settingsDialog.ts`
- Create: `src/ui/settingsDialog.test.ts`
- Modify: `index.html`
- Modify: `src/styles.css`

## Interfaces

```ts
export interface SettingsDialogOptions {
  trigger: HTMLButtonElement;
  dialog: HTMLDialogElement;
  initialSettings: ClockSettings;
  onChange: (settings: ClockSettings) => void;
  onStatus: (message: string) => void;
}

export interface SettingsDialogController {
  open(): void;
  close(): void;
  destroy(): void;
}

export function createSettingsDialog(
  options: SettingsDialogOptions,
): SettingsDialogController;
```

## Required controls and copy

- Text-size range, bounds `0.8..1.4`, step `0.05`.
- Display-scale range, bounds `0.8..1.4`, step `0.05`.
- Panel-color input.
- Accent-color input.
- Text-color input.
- Full-screen enter/exit button.
- Restore-defaults button.
- Close button.
- On rejected or unsupported full-screen:
  `フルスクリーンに切り替えられませんでした`

## Steps

1. Write failing dialog tests. Assert:
   - Gear trigger opens the dialog and focuses the first control.
   - Input changes call `onChange` with validated settings.
   - Reset emits `DEFAULT_SETTINGS` and refreshes control values.
   - Escape closes.
   - Close returns focus to the gear trigger.
   - Tab and Shift+Tab remain within the modal.
   - `destroy()` removes listeners.

2. Write failing full-screen tests. Mock `requestFullscreen` and
`document.exitFullscreen`; assert the correct action for current state. Reject
the request and assert `onStatus` receives exactly
`フルスクリーンに切り替えられませんでした`.

3. Add a normal-size UI contrast test using the Task 4 contrast helper. Settings
dialog default foreground/background must meet 4.5:1.

4. Run `npm test -- src/ui/settingsDialog.test.ts`; record failure.

5. Expand the `<dialog id="settings-dialog">` shell with genuine Japanese
labels and all controls. Add `aria-labelledby`, a heading id, labeled buttons,
and a close button. Use a native dialog where supported and `hidden` fallback
when `showModal` is unavailable.

6. Implement the controller:
   - Cache elements and fail helpfully for missing controls.
   - Maintain an internal validated settings snapshot.
   - Preview every input immediately through `onChange`.
   - Reset to defaults.
   - Trap focus while open.
   - Close on Escape and restore trigger focus.
   - Request/exit full-screen and catch unsupported/rejected operations.
   - Remove all registered listeners in `destroy()`.

7. Style the modal as visually subordinate to the board. Controls must have
visible labels and focus rings, minimum 44px interactive height, and internal
scrolling within `100dvh` on phones. Keep normal text contrast >=4.5:1.

8. Run focused dialog tests, then full `npm test`, `npm run typecheck`, and
`npm run build`.

9. Commit with message `feat: add accessible clock settings`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-6-report.md`
with status, files, red/green/full-screen evidence, all verification output,
commit, self-review, and concerns.
