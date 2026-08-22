# Final Fix Review Package
## Commits
```
be36480 fix: complete final clock review
```
## Diff stat
```
 index.html                    | 14 +++---
 src/main.test.ts              | 39 ++++++++++++++---
 src/main.ts                   | 12 +++---
 src/smoke.test.ts             | 20 ++++++++-
 src/styles.css                | 36 ++++++++++------
 src/styles.test.ts            | 13 ++++--
 src/ui/clockView.test.ts      | 10 ++---
 src/ui/settingsDialog.test.ts | 99 +++++++++++++++++++++++++++++++++++++++----
 src/ui/settingsDialog.ts      | 30 +++++++++----
 src/ui/theme.test.ts          | 30 ++++++++++++-
 src/ui/theme.ts               | 27 +++++-------
 vite.config.test.ts           | 18 +++++++-
 vite.config.ts                |  7 +--
 13 files changed, 277 insertions(+), 78 deletions(-)
```
## Full diff
```diff
diff --git a/index.html b/index.html
index 61e6bb5..5643d90 100644
--- a/index.html
+++ b/index.html
@@ -1,56 +1,56 @@
 <!doctype html>
 <html lang="ja">
   <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
     <title>JST 225 Clock</title>
   </head>
   <body>
-    <main id="app">
+    <main id="app" aria-busy="true">
       <section class="clock-board" aria-labelledby="clock-title-ja">
         <header class="clock-header">
           <div class="clock-title-group">
             <p class="clock-title-ja" data-clock-field="title-ja" id="clock-title-ja">日本標準時</p>
             <h1 class="clock-title-en" data-clock-field="title-en">Japan Standard Time 225</h1>
           </div>
           <button id="settings-trigger" type="button" aria-label="表示設定を開く">設定</button>
         </header>
 
         <div class="clock-panel">
           <section class="primary-time" aria-labelledby="time-label">
             <p class="field-label" id="time-label"><span lang="ja">現在時刻</span><span lang="en">Current Time</span></p>
-            <output class="primary-value" data-clock-field="time">--:--</output>
+            <span class="primary-value" data-clock-field="time">--:--</span>
           </section>
 
           <dl class="clock-rows">
             <div class="clock-row date-row">
               <dt class="field-label"><span lang="ja">日付</span><span lang="en">Date</span></dt>
-              <dd><output data-clock-field="date">----</output></dd>
+              <dd><span data-clock-field="date">----</span></dd>
             </div>
             <div class="clock-row">
               <dt class="field-label"><span lang="ja">曜日</span><span lang="en">Day</span></dt>
-              <dd><output data-clock-field="weekday">----</output></dd>
+              <dd><span data-clock-field="weekday">----</span></dd>
             </div>
             <div class="clock-row">
               <dt class="field-label"><span lang="ja">秒</span><span lang="en">Seconds</span></dt>
-              <dd><output data-clock-field="seconds">--</output></dd>
+              <dd><span data-clock-field="seconds">--</span></dd>
             </div>
             <div class="clock-row">
               <dt class="field-label"><span lang="ja">時間帯</span><span lang="en">Time Zone</span></dt>
-              <dd><output data-clock-field="zone">Asia/Tokyo（JST）</output></dd>
+              <dd><span data-clock-field="zone">Asia/Tokyo（JST）</span></dd>
             </div>
           </dl>
         </div>
       </section>
 
-      <p class="sr-only" role="status" aria-live="polite"></p>
+      <p class="app-status" role="status" aria-live="polite"></p>
 
       <dialog id="settings-dialog" class="settings-dialog" aria-labelledby="settings-dialog-title" hidden>
         <h2 id="settings-dialog-title">表示設定</h2>
         <p class="settings-dialog__description">変更はすぐに時計へ反映されます。</p>
 
         <div class="settings-dialog__fields">
           <div class="settings-field">
             <label for="settings-text-scale">文字サイズ</label>
             <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" value="1" />
           </div>
diff --git a/src/main.test.ts b/src/main.test.ts
index 242c1a4..3350ca4 100644
--- a/src/main.test.ts
+++ b/src/main.test.ts
@@ -31,25 +31,25 @@ function clockFixture(): HTMLElement {
   const root = document.createElement("main");
   root.id = "app";
   root.setAttribute("aria-busy", "true");
   root.innerHTML = `
     <header>
       <span data-clock-field="title-ja"></span>
       <span data-clock-field="title-en"></span>
       <button id="settings-trigger" type="button">設定</button>
     </header>
     <section>
-      <output data-clock-field="time"></output>
-      <output data-clock-field="date"></output>
-      <output data-clock-field="weekday"></output>
-      <output data-clock-field="seconds"></output>
-      <output data-clock-field="zone"></output>
+      <span data-clock-field="time"></span>
+      <span data-clock-field="date"></span>
+      <span data-clock-field="weekday"></span>
+      <span data-clock-field="seconds"></span>
+      <span data-clock-field="zone"></span>
     </section>
     <p role="status"></p>
     <dialog id="settings-dialog" hidden>
       <label for="settings-text-scale">文字サイズ</label>
       <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" />
       <label for="settings-display-scale">表示サイズ</label>
       <input id="settings-display-scale" type="range" min="0.8" max="1.4" step="0.05" />
       <label for="settings-panel-color">パネル色</label>
       <input id="settings-panel-color" type="color" />
       <label for="settings-accent-color">アクセント色</label>
@@ -224,20 +224,49 @@ describe("createApp", () => {
     app.tick(new Date(2026, 6, 27, 0, 0, 1));
 
     expect(field(app.root, "date").textContent).toBe("2026.07.27");
     expect(field(app.root, "weekday").textContent).toBe("月曜日 / Monday");
     expect(field(app.root, "zone").textContent).toContain("Asia/Osaka");
     expect(zoneResolutions).toBe(2);
 
     app.cleanup();
   });
 
+  it("re-detects the zone when the UTC offset changes during the same local date", () => {
+    let zoneResolutions = 0;
+    const beforeOffsetChange = new Date(2026, 6, 26, 1, 30, 0);
+    const afterOffsetChange = new Date(2026, 6, 26, 2, 30, 0);
+    Object.defineProperty(beforeOffsetChange, "getTimezoneOffset", {
+      value: () => 240,
+    });
+    Object.defineProperty(afterOffsetChange, "getTimezoneOffset", {
+      value: () => 300,
+    });
+    const app = setup({
+      initialDate: beforeOffsetChange,
+      resolveZone: () => {
+        zoneResolutions += 1;
+        return zoneResolutions === 1
+          ? { ...TOKYO_ZONE, abbreviation: "DST" }
+          : { ...TOKYO_ZONE, abbreviation: "STD" };
+      },
+    });
+
+    expect(field(app.root, "zone").textContent).toContain("DST");
+    app.tick(afterOffsetChange);
+
+    expect(field(app.root, "zone").textContent).toContain("STD");
+    expect(zoneResolutions).toBe(2);
+
+    app.cleanup();
+  });
+
   it("re-detects the zone and renders fresh time when the document becomes visible on the same date", () => {
     let visible = false;
     let zoneResolutions = 0;
     Object.defineProperty(document, "visibilityState", {
       configurable: true,
       get: () => visible ? "visible" : "hidden",
     });
     const app = setup({
       resolveZone: () => {
         zoneResolutions += 1;
diff --git a/src/main.ts b/src/main.ts
index cb02856..38de21f 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -17,22 +17,22 @@ export interface AppDependencies {
   resolveZone?: (date: Date) => TimeZoneInfo;
   document?: Document;
 }
 
 function requiredElement<T extends HTMLElement>(root: HTMLElement, selector: string): T {
   const element = root.querySelector<T>(selector);
   if (!element) throw new Error(`Missing required application hook: ${selector}`);
   return element;
 }
 
-function localDateKey(date: Date): string {
-  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
+function zoneCacheKey(date: Date): string {
+  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}@${date.getTimezoneOffset()}`;
 }
 
 export function createApp(dependencies: AppDependencies): () => void {
   const {
     root,
     storage,
     now = () => new Date(),
     startTicker = startAlignedTicker,
     resolveZone = resolveTimeZone,
     document: appDocument = document,
@@ -50,30 +50,30 @@ export function createApp(dependencies: AppDependencies): () => void {
     onChange(nextSettings) {
       if (!active) return;
       const validated = validateSettings(nextSettings);
       applyTheme(root, validated);
       saveSettings(storage, validated);
     },
     onStatus(message) {
       if (active) view.setStatus(message);
     },
   });
-  let renderedDateKey: string | undefined;
+  let renderedZoneKey: string | undefined;
   let zone: TimeZoneInfo | undefined;
 
   const render = (date: Date) => {
     if (!active) return;
 
-    const dateKey = localDateKey(date);
-    if (!zone || dateKey !== renderedDateKey) {
+    const cacheKey = zoneCacheKey(date);
+    if (!zone || cacheKey !== renderedZoneKey) {
       zone = resolveZone(date);
-      renderedDateKey = dateKey;
+      renderedZoneKey = cacheKey;
     }
 
     view.render(formatClock(date), zone);
     root.removeAttribute("aria-busy");
   };
   const handleVisibilityChange = () => {
     if (appDocument.visibilityState === "visible") {
       zone = undefined;
       render(now());
     }
diff --git a/src/smoke.test.ts b/src/smoke.test.ts
index 09a8447..4038ca5 100644
--- a/src/smoke.test.ts
+++ b/src/smoke.test.ts
@@ -5,17 +5,35 @@ import { describe, expect, it } from "vitest";
 describe("project harness", () => {
   it("runs TypeScript tests", () => {
     expect(2 + 2).toBe(4);
   });
 });
 
 describe("HTML entry point", () => {
   it("provides the semantic clock mount without malformed tag text", () => {
     const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
 
-    expect(html).toContain('<main id="app">');
+    expect(html).toContain('<main id="app" aria-busy="true">');
     expect(html).toContain('data-clock-field="time"');
     expect(html).toContain('id="settings-trigger"');
     expect(html).toContain('<dialog id="settings-dialog"');
     expect(html).not.toMatch(/(?<!<)\/main>/);
   });
+
+  it("keeps dynamic clock fields out of live-region semantics", () => {
+    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
+    const parsed = new DOMParser().parseFromString(html, "text/html");
+    const fields = Array.from(parsed.querySelectorAll<HTMLElement>("[data-clock-field]"));
+
+    expect(fields).toHaveLength(7);
+    for (const field of fields) {
+      expect(field.tagName).not.toBe("OUTPUT");
+      expect(field.hasAttribute("role")).toBe(false);
+      expect(field.hasAttribute("aria-live")).toBe(false);
+    }
+
+    const status = parsed.querySelector<HTMLElement>('[role="status"]');
+    expect(status?.classList.contains("app-status")).toBe(true);
+    expect(status?.classList.contains("sr-only")).toBe(false);
+    expect(status?.getAttribute("aria-live")).toBe("polite");
+  });
 });
diff --git a/src/styles.css b/src/styles.css
index d17b232..2fd6ca4 100644
--- a/src/styles.css
+++ b/src/styles.css
@@ -1,29 +1,31 @@
 :root {
   color: var(--text-color, #f7ffff);
   background: #07101f;
   font-family: Inter, "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif;
   font-synthesis: none;
   --text-scale: 1;
   --display-scale: 1;
   --panel-color: #0669f5;
   --accent-color: #ed354e;
   --text-color: #f7ffff;
+  --panel-foreground: #f7ffff;
+  --accent-foreground: #f7ffff;
 }
 
 * { box-sizing: border-box; }
 
 html, body { min-width: 0; margin: 0; }
 
 body { min-height: 100dvh; overflow-x: hidden; }
 
-button, output { font: inherit; }
+button { font: inherit; }
 
 button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
 
 #app {
   display: grid;
   min-height: 100dvh;
   place-items: center;
   color: var(--text-color);
   padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
 }
@@ -75,20 +77,21 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
   background: transparent;
   font-size: calc(0.9rem * var(--text-scale));
   font-weight: 700;
   cursor: pointer;
 }
 
 #settings-trigger:hover { background: rgb(247 255 255 / 14%); }
 
 .clock-panel {
   padding: clamp(1rem, 3vw, 2.5rem);
+  color: var(--panel-foreground);
   background: linear-gradient(135deg, color-mix(in srgb, var(--panel-color) 92%, #003fa5), var(--panel-color));
 }
 
 .primary-time {
   display: grid;
   gap: clamp(0.55rem, 1.5vw, 1rem);
   padding: clamp(1rem, 3.5vw, 2.6rem);
   border-radius: clamp(0.75rem, 1.8vw, 1.25rem);
   color: #075bdb;
   background: #f7ffff;
@@ -109,21 +112,21 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
   font-weight: 800;
 }
 
 .field-label span[lang="en"] {
   font-size: calc(clamp(0.65rem, 1.15vw, 0.82rem) * var(--text-scale));
   font-weight: 700;
   letter-spacing: 0.05em;
   text-transform: uppercase;
 }
 
-.primary-value, .clock-row output {
+.primary-value, .clock-row [data-clock-field] {
   display: block;
   overflow-wrap: anywhere;
   font-variant-numeric: tabular-nums;
 }
 
 .primary-value {
   font-size: calc(clamp(4rem, 13vw, 9rem) * var(--display-scale));
   font-weight: 850;
   letter-spacing: -0.075em;
   line-height: 0.9;
@@ -149,37 +152,46 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
 
 .clock-row dd {
   font-size: calc(clamp(1.15rem, 2.5vw, 2.05rem) * var(--display-scale));
   font-weight: 800;
   letter-spacing: 0.01em;
   line-height: 1.1;
   text-align: right;
 }
 
 .date-row {
-  color: var(--text-color);
+  color: var(--accent-foreground);
   border-color: transparent;
   background: var(--accent-color);
   box-shadow: 0 0.65rem 1.4rem rgb(0 30 93 / 20%);
 }
 
-.sr-only {
-  position: absolute;
-  inline-size: 1px;
-  block-size: 1px;
-  padding: 0;
-  overflow: hidden;
-  clip: rect(0, 0, 0, 0);
-  white-space: nowrap;
-  border: 0;
+.app-status {
+  position: fixed;
+  z-index: 2;
+  inset-inline: 1rem;
+  inset-block-end: max(1rem, env(safe-area-inset-bottom));
+  inline-size: fit-content;
+  max-inline-size: min(36rem, calc(100% - 2rem));
+  margin: 0 auto;
+  border: 1px solid rgb(247 255 255 / 35%);
+  border-radius: 0.65rem;
+  padding: 0.75rem 1rem;
+  color: #f7ffff;
+  background: #07101f;
+  box-shadow: 0 0.7rem 2rem rgb(0 0 0 / 35%);
+  line-height: 1.5;
+  pointer-events: none;
 }
 
+.app-status:empty { display: none; }
+
 dialog { color: #07101f; }
 
 .settings-dialog {
   inline-size: min(calc(100% - 2rem), 34rem);
   max-block-size: calc(100dvh - 2rem);
   margin: auto;
   overflow: auto;
   border: 0;
   border-radius: 1rem;
   padding: clamp(1.25rem, 4vw, 2rem);
diff --git a/src/styles.test.ts b/src/styles.test.ts
index b1af7da..3391afa 100644
--- a/src/styles.test.ts
+++ b/src/styles.test.ts
@@ -6,24 +6,29 @@ const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
 
 function rule(selector: string): string {
   const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
   const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
 
   if (!match) throw new Error(`Missing CSS rule for ${selector}`);
   return match[1];
 }
 
 describe("clock board CSS contracts", () => {
-  it("uses the app theme text colour for the board and date row while preserving blue time numerals", () => {
-    expect(rule("#app")).toMatch(/color:\s*var\(--text-color\)/);
-    expect(rule(".clock-board")).toMatch(/color:\s*var\(--text-color\)/);
-    expect(rule(".date-row")).toMatch(/color:\s*var\(--text-color\)/);
+  it("uses independent readable foregrounds for the panel and accent row while preserving blue time numerals", () => {
+    expect(rule(".clock-panel")).toMatch(/color:\s*var\(--panel-foreground\)/);
+    expect(rule(".date-row")).toMatch(/color:\s*var\(--accent-foreground\)/);
     expect(rule(".primary-time")).toMatch(/color:\s*#075bdb/);
   });
 
+  it("shows non-empty status feedback without intercepting pointer input", () => {
+    expect(rule(".app-status")).toMatch(/position:\s*fixed/);
+    expect(rule(".app-status")).toMatch(/pointer-events:\s*none/);
+    expect(rule(".app-status:empty")).toMatch(/display:\s*none/);
+  });
+
   it("compacts wide short viewports so the full board remains visible", () => {
     expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)/);
     expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.clock-header\s*\{[\s\S]*?padding:/);
     expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.clock-row\s*\{[\s\S]*?padding:/);
     expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.primary-value\s*\{[\s\S]*?font-size:/);
   });
 });
diff --git a/src/ui/clockView.test.ts b/src/ui/clockView.test.ts
index d9d815e..82d8d19 100644
--- a/src/ui/clockView.test.ts
+++ b/src/ui/clockView.test.ts
@@ -20,25 +20,25 @@ const zone: TimeZoneInfo = {
 
 function createFixture(): HTMLElement {
   const root = document.createElement("main");
   root.innerHTML = `
     <header>
       <span data-clock-field="title-ja"></span>
       <span data-clock-field="title-en"></span>
       <button id="settings-trigger" type="button" aria-label="表示設定を開く">設定</button>
     </header>
     <section>
-      <output data-clock-field="time"></output>
-      <output data-clock-field="date"></output>
-      <output data-clock-field="weekday"></output>
-      <output data-clock-field="seconds"></output>
-      <output data-clock-field="zone"></output>
+      <span data-clock-field="time"></span>
+      <span data-clock-field="date"></span>
+      <span data-clock-field="weekday"></span>
+      <span data-clock-field="seconds"></span>
+      <span data-clock-field="zone"></span>
     </section>
     <p role="status"></p>
     <dialog id="settings-dialog"></dialog>
   `;
   return root;
 }
 
 function field(root: HTMLElement, name: string): HTMLElement {
   const element = root.querySelector<HTMLElement>(`[data-clock-field="${name}"]`);
   if (!element) throw new Error(`Missing test fixture field: ${name}`);
diff --git a/src/ui/settingsDialog.test.ts b/src/ui/settingsDialog.test.ts
index 2f0137a..165159a 100644
--- a/src/ui/settingsDialog.test.ts
+++ b/src/ui/settingsDialog.test.ts
@@ -1,19 +1,21 @@
 import { readFileSync } from "node:fs";
 import { resolve } from "node:path";
 import { describe, expect, it, vi } from "vitest";
 
 import { DEFAULT_SETTINGS } from "../settings/settings";
 import { hasMinimumContrast } from "./theme";
 import { createSettingsDialog } from "./settingsDialog";
 
 const FULLSCREEN_FAILURE_MESSAGE = "フルスクリーンに切り替えられませんでした";
+const ENTER_FULLSCREEN_LABEL = "全画面表示";
+const EXIT_FULLSCREEN_LABEL = "全画面表示を終了";
 
 function createFixture() {
   document.body.innerHTML = `
     <button id="settings-trigger" type="button">設定</button>
     <button id="background-action" type="button">背景の操作</button>
     <dialog id="settings-dialog" hidden>
       <h2 id="settings-dialog-title">表示設定</h2>
       <label for="settings-text-scale">文字サイズ</label>
       <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" />
       <label for="settings-display-scale">表示サイズ</label>
@@ -149,62 +151,143 @@ describe("createSettingsDialog", () => {
   it("hides an open fallback dialog and restores trigger focus when destroyed", () => {
     const { controller, dialog, trigger } = setup();
     controller.open();
 
     controller.destroy();
 
     expect(dialog.hidden).toBe(true);
     expect(document.activeElement).toBe(trigger);
   });
 
-  it("enters full-screen when the document is not full-screen", async () => {
+  it("initializes the full-screen button for entering full-screen", () => {
+    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
+
+    setup();
+
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(ENTER_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("false");
+  });
+
+  it("updates the button state after entering full-screen", async () => {
     const { controller } = setup();
-    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
+    let fullscreenElement: Element | null = null;
+    const requestFullscreen = vi.fn().mockImplementation(async () => {
+      fullscreenElement = document.documentElement;
+    });
     Object.defineProperty(document.documentElement, "requestFullscreen", { configurable: true, value: requestFullscreen });
-    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
+    Object.defineProperty(document, "fullscreenElement", {
+      configurable: true,
+      get: () => fullscreenElement,
+    });
 
     controller.open();
     control<HTMLButtonElement>("settings-fullscreen").click();
     await Promise.resolve();
+    await Promise.resolve();
 
     expect(requestFullscreen).toHaveBeenCalledOnce();
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(EXIT_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("true");
   });
 
-  it("exits full-screen when the document is already full-screen", async () => {
-    const { controller } = setup();
-    const exitFullscreen = vi.fn().mockResolvedValue(undefined);
+  it("updates the button state after exiting full-screen", async () => {
+    let fullscreenElement: Element | null = document.documentElement;
+    const exitFullscreen = vi.fn().mockImplementation(async () => {
+      fullscreenElement = null;
+    });
     Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exitFullscreen });
-    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: document.documentElement });
+    Object.defineProperty(document, "fullscreenElement", {
+      configurable: true,
+      get: () => fullscreenElement,
+    });
+    const { controller } = setup();
 
     controller.open();
     control<HTMLButtonElement>("settings-fullscreen").click();
     await Promise.resolve();
+    await Promise.resolve();
 
     expect(exitFullscreen).toHaveBeenCalledOnce();
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(ENTER_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("false");
+  });
+
+  it("updates the button state after an external Escape exit", () => {
+    let fullscreenElement: Element | null = document.documentElement;
+    Object.defineProperty(document, "fullscreenElement", {
+      configurable: true,
+      get: () => fullscreenElement,
+    });
+    setup();
+
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(EXIT_FULLSCREEN_LABEL);
+    fullscreenElement = null;
+    document.dispatchEvent(new Event("fullscreenchange"));
+
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(ENTER_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("false");
   });
 
-  it("reports a full-screen rejection without closing the dialog", async () => {
+  it("reports unsupported full-screen requests", async () => {
+    Object.defineProperty(document.documentElement, "requestFullscreen", {
+      configurable: true,
+      value: undefined,
+    });
+    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: undefined });
+    const { controller, onStatus } = setup();
+
+    controller.open();
+    control<HTMLButtonElement>("settings-fullscreen").click();
+    await Promise.resolve();
+
+    expect(onStatus).toHaveBeenCalledWith(FULLSCREEN_FAILURE_MESSAGE);
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(ENTER_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("false");
+  });
+
+  it("reports a full-screen request rejection without closing the dialog", async () => {
     const { controller, dialog, onStatus } = setup();
     Object.defineProperty(document.documentElement, "requestFullscreen", {
       configurable: true,
       value: vi.fn().mockRejectedValue(new Error("Denied")),
     });
     Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
 
     controller.open();
     control<HTMLButtonElement>("settings-fullscreen").click();
     await Promise.resolve();
     await Promise.resolve();
 
     expect(onStatus).toHaveBeenCalledWith(FULLSCREEN_FAILURE_MESSAGE);
     expect(dialog.hidden).toBe(false);
   });
+
+  it("reports a full-screen exit rejection and preserves active state", async () => {
+    Object.defineProperty(document, "exitFullscreen", {
+      configurable: true,
+      value: vi.fn().mockRejectedValue(new Error("Denied")),
+    });
+    Object.defineProperty(document, "fullscreenElement", {
+      configurable: true,
+      value: document.documentElement,
+    });
+    const { controller, onStatus } = setup();
+
+    controller.open();
+    control<HTMLButtonElement>("settings-fullscreen").click();
+    await Promise.resolve();
+    await Promise.resolve();
+
+    expect(onStatus).toHaveBeenCalledWith(FULLSCREEN_FAILURE_MESSAGE);
+    expect(control<HTMLButtonElement>("settings-fullscreen").textContent).toBe(EXIT_FULLSCREEN_LABEL);
+    expect(control<HTMLButtonElement>("settings-fullscreen").getAttribute("aria-pressed")).toBe("true");
+  });
 });
 
 describe("settings dialog visual defaults", () => {
   it("uses normal-size foreground and background colours with at least 4.5:1 contrast", () => {
     expect(hasMinimumContrast("#07101f", "#f7ffff", 4.5)).toBe(true);
   });
 });
 
 describe("settings dialog HTML shell", () => {
   it("provides Japanese labels for every settings control", () => {
diff --git a/src/ui/settingsDialog.ts b/src/ui/settingsDialog.ts
index 5726f34..82264fe 100644
--- a/src/ui/settingsDialog.ts
+++ b/src/ui/settingsDialog.ts
@@ -8,20 +8,22 @@ export interface SettingsDialogOptions {
   onStatus: (message: string) => void;
 }
 
 export interface SettingsDialogController {
   open(): void;
   close(): void;
   destroy(): void;
 }
 
 const FULLSCREEN_FAILURE_MESSAGE = "フルスクリーンに切り替えられませんでした";
+const ENTER_FULLSCREEN_LABEL = "全画面表示";
+const EXIT_FULLSCREEN_LABEL = "全画面表示を終了";
 
 interface DialogControls {
   textScale: HTMLInputElement;
   displayScale: HTMLInputElement;
   panelColor: HTMLInputElement;
   accentColor: HTMLInputElement;
   textColor: HTMLInputElement;
   fullscreen: HTMLButtonElement;
   reset: HTMLButtonElement;
   close: HTMLButtonElement;
@@ -151,64 +153,76 @@ export function createSettingsDialog(options: SettingsDialogOptions): SettingsDi
       last.focus();
     } else if (!event.shiftKey && document.activeElement === last) {
       event.preventDefault();
       first.focus();
     }
   };
   const handleFocusin = (event: FocusEvent) => {
     if (!isOpen || dialog.contains(event.target as Node | null)) return;
     controls.textScale.focus();
   };
-  const handleFullscreen = () => {
+  const syncFullscreenControl = () => {
+    const fullscreenActive = Boolean(document.fullscreenElement);
+    controls.fullscreen.textContent = fullscreenActive
+      ? EXIT_FULLSCREEN_LABEL
+      : ENTER_FULLSCREEN_LABEL;
+    controls.fullscreen.setAttribute("aria-pressed", String(fullscreenActive));
+  };
+  const handleFullscreenChange = () => syncFullscreenControl();
+  const handleFullscreen = async () => {
     const fullscreenDocument = document as Document & {
       exitFullscreen?: () => Promise<void>;
     };
     const root = document.documentElement as HTMLElement & {
       requestFullscreen?: () => Promise<void>;
     };
 
-    const action = document.fullscreenElement
-      ? fullscreenDocument.exitFullscreen?.()
-      : root.requestFullscreen?.();
+    try {
+      const action = document.fullscreenElement
+        ? fullscreenDocument.exitFullscreen?.()
+        : root.requestFullscreen?.();
 
-    if (!action) {
+      if (!action) throw new Error("Full-screen API unavailable");
+      await action;
+      syncFullscreenControl();
+    } catch {
       onStatus(FULLSCREEN_FAILURE_MESSAGE);
-      return;
     }
-
-    void Promise.resolve(action).catch(() => onStatus(FULLSCREEN_FAILURE_MESSAGE));
   };
 
   trigger.addEventListener("click", handleTriggerClick);
   for (const input of [controls.textScale, controls.displayScale, controls.panelColor, controls.accentColor, controls.textColor]) {
     input.addEventListener("input", handleInput);
   }
   controls.reset.addEventListener("click", handleReset);
   controls.close.addEventListener("click", handleCloseClick);
   controls.fullscreen.addEventListener("click", handleFullscreen);
   dialog.addEventListener("keydown", handleKeydown);
   dialog.addEventListener("cancel", handleCancel);
   dialog.addEventListener("close", handleNativeClose);
+  document.addEventListener("fullscreenchange", handleFullscreenChange);
 
   syncControls();
+  syncFullscreenControl();
 
   return {
     open,
     close,
     destroy() {
       if (destroyed) return;
       close();
       destroyed = true;
       trigger.removeEventListener("click", handleTriggerClick);
       for (const input of [controls.textScale, controls.displayScale, controls.panelColor, controls.accentColor, controls.textColor]) {
         input.removeEventListener("input", handleInput);
       }
       controls.reset.removeEventListener("click", handleReset);
       controls.close.removeEventListener("click", handleCloseClick);
       controls.fullscreen.removeEventListener("click", handleFullscreen);
       dialog.removeEventListener("keydown", handleKeydown);
       dialog.removeEventListener("cancel", handleCancel);
       dialog.removeEventListener("close", handleNativeClose);
+      document.removeEventListener("fullscreenchange", handleFullscreenChange);
       document.removeEventListener("focusin", handleFocusin);
     },
   };
 }
diff --git a/src/ui/theme.test.ts b/src/ui/theme.test.ts
index 4e392b0..f57294e 100644
--- a/src/ui/theme.test.ts
+++ b/src/ui/theme.test.ts
@@ -13,54 +13,80 @@ describe("applyTheme", () => {
       panelColor: "#075ed8",
       accentColor: "#c62f45",
       textColor: "#ffffff",
     });
 
     expect(root.style.getPropertyValue("--text-scale")).toBe("1.2");
     expect(root.style.getPropertyValue("--display-scale")).toBe("1.1");
     expect(root.style.getPropertyValue("--panel-color")).toBe("#075ed8");
     expect(root.style.getPropertyValue("--accent-color")).toBe("#c62f45");
     expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
+    expect(root.style.getPropertyValue("--panel-foreground")).toBe("#ffffff");
+    expect(root.style.getPropertyValue("--accent-foreground")).toBe("#ffffff");
   });
 
   it("keeps the approved default display colours at the large-text 3:1 threshold", () => {
     expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.panelColor)).toBeGreaterThanOrEqual(3);
     expect(contrastRatio(DEFAULT_SETTINGS.textColor, DEFAULT_SETTINGS.accentColor)).toBeGreaterThanOrEqual(3);
   });
 
   it("chooses white when it has the strongest minimum contrast across dark display backgrounds", () => {
     const root = document.createElement("main");
 
     applyTheme(root, {
       ...DEFAULT_SETTINGS,
       panelColor: "#000000",
       accentColor: "#111111",
       textColor: "#222222",
     });
 
-    expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
+    expect(root.style.getPropertyValue("--text-color")).toBe("#222222");
+    expect(root.style.getPropertyValue("--panel-foreground")).toBe("#ffffff");
+    expect(root.style.getPropertyValue("--accent-foreground")).toBe("#ffffff");
   });
 
   it("chooses black for light display backgrounds when the selected text fails 3:1", () => {
     const root = document.createElement("main");
 
     applyTheme(root, {
       ...DEFAULT_SETTINGS,
       panelColor: "#ffffff",
       accentColor: "#eeeeee",
       textColor: "#f7ffff",
     });
 
-    expect(root.style.getPropertyValue("--text-color")).toBe("#000000");
+    expect(root.style.getPropertyValue("--text-color")).toBe("#f7ffff");
+    expect(root.style.getPropertyValue("--panel-foreground")).toBe("#000000");
+    expect(root.style.getPropertyValue("--accent-foreground")).toBe("#000000");
     expect(contrastRatio("#000000", "#ffffff")).toBeGreaterThanOrEqual(3);
     expect(contrastRatio("#000000", "#eeeeee")).toBeGreaterThanOrEqual(3);
   });
+
+  it("derives readable foregrounds independently for opposite panel and accent surfaces", () => {
+    const root = document.createElement("main");
+
+    applyTheme(root, {
+      ...DEFAULT_SETTINGS,
+      panelColor: "#000000",
+      accentColor: "#ffffff",
+      textColor: "#ffffff",
+    });
+
+    const panelForeground = root.style.getPropertyValue("--panel-foreground");
+    const accentForeground = root.style.getPropertyValue("--accent-foreground");
+
+    expect(root.style.getPropertyValue("--text-color")).toBe("#ffffff");
+    expect(panelForeground).toBe("#ffffff");
+    expect(accentForeground).toBe("#000000");
+    expect(contrastRatio(panelForeground, "#000000")).toBeGreaterThanOrEqual(3);
+    expect(contrastRatio(accentForeground, "#ffffff")).toBeGreaterThanOrEqual(3);
+  });
 });
 
 describe("contrast helpers", () => {
   it("calculates WCAG relative luminance and contrast ratios", () => {
     expect(relativeLuminance("#000000")).toBe(0);
     expect(relativeLuminance("#ffffff")).toBe(1);
     expect(contrastRatio("#000000", "#ffffff")).toBe(21);
   });
 
   it("supports the 4.5:1 normal-text threshold needed by settings UI", () => {
diff --git a/src/ui/theme.ts b/src/ui/theme.ts
index fabf473..11ccd7e 100644
--- a/src/ui/theme.ts
+++ b/src/ui/theme.ts
@@ -23,36 +23,31 @@ export function contrastRatio(first: string, second: string): number {
   const lighter = Math.max(firstLuminance, secondLuminance);
   const darker = Math.min(firstLuminance, secondLuminance);
 
   return (lighter + 0.05) / (darker + 0.05);
 }
 
 export function hasMinimumContrast(first: string, second: string, minimum: number): boolean {
   return contrastRatio(first, second) >= minimum;
 }
 
-function displayTextColor(settings: ClockSettings): string {
-  const isReadableOnPanel = hasMinimumContrast(settings.textColor, settings.panelColor, LARGE_TEXT_MINIMUM_CONTRAST);
-  const isReadableOnAccent = hasMinimumContrast(settings.textColor, settings.accentColor, LARGE_TEXT_MINIMUM_CONTRAST);
-
-  if (isReadableOnPanel && isReadableOnAccent) return settings.textColor;
-
-  const minimumContrast = (textColor: string) => Math.min(
-    contrastRatio(textColor, settings.panelColor),
-    contrastRatio(textColor, settings.accentColor),
-  );
-  const blackContrast = minimumContrast("#000000");
-  const whiteContrast = minimumContrast("#ffffff");
-
-  return blackContrast > whiteContrast ? "#000000" : "#ffffff";
+function effectiveForeground(textColor: string, surfaceColor: string): string {
+  if (hasMinimumContrast(textColor, surfaceColor, LARGE_TEXT_MINIMUM_CONTRAST)) {
+    return textColor;
+  }
+
+  return contrastRatio("#000000", surfaceColor) > contrastRatio("#ffffff", surfaceColor)
+    ? "#000000"
+    : "#ffffff";
 }
 
 export function applyTheme(root: HTMLElement, settings: ClockSettings): void {
   const validated = validateSettings(settings);
-  const textColor = displayTextColor(validated);
 
   root.style.setProperty("--text-scale", String(validated.textScale));
   root.style.setProperty("--display-scale", String(validated.displayScale));
   root.style.setProperty("--panel-color", validated.panelColor);
   root.style.setProperty("--accent-color", validated.accentColor);
-  root.style.setProperty("--text-color", textColor);
+  root.style.setProperty("--text-color", validated.textColor);
+  root.style.setProperty("--panel-foreground", effectiveForeground(validated.textColor, validated.panelColor));
+  root.style.setProperty("--accent-foreground", effectiveForeground(validated.textColor, validated.accentColor));
 }
diff --git a/vite.config.test.ts b/vite.config.test.ts
index 0c6bdeb..9e85dd8 100644
--- a/vite.config.test.ts
+++ b/vite.config.test.ts
@@ -1,23 +1,39 @@
 // @vitest-environment node
 
 import { describe, expect, test } from "vitest";
+import { configDefaults } from "vitest/config";
 
-import { resolveBasePath } from "./vite.config";
+import viteConfig, { resolveBasePath } from "./vite.config";
 
 describe("resolveBasePath", () => {
   test("uses a relative base path when no deployment path is configured", () => {
     expect(resolveBasePath(undefined)).toBe("./");
   });
 
   test("preserves a normalized repository path", () => {
     expect(resolveBasePath("/jst-225-clock/")).toBe("/jst-225-clock/");
   });
 
   test("adds leading and trailing slashes to a repository name", () => {
     expect(resolveBasePath("jst-225-clock")).toBe("/jst-225-clock/");
   });
 
   test("collapses duplicate leading and trailing slashes", () => {
     expect(resolveBasePath("//jst-225-clock//")).toBe("/jst-225-clock/");
   });
+
+  test("normalizes a slash-only deployment path to the site root", () => {
+    expect(resolveBasePath("/")).toBe("/");
+  });
+
+  test("retains Vitest's default non-config exclusions", () => {
+    const exclusions = (viteConfig as {
+      test?: { exclude?: string[] };
+    }).test?.exclude;
+    const defaultNonConfigExclusions = configDefaults.exclude.filter(
+      (pattern) => !pattern.includes(".config.*"),
+    );
+
+    expect(exclusions).toEqual(expect.arrayContaining(defaultNonConfigExclusions));
+  });
 });
diff --git a/vite.config.ts b/vite.config.ts
index e92266f..ffe065f 100644
--- a/vite.config.ts
+++ b/vite.config.ts
@@ -1,15 +1,16 @@
-import { defineConfig } from "vite";
+import { configDefaults, defineConfig } from "vitest/config";
 
 export function resolveBasePath(envValue?: string): string {
   if (!envValue) return "./";
 
-  return `/${envValue.replace(/^\/+|\/+$/g, "")}/`;
+  const normalized = envValue.replace(/^\/+|\/+$/g, "");
+  return normalized ? `/${normalized}/` : "/";
 }
 
 export default defineConfig({
   base: resolveBasePath(process.env.VITE_BASE_PATH),
   test: {
     environment: "jsdom",
-    exclude: ["**/node_modules/**", "**/dist/**"],
+    exclude: configDefaults.exclude.filter((pattern) => !pattern.includes(".config.*")),
   },
 });
```
