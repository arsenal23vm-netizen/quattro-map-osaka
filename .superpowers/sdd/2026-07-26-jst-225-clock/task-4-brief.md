# Task 4: Validated Settings, Persistence, and Theme Mapping

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Settings are limited to text scale, display scale, panel color, accent color,
and text color.
- Store settings in browser local storage without any backend.
- Large bold clock text requires at least 3:1 contrast. Normal-size settings and
interface text requires at least 4.5:1.

## Files

- Create: `src/settings/settings.ts`
- Create: `src/settings/settings.test.ts`
- Create: `src/settings/storage.ts`
- Create: `src/settings/storage.test.ts`
- Create: `src/ui/theme.ts`
- Create: `src/ui/theme.test.ts`

## Interfaces

```ts
export interface ClockSettings {
  textScale: number;
  displayScale: number;
  panelColor: string;
  accentColor: string;
  textColor: string;
}

export const DEFAULT_SETTINGS: ClockSettings;
export function validateSettings(value: unknown): ClockSettings;
export function loadSettings(storage: Storage): ClockSettings;
export function saveSettings(storage: Storage, settings: ClockSettings): void;
export function applyTheme(root: HTMLElement, settings: ClockSettings): void;
```

## Exact defaults

```ts
{
  textScale: 1,
  displayScale: 1,
  panelColor: "#0669f5",
  accentColor: "#ed354e",
  textColor: "#f7ffff"
}
```

## Steps

1. Write failing settings tests. Assert:
   - Exact defaults above.
   - Scales clamp to `0.8..1.4`.
   - Colors accept only six-digit hex and normalize to lowercase.
   - A valid partial object merges with defaults.
   - Invalid fields fall back independently rather than discarding valid fields.

2. Run `npm test -- src/settings/settings.test.ts`; record failure.

3. Implement settings types, defaults, and validation.

4. Write failing storage tests. Use key `jst-225-clock.settings.v1`. Assert:
   - Valid JSON loads and validates.
   - Malformed JSON returns defaults.
   - `getItem` security/access failures return defaults.
   - `setItem` quota/security failures do not throw.
   - Values are validated before serialization.

5. Implement `loadSettings` and `saveSettings` with targeted catches.

6. Write failing theme tests. After `applyTheme`, assert:

```ts
expect(root.style.getPropertyValue("--text-scale")).toBe("1.2");
expect(root.style.getPropertyValue("--display-scale")).toBe("1.1");
expect(root.style.getPropertyValue("--panel-color")).toBe("#075ed8");
expect(root.style.getPropertyValue("--accent-color")).toBe("#c62f45");
expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
```

7. Add contrast tests:
   - The approved defaults remain valid; the large red date row uses the 3:1
     large-text rule.
   - A custom display combination below 3:1 automatically chooses black or
     white, whichever has the stronger minimum contrast across both backgrounds.
   - Export or test pure contrast helpers so normal-size settings UI can enforce
     4.5:1 in Task 6.

8. Implement CSS property mapping, WCAG relative luminance, and contrast ratio.
Apply the 3:1 display threshold. When custom text fails, compare black and white
against both backgrounds and use the candidate with the stronger minimum
contrast. Do not reject the approved red default merely because it is below
4.5:1.

9. Run `npm test -- src/settings src/ui/theme.test.ts` and `npm run typecheck`.

10. Commit with message `feat: add persistent visual settings`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-4-report.md`
with status, files, red/green test commands and outputs, commit hash,
self-review, and concerns.
