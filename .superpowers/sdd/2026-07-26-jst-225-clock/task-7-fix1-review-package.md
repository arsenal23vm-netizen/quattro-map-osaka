# Task 7 Fix Round 1 Review Package
## Commits
```
26f9b00 fix: guard resumed clock lifecycle
```
## Diff stat
```
 src/main.test.ts | 45 +++++++++++++++++++++++++++++++++++++++------
 src/main.ts      |  8 ++++++--
 2 files changed, 45 insertions(+), 8 deletions(-)
```
## Full diff
```diff
diff --git a/src/main.test.ts b/src/main.test.ts
index 9ab6d83..242c1a4 100644
--- a/src/main.test.ts
+++ b/src/main.test.ts
@@ -224,43 +224,76 @@ describe("createApp", () => {
     app.tick(new Date(2026, 6, 27, 0, 0, 1));
 
     expect(field(app.root, "date").textContent).toBe("2026.07.27");
     expect(field(app.root, "weekday").textContent).toBe("月曜日 / Monday");
     expect(field(app.root, "zone").textContent).toContain("Asia/Osaka");
     expect(zoneResolutions).toBe(2);
 
     app.cleanup();
   });
 
-  it("renders immediately from fresh time and zone data when the document becomes visible", () => {
+  it("re-detects the zone and renders fresh time when the document becomes visible on the same date", () => {
     let visible = false;
+    let zoneResolutions = 0;
     Object.defineProperty(document, "visibilityState", {
       configurable: true,
       get: () => visible ? "visible" : "hidden",
     });
     const app = setup({
-      resolveZone: (date) => date.getDate() === 27 ? OSAKA_ZONE : TOKYO_ZONE,
+      resolveZone: () => {
+        zoneResolutions += 1;
+        return zoneResolutions === 1 ? TOKYO_ZONE : OSAKA_ZONE;
+      },
     });
 
-    app.setNow(new Date(2026, 6, 27, 8, 10, 11));
+    app.setNow(new Date(2026, 6, 26, 18, 10, 11));
     visible = true;
     document.dispatchEvent(new Event("visibilitychange"));
 
-    expect(field(app.root, "time").textContent).toBe("08:10");
-    expect(field(app.root, "date").textContent).toBe("2026.07.27");
-    expect(field(app.root, "weekday").textContent).toBe("月曜日 / Monday");
+    expect(field(app.root, "time").textContent).toBe("18:10");
+    expect(field(app.root, "date").textContent).toBe("2026.07.26");
+    expect(field(app.root, "weekday").textContent).toBe("日曜日 / Sunday");
     expect(field(app.root, "seconds").textContent).toBe("11");
     expect(field(app.root, "zone").textContent).toContain("Asia/Osaka");
+    expect(field(app.root, "title-ja").textContent).toBe("大阪標準時");
+    expect(zoneResolutions).toBe(2);
 
     app.cleanup();
   });
 
+  it("ignores a pending full-screen rejection after cleanup", async () => {
+    let rejectFullscreen: ((reason?: unknown) => void) | undefined;
+    const fullscreenRequest = new Promise<void>((_resolve, reject) => {
+      rejectFullscreen = reject;
+    });
+    Object.defineProperty(document.documentElement, "requestFullscreen", {
+      configurable: true,
+      value: () => fullscreenRequest,
+    });
+    Object.defineProperty(document, "fullscreenElement", {
+      configurable: true,
+      value: null,
+    });
+    const app = setup();
+    const status = app.root.querySelector<HTMLElement>('[role="status"]');
+    if (!status || !rejectFullscreen) throw new Error("Full-screen test setup failed");
+
+    control<HTMLButtonElement>(app.root, "settings-trigger").click();
+    control<HTMLButtonElement>(app.root, "settings-fullscreen").click();
+    app.cleanup();
+    rejectFullscreen(new Error("Denied after cleanup"));
+    await Promise.resolve();
+    await Promise.resolve();
+
+    expect(status.textContent).toBe("");
+  });
+
   it("cleans up the ticker, dialog, and visibility listener and ignores late callbacks", () => {
     let visible = true;
     Object.defineProperty(document, "visibilityState", {
       configurable: true,
       get: () => visible ? "visible" : "hidden",
     });
     const app = setup();
     const trigger = control<HTMLButtonElement>(app.root, "settings-trigger");
     const dialog = control<HTMLDialogElement>(app.root, "settings-dialog");
     const timeBeforeCleanup = field(app.root, "time").textContent;
diff --git a/src/main.ts b/src/main.ts
index 664f805..cb02856 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -35,49 +35,53 @@ export function createApp(dependencies: AppDependencies): () => void {
     now = () => new Date(),
     startTicker = startAlignedTicker,
     resolveZone = resolveTimeZone,
     document: appDocument = document,
   } = dependencies;
   const settings = loadSettings(storage);
 
   applyTheme(root, settings);
 
   const view = createClockView(root);
+  let active = true;
   const settingsDialog = createSettingsDialog({
     trigger: requiredElement(root, "#settings-trigger"),
     dialog: requiredElement(root, "#settings-dialog"),
     initialSettings: settings,
     onChange(nextSettings) {
+      if (!active) return;
       const validated = validateSettings(nextSettings);
       applyTheme(root, validated);
       saveSettings(storage, validated);
     },
-    onStatus: (message) => view.setStatus(message),
+    onStatus(message) {
+      if (active) view.setStatus(message);
+    },
   });
-  let active = true;
   let renderedDateKey: string | undefined;
   let zone: TimeZoneInfo | undefined;
 
   const render = (date: Date) => {
     if (!active) return;
 
     const dateKey = localDateKey(date);
     if (!zone || dateKey !== renderedDateKey) {
       zone = resolveZone(date);
       renderedDateKey = dateKey;
     }
 
     view.render(formatClock(date), zone);
     root.removeAttribute("aria-busy");
   };
   const handleVisibilityChange = () => {
     if (appDocument.visibilityState === "visible") {
+      zone = undefined;
       render(now());
     }
   };
 
   render(now());
   appDocument.addEventListener("visibilitychange", handleVisibilityChange);
   const stopTicker = startTicker(render);
 
   return () => {
     if (!active) return;
```
