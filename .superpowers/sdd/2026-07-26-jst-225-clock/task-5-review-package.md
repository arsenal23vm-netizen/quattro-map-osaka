# Task 5 Review Package
## Commits
```
614fb0a feat: build responsive market-board clock UI
```
## Diff stat
```
 index.html               |  44 ++++++++++-
 src/main.ts              |  15 +++-
 src/smoke.test.ts        |   9 ++-
 src/styles.css           | 187 +++++++++++++++++++++++++++++++++++++++++++++++
 src/ui/clockView.test.ts |  86 ++++++++++++++++++++++
 src/ui/clockView.ts      |  54 ++++++++++++++
 6 files changed, 387 insertions(+), 8 deletions(-)
```
## Full diff
```diff
diff --git a/index.html b/index.html
index cc03334..6400076 100644
--- a/index.html
+++ b/index.html
@@ -1,12 +1,54 @@
 <!doctype html>
 <html lang="ja">
   <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
     <title>JST 225 Clock</title>
   </head>
   <body>
-    <main id="app" aria-busy="true">譎りｨ医ｒ隱ｭ縺ｿ霎ｼ繧薙〒縺・∪縺・</main>
+    <main id="app">
+      <section class="clock-board" aria-labelledby="clock-title-ja">
+        <header class="clock-header">
+          <div class="clock-title-group">
+            <p class="clock-title-ja" data-clock-field="title-ja" id="clock-title-ja">日本標準時</p>
+            <h1 class="clock-title-en" data-clock-field="title-en">Japan Standard Time 225</h1>
+          </div>
+          <button id="settings-trigger" type="button" aria-label="表示設定を開く">設定</button>
+        </header>
+
+        <div class="clock-panel">
+          <section class="primary-time" aria-labelledby="time-label">
+            <p class="field-label" id="time-label"><span lang="ja">現在時刻</span><span lang="en">Current Time</span></p>
+            <output class="primary-value" data-clock-field="time">--:--</output>
+          </section>
+
+          <dl class="clock-rows">
+            <div class="clock-row date-row">
+              <dt class="field-label"><span lang="ja">日付</span><span lang="en">Date</span></dt>
+              <dd><output data-clock-field="date">----</output></dd>
+            </div>
+            <div class="clock-row">
+              <dt class="field-label"><span lang="ja">曜日</span><span lang="en">Day</span></dt>
+              <dd><output data-clock-field="weekday">----</output></dd>
+            </div>
+            <div class="clock-row">
+              <dt class="field-label"><span lang="ja">秒</span><span lang="en">Seconds</span></dt>
+              <dd><output data-clock-field="seconds">--</output></dd>
+            </div>
+            <div class="clock-row">
+              <dt class="field-label"><span lang="ja">時間帯</span><span lang="en">Time Zone</span></dt>
+              <dd><output data-clock-field="zone">Asia/Tokyo（JST）</output></dd>
+            </div>
+          </dl>
+        </div>
+      </section>
+
+      <p class="sr-only" role="status" aria-live="polite"></p>
+
+      <dialog id="settings-dialog" aria-labelledby="settings-dialog-title">
+        <h2 id="settings-dialog-title">表示設定</h2>
+      </dialog>
+    </main>
     <script type="module" src="/src/main.ts"></script>
   </body>
 </html>
diff --git a/src/main.ts b/src/main.ts
index d043ed5..059c829 100644
--- a/src/main.ts
+++ b/src/main.ts
@@ -1,5 +1,14 @@
+import "./styles.css";
+
+import { formatClock } from "./clock/clock";
+import { resolveTimeZone } from "./time-zone/timeZone";
+import { createClockView } from "./ui/clockView";
+
 const app = document.querySelector<HTMLElement>("#app");
 
-if (app) {
-  app.textContent = "JST 225 Clock";
-}
+if (!app) throw new Error("Clock application root is missing");
+
+const now = new Date();
+const view = createClockView(app);
+
+view.render(formatClock(now), resolveTimeZone(now));
diff --git a/src/smoke.test.ts b/src/smoke.test.ts
index 446a2c9..09a8447 100644
--- a/src/smoke.test.ts
+++ b/src/smoke.test.ts
@@ -2,19 +2,20 @@ import { readFileSync } from "node:fs";
 import { resolve } from "node:path";
 import { describe, expect, it } from "vitest";
 
 describe("project harness", () => {
   it("runs TypeScript tests", () => {
     expect(2 + 2).toBe(4);
   });
 });
 
 describe("HTML entry point", () => {
-  it("closes the application mount without rendering malformed tag text", () => {
+  it("provides the semantic clock mount without malformed tag text", () => {
     const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
 
-    expect(html).toMatch(
-      /<main id="app" aria-busy="true">[^<]*<\/main>/,
-    );
+    expect(html).toContain('<main id="app">');
+    expect(html).toContain('data-clock-field="time"');
+    expect(html).toContain('id="settings-trigger"');
+    expect(html).toContain('<dialog id="settings-dialog"');
     expect(html).not.toMatch(/(?<!<)\/main>/);
   });
 });
diff --git a/src/styles.css b/src/styles.css
new file mode 100644
index 0000000..6dce84d
--- /dev/null
+++ b/src/styles.css
@@ -0,0 +1,187 @@
+:root {
+  color: var(--text-color, #f7ffff);
+  background: #07101f;
+  font-family: Inter, "Noto Sans JP", "Hiragino Kaku Gothic ProN", "Yu Gothic", system-ui, sans-serif;
+  font-synthesis: none;
+  --text-scale: 1;
+  --display-scale: 1;
+  --panel-color: #0669f5;
+  --accent-color: #ed354e;
+  --text-color: #f7ffff;
+}
+
+* { box-sizing: border-box; }
+
+html, body { min-width: 0; margin: 0; }
+
+body { min-height: 100dvh; overflow-x: hidden; }
+
+button, output { font: inherit; }
+
+button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
+
+#app {
+  display: grid;
+  min-height: 100dvh;
+  place-items: center;
+  padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
+}
+
+.clock-board {
+  inline-size: min(100%, 72rem);
+  overflow: hidden;
+  border: 1px solid rgb(247 255 255 / 24%);
+  border-radius: clamp(1rem, 2vw, 1.75rem);
+  box-shadow: 0 1.25rem 4rem rgb(0 0 0 / 40%), 0 0 3rem color-mix(in srgb, var(--panel-color) 48%, transparent);
+}
+
+.clock-header {
+  display: flex;
+  align-items: center;
+  justify-content: space-between;
+  gap: 1rem;
+  min-width: 0;
+  padding: clamp(1rem, 2.5vw, 1.8rem) clamp(1.1rem, 3.5vw, 2.75rem);
+  background: #070b12;
+}
+
+.clock-title-group, .field-label, .clock-row dd { min-width: 0; }
+.clock-title-ja, .clock-title-en, .field-label, .clock-row dd { margin: 0; }
+
+.clock-title-ja {
+  font-size: calc(clamp(1.25rem, 2.5vw, 2rem) * var(--text-scale));
+  font-weight: 800;
+  letter-spacing: 0.08em;
+}
+
+.clock-title-en {
+  margin-top: 0.2rem;
+  color: rgb(247 255 255 / 72%);
+  font-size: calc(clamp(0.72rem, 1.3vw, 0.95rem) * var(--text-scale));
+  font-weight: 650;
+  letter-spacing: 0.08em;
+  text-transform: uppercase;
+}
+
+#settings-trigger {
+  flex: 0 0 auto;
+  border: 1px solid rgb(247 255 255 / 50%);
+  border-radius: 999px;
+  padding: 0.55rem 0.9rem;
+  color: #f7ffff;
+  background: transparent;
+  font-size: calc(0.9rem * var(--text-scale));
+  font-weight: 700;
+  cursor: pointer;
+}
+
+#settings-trigger:hover { background: rgb(247 255 255 / 14%); }
+
+.clock-panel {
+  padding: clamp(1rem, 3vw, 2.5rem);
+  background: linear-gradient(135deg, color-mix(in srgb, var(--panel-color) 92%, #003fa5), var(--panel-color));
+}
+
+.primary-time {
+  display: grid;
+  gap: clamp(0.55rem, 1.5vw, 1rem);
+  padding: clamp(1rem, 3.5vw, 2.6rem);
+  border-radius: clamp(0.75rem, 1.8vw, 1.25rem);
+  color: #075bdb;
+  background: #f7ffff;
+  box-shadow: inset 0 0 0 1px rgb(7 91 219 / 12%), 0 0.9rem 2.2rem rgb(0 34 96 / 26%);
+}
+
+.field-label {
+  display: flex;
+  flex-wrap: wrap;
+  gap: 0.45rem;
+  align-items: baseline;
+  color: inherit;
+  line-height: 1.2;
+}
+
+.field-label span[lang="ja"] {
+  font-size: calc(clamp(1.05rem, 2.1vw, 1.65rem) * var(--text-scale));
+  font-weight: 800;
+}
+
+.field-label span[lang="en"] {
+  font-size: calc(clamp(0.65rem, 1.15vw, 0.82rem) * var(--text-scale));
+  font-weight: 700;
+  letter-spacing: 0.05em;
+  text-transform: uppercase;
+}
+
+.primary-value, .clock-row output {
+  display: block;
+  overflow-wrap: anywhere;
+  font-variant-numeric: tabular-nums;
+}
+
+.primary-value {
+  font-size: calc(clamp(4rem, 13vw, 9rem) * var(--display-scale));
+  font-weight: 850;
+  letter-spacing: -0.075em;
+  line-height: 0.9;
+  text-align: right;
+}
+
+.clock-rows {
+  display: grid;
+  gap: 0.55rem;
+  margin: clamp(0.9rem, 2.5vw, 1.5rem) 0 0;
+}
+
+.clock-row {
+  display: grid;
+  grid-template-columns: minmax(11rem, 0.85fr) minmax(0, 1.15fr);
+  align-items: center;
+  gap: 1rem;
+  padding: clamp(0.85rem, 2vw, 1.15rem) clamp(0.95rem, 2.2vw, 1.4rem);
+  border: 1px solid rgb(247 255 255 / 23%);
+  border-radius: 0.72rem;
+  background: rgb(0 25 86 / 15%);
+}
+
+.clock-row dd {
+  font-size: calc(clamp(1.15rem, 2.5vw, 2.05rem) * var(--display-scale));
+  font-weight: 800;
+  letter-spacing: 0.01em;
+  line-height: 1.1;
+  text-align: right;
+}
+
+.date-row {
+  color: #fff8f9;
+  border-color: transparent;
+  background: var(--accent-color);
+  box-shadow: 0 0.65rem 1.4rem rgb(0 30 93 / 20%);
+}
+
+.sr-only {
+  position: absolute;
+  inline-size: 1px;
+  block-size: 1px;
+  padding: 0;
+  overflow: hidden;
+  clip: rect(0, 0, 0, 0);
+  white-space: nowrap;
+  border: 0;
+}
+
+dialog { color: #07101f; }
+
+@media (max-width: 760px) {
+  .clock-row { grid-template-columns: 1fr; gap: 0.45rem; }
+  .clock-row dd { text-align: left; }
+}
+
+@media (prefers-reduced-motion: reduce) {
+  *, *::before, *::after {
+    scroll-behavior: auto !important;
+    transition-duration: 0.01ms !important;
+    animation-duration: 0.01ms !important;
+    animation-iteration-count: 1 !important;
+  }
+}
diff --git a/src/ui/clockView.test.ts b/src/ui/clockView.test.ts
new file mode 100644
index 0000000..d9d815e
--- /dev/null
+++ b/src/ui/clockView.test.ts
@@ -0,0 +1,86 @@
+import { describe, expect, it } from "vitest";
+
+import type { ClockSnapshot } from "../clock/clock";
+import type { TimeZoneInfo } from "../time-zone/timeZone";
+import { createClockView } from "./clockView";
+
+const snapshot: ClockSnapshot = {
+  time: "14:35",
+  date: "2026.07.26",
+  weekday: "日曜日 / Sunday",
+  seconds: "42",
+};
+
+const zone: TimeZoneInfo = {
+  id: "Asia/Tokyo",
+  abbreviation: "JST",
+  titleJa: "日本標準時",
+  titleEn: "Japan Standard Time 225",
+};
+
+function createFixture(): HTMLElement {
+  const root = document.createElement("main");
+  root.innerHTML = `
+    <header>
+      <span data-clock-field="title-ja"></span>
+      <span data-clock-field="title-en"></span>
+      <button id="settings-trigger" type="button" aria-label="表示設定を開く">設定</button>
+    </header>
+    <section>
+      <output data-clock-field="time"></output>
+      <output data-clock-field="date"></output>
+      <output data-clock-field="weekday"></output>
+      <output data-clock-field="seconds"></output>
+      <output data-clock-field="zone"></output>
+    </section>
+    <p role="status"></p>
+    <dialog id="settings-dialog"></dialog>
+  `;
+  return root;
+}
+
+function field(root: HTMLElement, name: string): HTMLElement {
+  const element = root.querySelector<HTMLElement>(`[data-clock-field="${name}"]`);
+  if (!element) throw new Error(`Missing test fixture field: ${name}`);
+  return element;
+}
+
+describe("createClockView", () => {
+  it("renders each title and clock value in its designated field", () => {
+    const root = createFixture();
+    const view = createClockView(root);
+
+    view.render(snapshot, zone);
+    view.setStatus("時刻を更新しました");
+
+    expect(field(root, "title-ja").textContent).toBe("日本標準時");
+    expect(field(root, "title-en").textContent).toBe("Japan Standard Time 225");
+    expect(field(root, "time").textContent).toBe("14:35");
+    expect(field(root, "date").textContent).toBe("2026.07.26");
+    expect(field(root, "weekday").textContent).toBe("日曜日 / Sunday");
+    expect(field(root, "seconds").textContent).toBe("42");
+    expect(field(root, "zone").textContent).toBe("Asia/Tokyo（JST）");
+    expect(root.querySelector('[role="status"]')?.textContent).toBe("時刻を更新しました");
+  });
+
+  it("updates the existing display fields without creating duplicate rows", () => {
+    const root = createFixture();
+    const view = createClockView(root);
+    const timeField = field(root, "time");
+
+    view.render(snapshot, zone);
+    view.render({ ...snapshot, time: "14:36", seconds: "43" }, { ...zone, abbreviation: "JST" });
+
+    expect(field(root, "time")).toBe(timeField);
+    expect(field(root, "time").textContent).toBe("14:36");
+    expect(field(root, "seconds").textContent).toBe("43");
+    expect(root.querySelectorAll("[data-clock-field]")).toHaveLength(7);
+  });
+
+  it("explains which required hook is missing", () => {
+    const root = createFixture();
+    field(root, "seconds").remove();
+
+    expect(() => createClockView(root)).toThrow('Missing required clock view hook: [data-clock-field="seconds"]');
+  });
+});
diff --git a/src/ui/clockView.ts b/src/ui/clockView.ts
new file mode 100644
index 0000000..77ba80e
--- /dev/null
+++ b/src/ui/clockView.ts
@@ -0,0 +1,54 @@
+import type { ClockSnapshot } from "../clock/clock";
+import type { TimeZoneInfo } from "../time-zone/timeZone";
+
+export interface ClockView {
+  render(snapshot: ClockSnapshot, zone: TimeZoneInfo): void;
+  setStatus(message: string): void;
+}
+
+type ClockField = "title-ja" | "title-en" | "time" | "date" | "weekday" | "seconds" | "zone";
+
+function requiredField(root: HTMLElement, name: ClockField): HTMLElement {
+  const selector = `[data-clock-field="${name}"]`;
+  const element = root.querySelector<HTMLElement>(selector);
+
+  if (!element) throw new Error(`Missing required clock view hook: ${selector}`);
+
+  return element;
+}
+
+function requiredStatus(root: HTMLElement): HTMLElement {
+  const element = root.querySelector<HTMLElement>('[role="status"]');
+
+  if (!element) throw new Error('Missing required clock view hook: [role="status"]');
+
+  return element;
+}
+
+export function createClockView(root: HTMLElement): ClockView {
+  const fields = {
+    titleJa: requiredField(root, "title-ja"),
+    titleEn: requiredField(root, "title-en"),
+    time: requiredField(root, "time"),
+    date: requiredField(root, "date"),
+    weekday: requiredField(root, "weekday"),
+    seconds: requiredField(root, "seconds"),
+    zone: requiredField(root, "zone"),
+  };
+  const status = requiredStatus(root);
+
+  return {
+    render(snapshot, zone) {
+      fields.titleJa.textContent = zone.titleJa;
+      fields.titleEn.textContent = zone.titleEn;
+      fields.time.textContent = snapshot.time;
+      fields.date.textContent = snapshot.date;
+      fields.weekday.textContent = snapshot.weekday;
+      fields.seconds.textContent = snapshot.seconds;
+      fields.zone.textContent = `${zone.id}（${zone.abbreviation}）`;
+    },
+    setStatus(message) {
+      status.textContent = message;
+    },
+  };
+}
```
