# Task 1 Fix Round 1 Review Package
## Commits
```
a2a2303 fix: close clock app mount element
```
## Diff stat
```
 index.html        |  2 +-
 src/smoke.test.ts | 13 +++++++++++++
 2 files changed, 14 insertions(+), 1 deletion(-)
```
## Full diff
```diff
diff --git a/index.html b/index.html
index 12cdf56..cc03334 100644
--- a/index.html
+++ b/index.html
@@ -1,12 +1,12 @@
 <!doctype html>
 <html lang="ja">
   <head>
     <meta charset="UTF-8" />
     <meta name="viewport" content="width=device-width, initial-scale=1.0" />
     <title>JST 225 Clock</title>
   </head>
   <body>
-    <main id="app" aria-busy="true">譎りｨ医ｒ隱ｭ縺ｿ霎ｼ繧薙〒縺・∪縺・/main>
+    <main id="app" aria-busy="true">譎りｨ医ｒ隱ｭ縺ｿ霎ｼ繧薙〒縺・∪縺・</main>
     <script type="module" src="/src/main.ts"></script>
   </body>
 </html>
diff --git a/src/smoke.test.ts b/src/smoke.test.ts
index 1c52dbe..446a2c9 100644
--- a/src/smoke.test.ts
+++ b/src/smoke.test.ts
@@ -1,7 +1,20 @@
+import { readFileSync } from "node:fs";
+import { resolve } from "node:path";
 import { describe, expect, it } from "vitest";
 
 describe("project harness", () => {
   it("runs TypeScript tests", () => {
     expect(2 + 2).toBe(4);
   });
 });
+
+describe("HTML entry point", () => {
+  it("closes the application mount without rendering malformed tag text", () => {
+    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
+
+    expect(html).toMatch(
+      /<main id="app" aria-busy="true">[^<]*<\/main>/,
+    );
+    expect(html).not.toMatch(/(?<!<)\/main>/);
+  });
+});
```
