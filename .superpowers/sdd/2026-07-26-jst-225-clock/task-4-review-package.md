# Task 4 Review Package
## Commits
```
880ba4e feat: add persistent visual settings
```
## Diff stat
```
 src/settings/settings.test.ts | 62 +++++++++++++++++++++++++++++++++++++++++++
 src/settings/settings.ts      | 41 ++++++++++++++++++++++++++++
 src/settings/storage.test.ts  | 62 +++++++++++++++++++++++++++++++++++++++++++
 src/settings/storage.ts       | 20 ++++++++++++++
 src/ui/theme.test.ts          | 55 ++++++++++++++++++++++++++++++++++++++
 src/ui/theme.ts               | 49 ++++++++++++++++++++++++++++++++++
 6 files changed, 289 insertions(+)
```
## Full diff
```diff
diff --git a/src/settings/settings.test.ts b/src/settings/settings.test.ts
new file mode 100644
index 0000000..ab5bc27
--- /dev/null
+++ b/src/settings/settings.test.ts
@@ -0,0 +1,62 @@
+import { describe, expect, it } from "vitest";
+
+import { DEFAULT_SETTINGS, validateSettings } from "./settings";
+
+describe("validateSettings", () => {
+  it("provides the specified defaults", () => {
+    expect(DEFAULT_SETTINGS).toEqual({
+      textScale: 1,
+      displayScale: 1,
+      panelColor: "#0669f5",
+      accentColor: "#ed354e",
+      textColor: "#f7ffff",
+    });
+  });
+
+  it("clamps independently supplied scales to the supported range", () => {
+    expect(validateSettings({ textScale: 0.4, displayScale: 2 })).toMatchObject({
+      textScale: 0.8,
+      displayScale: 1.4,
+    });
+  });
+
+  it("accepts six-digit hex colours and normalizes them to lowercase", () => {
+    expect(
+      validateSettings({
+        panelColor: "#ABCDEF",
+        accentColor: "#1A2B3C",
+        textColor: "#F7FFFF",
+      }),
+    ).toMatchObject({
+      panelColor: "#abcdef",
+      accentColor: "#1a2b3c",
+      textColor: "#f7ffff",
+    });
+  });
+
+  it("merges a valid partial object with defaults", () => {
+    expect(validateSettings({ textScale: 1.2, panelColor: "#075ed8" })).toEqual({
+      ...DEFAULT_SETTINGS,
+      textScale: 1.2,
+      panelColor: "#075ed8",
+    });
+  });
+
+  it("falls back for invalid fields without discarding valid fields", () => {
+    expect(
+      validateSettings({
+        textScale: Number.NaN,
+        displayScale: 1.1,
+        panelColor: "blue",
+        accentColor: "#C62F45",
+        textColor: "#fff",
+      }),
+    ).toEqual({
+      textScale: DEFAULT_SETTINGS.textScale,
+      displayScale: 1.1,
+      panelColor: DEFAULT_SETTINGS.panelColor,
+      accentColor: "#c62f45",
+      textColor: DEFAULT_SETTINGS.textColor,
+    });
+  });
+});
diff --git a/src/settings/settings.ts b/src/settings/settings.ts
new file mode 100644
index 0000000..d4ac31b
--- /dev/null
+++ b/src/settings/settings.ts
@@ -0,0 +1,41 @@
+export interface ClockSettings {
+  textScale: number;
+  displayScale: number;
+  panelColor: string;
+  accentColor: string;
+  textColor: string;
+}
+
+export const DEFAULT_SETTINGS: ClockSettings = {
+  textScale: 1,
+  displayScale: 1,
+  panelColor: "#0669f5",
+  accentColor: "#ed354e",
+  textColor: "#f7ffff",
+};
+
+const HEX_COLOR = /^#[0-9a-fA-F]{6}$/;
+
+function clampScale(value: unknown, fallback: number): number {
+  if (typeof value !== "number" || !Number.isFinite(value)) return fallback;
+
+  return Math.min(1.4, Math.max(0.8, value));
+}
+
+function normalizeColor(value: unknown, fallback: string): string {
+  if (typeof value !== "string" || !HEX_COLOR.test(value)) return fallback;
+
+  return value.toLowerCase();
+}
+
+export function validateSettings(value: unknown): ClockSettings {
+  const candidate = value !== null && typeof value === "object" ? value as Partial<ClockSettings> : {};
+
+  return {
+    textScale: clampScale(candidate.textScale, DEFAULT_SETTINGS.textScale),
+    displayScale: clampScale(candidate.displayScale, DEFAULT_SETTINGS.displayScale),
+    panelColor: normalizeColor(candidate.panelColor, DEFAULT_SETTINGS.panelColor),
+    accentColor: normalizeColor(candidate.accentColor, DEFAULT_SETTINGS.accentColor),
+    textColor: normalizeColor(candidate.textColor, DEFAULT_SETTINGS.textColor),
+  };
+}
diff --git a/src/settings/storage.test.ts b/src/settings/storage.test.ts
new file mode 100644
index 0000000..cdaf86c
--- /dev/null
+++ b/src/settings/storage.test.ts
@@ -0,0 +1,62 @@
+import { describe, expect, it } from "vitest";
+
+import { DEFAULT_SETTINGS } from "./settings";
+import { loadSettings, saveSettings, SETTINGS_STORAGE_KEY } from "./storage";
+
+function createStorage(initialValue: string | null = null): Storage {
+  let value = initialValue;
+
+  return {
+    get length() {
+      return value === null ? 0 : 1;
+    },
+    clear() { value = null; },
+    getItem(key) { return key === SETTINGS_STORAGE_KEY ? value : null; },
+    key() { return value === null ? null : SETTINGS_STORAGE_KEY; },
+    removeItem() { value = null; },
+    setItem(key, nextValue) { if (key === SETTINGS_STORAGE_KEY) value = nextValue; },
+  };
+}
+
+describe("settings storage", () => {
+  it("loads valid JSON through settings validation", () => {
+    const storage = createStorage(JSON.stringify({ textScale: 2, accentColor: "#C62F45" }));
+
+    expect(loadSettings(storage)).toEqual({
+      ...DEFAULT_SETTINGS,
+      textScale: 1.4,
+      accentColor: "#c62f45",
+    });
+  });
+
+  it("returns defaults when stored JSON is malformed", () => {
+    expect(loadSettings(createStorage("not json"))).toEqual(DEFAULT_SETTINGS);
+  });
+
+  it("returns defaults when local storage cannot be accessed", () => {
+    const storage = createStorage();
+    storage.getItem = () => { throw new DOMException("Blocked", "SecurityError"); };
+
+    expect(loadSettings(storage)).toEqual(DEFAULT_SETTINGS);
+  });
+
+  it("does not throw when local storage cannot save settings", () => {
+    const storage = createStorage();
+    storage.setItem = () => { throw new DOMException("Full", "QuotaExceededError"); };
+
+    expect(() => saveSettings(storage, DEFAULT_SETTINGS)).not.toThrow();
+  });
+
+  it("validates settings before serializing", () => {
+    const storage = createStorage();
+    let serialized = "";
+    storage.setItem = (_key, value) => { serialized = value; };
+
+    saveSettings(storage, { ...DEFAULT_SETTINGS, textScale: 9, panelColor: "blue" });
+
+    expect(JSON.parse(serialized)).toEqual({
+      ...DEFAULT_SETTINGS,
+      textScale: 1.4,
+    });
+  });
+});
diff --git a/src/settings/storage.ts b/src/settings/storage.ts
new file mode 100644
index 0000000..3fc77e3
--- /dev/null
+++ b/src/settings/storage.ts
@@ -0,0 +1,20 @@
+import { DEFAULT_SETTINGS, validateSettings, type ClockSettings } from "./settings";
+
+export const SETTINGS_STORAGE_KEY = "jst-225-clock.settings.v1";
+
+export function loadSettings(storage: Storage): ClockSettings {
+  try {
+    const serialized = storage.getItem(SETTINGS_STORAGE_KEY);
+    return serialized === null ? { ...DEFAULT_SETTINGS } : validateSettings(JSON.parse(serialized));
+  } catch {
+    return { ...DEFAULT_SETTINGS };
+  }
+}
+
+export function saveSettings(storage: Storage, settings: ClockSettings): void {
+  try {
+    storage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(validateSettings(settings)));
+  } catch {
+    // Storage can be unavailable, full, or blocked; settings remain usable in memory.
+  }
+}
diff --git a/src/ui/theme.test.ts b/src/ui/theme.test.ts
new file mode 100644
index 0000000..98bb3ce
--- /dev/null
+++ b/src/ui/theme.test.ts
@@ -0,0 +1,55 @@
+import { describe, expect, it } from "vitest";
+
+import { DEFAULT_SETTINGS } from "../settings/settings";
+import { applyTheme, contrastRatio, hasMinimumContrast, relativeLuminance } from "./theme";
+
+describe("applyTheme", () => {
+  it("maps the supplied settings to CSS custom properties", () => {
+    const root = document.createElement("main");
+
+    applyTheme(root, {
+      textScale: 1.2,
+      displayScale: 1.1,
+      panelColor: "#075ed8",
+      accentColor: "#c62f45",
+      textColor: "#ffffff",
+    });
+
+    expect(root.style.getPropertyValue("--text-scale")).toBe("1.2");
+    expect(root.style.getPropertyValue("--display-scale")).toBe("1.1");
+    expect(root.style.getPropertyValue("--panel-color")).toBe("#075ed8");
+    expect(root.style.getPropertyValue("--accent-color")).toBe("#c62f45");
+    expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
+  });
+
+  it("keeps the approved default display colours at the large-text 3:1 threshold", () => {
+    expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.panelColor)).toBeGreaterThanOrEqual(3);
+    expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.accentColor)).toBeGreaterThanOrEqual(3);
+  });
+
+  it("falls back to the default text colour for a display combination below 3:1", () => {
+    const root = document.createElement("main");
+
+    applyTheme(root, {
+      ...DEFAULT_SETTINGS,
+      panelColor: "#000000",
+      accentColor: "#111111",
+      textColor: "#222222",
+    });
+
+    expect(root.style.getPropertyValue("--text-color")).toBe(DEFAULT_SETTINGS.textColor);
+  });
+});
+
+describe("contrast helpers", () => {
+  it("calculates WCAG relative luminance and contrast ratios", () => {
+    expect(relativeLuminance("#000000")).toBe(0);
+    expect(relativeLuminance("#ffffff")).toBe(1);
+    expect(contrastRatio("#000000", "#ffffff")).toBe(21);
+  });
+
+  it("supports the 4.5:1 normal-text threshold needed by settings UI", () => {
+    expect(hasMinimumContrast("#000000", "#ffffff", 4.5)).toBe(true);
+    expect(hasMinimumContrast("#777777", "#ffffff", 4.5)).toBe(false);
+  });
+});
diff --git a/src/ui/theme.ts b/src/ui/theme.ts
new file mode 100644
index 0000000..5464483
--- /dev/null
+++ b/src/ui/theme.ts
@@ -0,0 +1,49 @@
+import { DEFAULT_SETTINGS, validateSettings, type ClockSettings } from "../settings/settings";
+
+const LARGE_TEXT_MINIMUM_CONTRAST = 3;
+
+function channelToLinear(channel: number): number {
+  const normalized = channel / 255;
+  return normalized <= 0.04045
+    ? normalized / 12.92
+    : ((normalized + 0.055) / 1.055) ** 2.4;
+}
+
+export function relativeLuminance(color: string): number {
+  const red = Number.parseInt(color.slice(1, 3), 16);
+  const green = Number.parseInt(color.slice(3, 5), 16);
+  const blue = Number.parseInt(color.slice(5, 7), 16);
+
+  return 0.2126 * channelToLinear(red) + 0.7152 * channelToLinear(green) + 0.0722 * channelToLinear(blue);
+}
+
+export function contrastRatio(first: string, second: string): number {
+  const firstLuminance = relativeLuminance(first);
+  const secondLuminance = relativeLuminance(second);
+  const lighter = Math.max(firstLuminance, secondLuminance);
+  const darker = Math.min(firstLuminance, secondLuminance);
+
+  return (lighter + 0.05) / (darker + 0.05);
+}
+
+export function hasMinimumContrast(first: string, second: string, minimum: number): boolean {
+  return contrastRatio(first, second) >= minimum;
+}
+
+function displayTextColor(settings: ClockSettings): string {
+  const isReadableOnPanel = hasMinimumContrast(settings.textColor, settings.panelColor, LARGE_TEXT_MINIMUM_CONTRAST);
+  const isReadableOnAccent = hasMinimumContrast(settings.textColor, settings.accentColor, LARGE_TEXT_MINIMUM_CONTRAST);
+
+  return isReadableOnPanel && isReadableOnAccent ? settings.textColor : DEFAULT_SETTINGS.textColor;
+}
+
+export function applyTheme(root: HTMLElement, settings: ClockSettings): void {
+  const validated = validateSettings(settings);
+  const textColor = displayTextColor(validated);
+
+  root.style.setProperty("--text-scale", String(validated.textScale));
+  root.style.setProperty("--display-scale", String(validated.displayScale));
+  root.style.setProperty("--panel-color", validated.panelColor);
+  root.style.setProperty("--accent-color", validated.accentColor);
+  root.style.setProperty("--text-color", textColor);
+}
```
