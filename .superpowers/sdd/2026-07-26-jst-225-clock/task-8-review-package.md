# Task 8 Review Package
## Commits
```
b1c1bdc ci: deploy JST 225 clock to Pages
```
## Diff stat
```
 .github/workflows/deploy-pages.yml | 59 ++++++++++++++++++++++++++++++++++++++
 README.md                          | 39 +++++++++++++++++++++++++
 package-lock.json                  |  3 ++
 package.json                       |  3 ++
 vite.config.test.ts                | 23 +++++++++++++++
 vite.config.ts                     |  9 +++++-
 6 files changed, 135 insertions(+), 1 deletion(-)
```
## Full diff
```diff
diff --git a/.github/workflows/deploy-pages.yml b/.github/workflows/deploy-pages.yml
new file mode 100644
index 0000000..c0ee96b
--- /dev/null
+++ b/.github/workflows/deploy-pages.yml
@@ -0,0 +1,59 @@
+name: Deploy GitHub Pages
+
+on:
+  push:
+    branches: [main]
+  workflow_dispatch:
+
+permissions:
+  contents: read
+  pages: write
+  id-token: write
+
+concurrency:
+  group: pages
+  cancel-in-progress: true
+
+jobs:
+  build:
+    runs-on: ubuntu-latest
+    steps:
+      - name: Checkout
+        uses: actions/checkout@v4
+
+      - name: Set up Node.js
+        uses: actions/setup-node@v4
+        with:
+          node-version: 24
+          cache: npm
+
+      - name: Install dependencies
+        run: npm ci
+
+      - name: Test
+        run: npm test
+
+      - name: Type check
+        run: npm run typecheck
+
+      - name: Build
+        run: VITE_BASE_PATH=/${{ github.event.repository.name }}/ npm run build
+
+      - name: Configure GitHub Pages
+        uses: actions/configure-pages@v5
+
+      - name: Upload GitHub Pages artifact
+        uses: actions/upload-pages-artifact@v3
+        with:
+          path: ./dist
+
+  deploy:
+    needs: build
+    runs-on: ubuntu-latest
+    environment:
+      name: github-pages
+      url: ${{ steps.deployment.outputs.page_url }}
+    steps:
+      - name: Deploy GitHub Pages
+        id: deployment
+        uses: actions/deploy-pages@v4
diff --git a/README.md b/README.md
new file mode 100644
index 0000000..e3c1624
--- /dev/null
+++ b/README.md
@@ -0,0 +1,39 @@
+# JST 225 Clock
+
+JST 225 Clock は、日本標準時を中心に現在の時刻を見やすく表示するシンプルな時計アプリです。表示する時計の項目は、次の5項目です。
+
+- 現在時刻
+- 日付
+- 曜日
+- 秒
+- タイムゾーン
+
+## 開発
+
+Node.js 24 を使用します。依存関係のインストール、開発サーバー、検証、ビルドは次のコマンドで実行できます。
+
+```bash
+npm install
+npm run dev
+npm test
+npm run typecheck
+npm run build
+```
+
+## 設定
+
+設定画面では、文字サイズ、表示サイズ、パネル色、アクセント色、文字色を調整できます。変更した内容はブラウザのローカルストレージに保存され、次回の表示時にも復元されます。設定画面の「初期設定に戻す」で、すべての項目を既定値に戻せます。
+
+タイムゾーンが `Asia/Tokyo` のときは、見出しに「日本標準時 / Japan Standard Time 225」を表示します。日本以外のタイムゾーンでは、自動的に「現地時間 / Local Time 225」へ切り替わります。
+
+全画面表示はブラウザの Fullscreen API を利用します。この機能はユーザー操作から実行する必要があり、ブラウザの設定、埋め込み表示、対応状況によっては利用できない場合があります。
+
+## GitHub Pages への公開
+
+GitHub でリポジトリの **Settings → Pages** を開き、公開元に **GitHub Actions** を選択してください。`main` への push または手動実行で、テスト・型検査・ビルド後に Pages へ公開されます。
+
+GitHub Pages のプロジェクトサイトは `/<リポジトリ名>/` 配下で配信されます。ワークフローはリポジトリ名から `VITE_BASE_PATH=/<リポジトリ名>/` を設定してビルドするため、配備先でもアセットのパスが正しく解決されます。ローカルで同じパスを確認する場合は、次のように実行します。
+
+```bash
+VITE_BASE_PATH=/jst-225-clock/ npm run build
+```
diff --git a/package-lock.json b/package-lock.json
index fa6d753..7e646c8 100644
--- a/package-lock.json
+++ b/package-lock.json
@@ -1,17 +1,20 @@
 {
   "name": "jst-225-clock",
   "lockfileVersion": 3,
   "requires": true,
   "packages": {
     "": {
       "name": "jst-225-clock",
+      "engines": {
+        "node": "24.x"
+      },
       "devDependencies": {
         "jsdom": "^26.1.0",
         "typescript": "^5.8.3",
         "vite": "^7.0.0",
         "vitest": "^3.2.4"
       }
     },
     "node_modules/@asamuzakjp/css-color": {
       "version": "3.2.0",
       "resolved": "https://registry.npmjs.org/@asamuzakjp/css-color/-/css-color-3.2.0.tgz",
diff --git a/package.json b/package.json
index 8a336ae..4d71b75 100644
--- a/package.json
+++ b/package.json
@@ -1,14 +1,17 @@
 {
   "name": "jst-225-clock",
   "private": true,
   "type": "module",
+  "engines": {
+    "node": "24.x"
+  },
   "scripts": {
     "dev": "vite",
     "test": "vitest run",
     "test:watch": "vitest",
     "typecheck": "tsc --noEmit",
     "build": "npm run typecheck && vite build"
   },
   "devDependencies": {
     "jsdom": "^26.1.0",
     "typescript": "^5.8.3",
diff --git a/vite.config.test.ts b/vite.config.test.ts
new file mode 100644
index 0000000..0c6bdeb
--- /dev/null
+++ b/vite.config.test.ts
@@ -0,0 +1,23 @@
+// @vitest-environment node
+
+import { describe, expect, test } from "vitest";
+
+import { resolveBasePath } from "./vite.config";
+
+describe("resolveBasePath", () => {
+  test("uses a relative base path when no deployment path is configured", () => {
+    expect(resolveBasePath(undefined)).toBe("./");
+  });
+
+  test("preserves a normalized repository path", () => {
+    expect(resolveBasePath("/jst-225-clock/")).toBe("/jst-225-clock/");
+  });
+
+  test("adds leading and trailing slashes to a repository name", () => {
+    expect(resolveBasePath("jst-225-clock")).toBe("/jst-225-clock/");
+  });
+
+  test("collapses duplicate leading and trailing slashes", () => {
+    expect(resolveBasePath("//jst-225-clock//")).toBe("/jst-225-clock/");
+  });
+});
diff --git a/vite.config.ts b/vite.config.ts
index e7f1f9b..e92266f 100644
--- a/vite.config.ts
+++ b/vite.config.ts
@@ -1,8 +1,15 @@
 import { defineConfig } from "vite";
 
+export function resolveBasePath(envValue?: string): string {
+  if (!envValue) return "./";
+
+  return `/${envValue.replace(/^\/+|\/+$/g, "")}/`;
+}
+
 export default defineConfig({
-  base: process.env.VITE_BASE_PATH ?? "./",
+  base: resolveBasePath(process.env.VITE_BASE_PATH),
   test: {
     environment: "jsdom",
+    exclude: ["**/node_modules/**", "**/dist/**"],
   },
 });
```
