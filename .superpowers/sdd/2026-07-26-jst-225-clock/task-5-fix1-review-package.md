# Task 5 Fix Round 1 Review Package
## Commits
```
1aea83f fix: honor themed clock text and short viewports
```
## Diff stat
```
 src/styles.css     | 37 ++++++++++++++++++++++++++++++++++++-
 src/styles.test.ts | 29 +++++++++++++++++++++++++++++
 2 files changed, 65 insertions(+), 1 deletion(-)
```
## Full diff
```diff
diff --git a/src/styles.css b/src/styles.css
index 6dce84d..4b5161a 100644
--- a/src/styles.css
+++ b/src/styles.css
@@ -17,38 +17,41 @@ html, body { min-width: 0; margin: 0; }
 body { min-height: 100dvh; overflow-x: hidden; }
 
 button, output { font: inherit; }
 
 button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
 
 #app {
   display: grid;
   min-height: 100dvh;
   place-items: center;
+  color: var(--text-color);
   padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
 }
 
 .clock-board {
   inline-size: min(100%, 72rem);
   overflow: hidden;
+  color: var(--text-color);
   border: 1px solid rgb(247 255 255 / 24%);
   border-radius: clamp(1rem, 2vw, 1.75rem);
   box-shadow: 0 1.25rem 4rem rgb(0 0 0 / 40%), 0 0 3rem color-mix(in srgb, var(--panel-color) 48%, transparent);
 }
 
 .clock-header {
   display: flex;
   align-items: center;
   justify-content: space-between;
   gap: 1rem;
   min-width: 0;
   padding: clamp(1rem, 2.5vw, 1.8rem) clamp(1.1rem, 3.5vw, 2.75rem);
+  color: #f7ffff;
   background: #070b12;
 }
 
 .clock-title-group, .field-label, .clock-row dd { min-width: 0; }
 .clock-title-ja, .clock-title-en, .field-label, .clock-row dd { margin: 0; }
 
 .clock-title-ja {
   font-size: calc(clamp(1.25rem, 2.5vw, 2rem) * var(--text-scale));
   font-weight: 800;
   letter-spacing: 0.08em;
@@ -146,21 +149,21 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
 
 .clock-row dd {
   font-size: calc(clamp(1.15rem, 2.5vw, 2.05rem) * var(--display-scale));
   font-weight: 800;
   letter-spacing: 0.01em;
   line-height: 1.1;
   text-align: right;
 }
 
 .date-row {
-  color: #fff8f9;
+  color: var(--text-color);
   border-color: transparent;
   background: var(--accent-color);
   box-shadow: 0 0.65rem 1.4rem rgb(0 30 93 / 20%);
 }
 
 .sr-only {
   position: absolute;
   inline-size: 1px;
   block-size: 1px;
   padding: 0;
@@ -170,18 +173,50 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
   border: 0;
 }
 
 dialog { color: #07101f; }
 
 @media (max-width: 760px) {
   .clock-row { grid-template-columns: 1fr; gap: 0.45rem; }
   .clock-row dd { text-align: left; }
 }
 
+@media (min-width: 761px) and (max-height: 820px) {
+  #app { padding-block: 0.65rem; }
+
+  .clock-header {
+    padding: 0.7rem 1.5rem;
+  }
+
+  .clock-title-ja { font-size: calc(clamp(1.1rem, 2vw, 1.5rem) * var(--text-scale)); }
+  .clock-title-en { font-size: calc(clamp(0.65rem, 1vw, 0.8rem) * var(--text-scale)); }
+
+  .clock-panel { padding: 0.75rem 1.25rem; }
+
+  .primary-time {
+    gap: 0.3rem;
+    padding: 0.75rem 1.4rem;
+  }
+
+  .primary-value { font-size: calc(clamp(3.25rem, 10vh, 5.5rem) * var(--display-scale)); }
+
+  .clock-rows {
+    gap: 0.35rem;
+    margin-top: 0.55rem;
+  }
+
+  .clock-row {
+    gap: 0.75rem;
+    padding: 0.5rem 0.85rem;
+  }
+
+  .clock-row dd { font-size: calc(clamp(1rem, 3.2vh, 1.45rem) * var(--display-scale)); }
+}
+
 @media (prefers-reduced-motion: reduce) {
   *, *::before, *::after {
     scroll-behavior: auto !important;
     transition-duration: 0.01ms !important;
     animation-duration: 0.01ms !important;
     animation-iteration-count: 1 !important;
   }
 }
diff --git a/src/styles.test.ts b/src/styles.test.ts
new file mode 100644
index 0000000..b1af7da
--- /dev/null
+++ b/src/styles.test.ts
@@ -0,0 +1,29 @@
+import { readFileSync } from "node:fs";
+import { resolve } from "node:path";
+import { describe, expect, it } from "vitest";
+
+const styles = readFileSync(resolve(process.cwd(), "src/styles.css"), "utf8");
+
+function rule(selector: string): string {
+  const escapedSelector = selector.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
+  const match = styles.match(new RegExp(`${escapedSelector}\\s*\\{([^}]*)\\}`));
+
+  if (!match) throw new Error(`Missing CSS rule for ${selector}`);
+  return match[1];
+}
+
+describe("clock board CSS contracts", () => {
+  it("uses the app theme text colour for the board and date row while preserving blue time numerals", () => {
+    expect(rule("#app")).toMatch(/color:\s*var\(--text-color\)/);
+    expect(rule(".clock-board")).toMatch(/color:\s*var\(--text-color\)/);
+    expect(rule(".date-row")).toMatch(/color:\s*var\(--text-color\)/);
+    expect(rule(".primary-time")).toMatch(/color:\s*#075bdb/);
+  });
+
+  it("compacts wide short viewports so the full board remains visible", () => {
+    expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)/);
+    expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.clock-header\s*\{[\s\S]*?padding:/);
+    expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.clock-row\s*\{[\s\S]*?padding:/);
+    expect(styles).toMatch(/@media \(min-width: 761px\) and \(max-height: 820px\)[\s\S]*?\.primary-value\s*\{[\s\S]*?font-size:/);
+  });
+});
```
