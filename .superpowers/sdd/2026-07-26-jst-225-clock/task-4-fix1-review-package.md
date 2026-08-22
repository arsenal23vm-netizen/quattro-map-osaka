# Task 4 Fix Round 1 Review Package
## Commits
```
90574cb fix: choose accessible display text fallback
```
## Diff stat
```
 src/ui/theme.test.ts | 19 +++++++++++++++++--
 src/ui/theme.ts      | 11 ++++++++++-
 2 files changed, 27 insertions(+), 3 deletions(-)
```
## Full diff
```diff
diff --git a/src/ui/theme.test.ts b/src/ui/theme.test.ts
index 98bb3ce..4e392b0 100644
--- a/src/ui/theme.test.ts
+++ b/src/ui/theme.test.ts
@@ -20,31 +20,46 @@ describe("applyTheme", () => {
     expect(root.style.getPropertyValue("--panel-color")).toBe("#075ed8");
     expect(root.style.getPropertyValue("--accent-color")).toBe("#c62f45");
     expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
   });
 
   it("keeps the approved default display colours at the large-text 3:1 threshold", () => {
     expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.panelColor)).toBeGreaterThanOrEqual(3);
     expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.accentColor)).toBeGreaterThanOrEqual(3);
   });
 
-  it("falls back to the default text colour for a display combination below 3:1", () => {
+  it("chooses white when it has the strongest minimum contrast across dark display backgrounds", () => {
     const root = document.createElement("main");
 
     applyTheme(root, {
       ...DEFAULT_SETTINGS,
       panelColor: "#000000",
       accentColor: "#111111",
       textColor: "#222222",
     });
 
-    expect(root.style.getPropertyValue("--text-color")).toBe(DEFAULT_SETTINGS.textColor);
+    expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
+  });
+
+  it("chooses black for light display backgrounds when the selected text fails 3:1", () => {
+    const root = document.createElement("main");
+
+    applyTheme(root, {
+      ...DEFAULT_SETTINGS,
+      panelColor: "#ffffff",
+      accentColor: "#eeeeee",
+      textColor: "#f7ffff",
+    });
+
+    expect(root.style.getPropertyValue("--text-color")).toBe("#000000");
+    expect(contrastRatio("#000000", "#ffffff")).toBeGreaterThanOrEqual(3);
+    expect(contrastRatio("#000000", "#eeeeee")).toBeGreaterThanOrEqual(3);
   });
 });
 
 describe("contrast helpers", () => {
   it("calculates WCAG relative luminance and contrast ratios", () => {
     expect(relativeLuminance("#000000")).toBe(0);
     expect(relativeLuminance("#ffffff")).toBe(1);
     expect(contrastRatio("#000000", "#ffffff")).toBe(21);
   });
 
diff --git a/src/ui/theme.ts b/src/ui/theme.ts
index 5464483..fabf473 100644
--- a/src/ui/theme.ts
+++ b/src/ui/theme.ts
@@ -27,21 +27,30 @@ export function contrastRatio(first: string, second: string): number {
 }
 
 export function hasMinimumContrast(first: string, second: string, minimum: number): boolean {
   return contrastRatio(first, second) >= minimum;
 }
 
 function displayTextColor(settings: ClockSettings): string {
   const isReadableOnPanel = hasMinimumContrast(settings.textColor, settings.panelColor, LARGE_TEXT_MINIMUM_CONTRAST);
   const isReadableOnAccent = hasMinimumContrast(settings.textColor, settings.accentColor, LARGE_TEXT_MINIMUM_CONTRAST);
 
-  return isReadableOnPanel && isReadableOnAccent ? settings.textColor : DEFAULT_SETTINGS.textColor;
+  if (isReadableOnPanel && isReadableOnAccent) return settings.textColor;
+
+  const minimumContrast = (textColor: string) => Math.min(
+    contrastRatio(textColor, settings.panelColor),
+    contrastRatio(textColor, settings.accentColor),
+  );
+  const blackContrast = minimumContrast("#000000");
+  const whiteContrast = minimumContrast("#ffffff");
+
+  return blackContrast > whiteContrast ? "#000000" : "#ffffff";
 }
 
 export function applyTheme(root: HTMLElement, settings: ClockSettings): void {
   const validated = validateSettings(settings);
   const textColor = displayTextColor(validated);
 
   root.style.setProperty("--text-scale", String(validated.textScale));
   root.style.setProperty("--display-scale", String(validated.displayScale));
   root.style.setProperty("--panel-color", validated.panelColor);
   root.style.setProperty("--accent-color", validated.accentColor);
```
