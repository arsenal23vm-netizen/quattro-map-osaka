# Final Review Package
## Commits
```
b1c1bdc ci: deploy JST 225 clock to Pages
26f9b00 fix: guard resumed clock lifecycle
bbe6486 feat: compose clock application lifecycle
53a3084 fix: contain fallback dialog focus
a5f566a feat: add accessible clock settings
1aea83f fix: honor themed clock text and short viewports
614fb0a feat: build responsive market-board clock UI
90574cb fix: choose accessible display text fallback
880ba4e feat: add persistent visual settings
9b6847d fix: normalize Tokyo abbreviation to JST
a2586b3 feat: add local time-zone presentation
ef655bb fix: restore Japanese weekday labels
c0a3edf feat: add drift-resistant clock model
a2a2303 fix: close clock app mount element
156e2fd chore: scaffold JST 225 clock app
```
## Diff stat
```
 .github/workflows/deploy-pages.yml |   59 +
 .gitignore                         |   10 +
 README.md                          |   39 +
 index.html                         |   84 ++
 package-lock.json                  | 2147 ++++++++++++++++++++++++++++++++++++
 package.json                       |   21 +
 src/clock/clock.test.ts            |   27 +
 src/clock/clock.ts                 |   22 +
 src/clock/scheduler.test.ts        |   60 +
 src/clock/scheduler.ts             |   22 +
 src/main.test.ts                   |  315 ++++++
 src/main.ts                        |  133 +++
 src/settings/settings.test.ts      |   62 ++
 src/settings/settings.ts           |   41 +
 src/settings/storage.test.ts       |   62 ++
 src/settings/storage.ts            |   20 +
 src/smoke.test.ts                  |   21 +
 src/styles.css                     |  313 ++++++
 src/styles.test.ts                 |   29 +
 src/time-zone/timeZone.test.ts     |   49 +
 src/time-zone/timeZone.ts          |   56 +
 src/ui/clockView.test.ts           |   86 ++
 src/ui/clockView.ts                |   54 +
 src/ui/settingsDialog.test.ts      |  225 ++++
 src/ui/settingsDialog.ts           |  214 ++++
 src/ui/theme.test.ts               |   70 ++
 src/ui/theme.ts                    |   58 +
 tsconfig.json                      |   17 +
 vite.config.test.ts                |   23 +
 vite.config.ts                     |   15 +
 30 files changed, 4354 insertions(+)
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
diff --git a/.gitignore b/.gitignore
new file mode 100644
index 0000000..f14cc8f
--- /dev/null
+++ b/.gitignore
@@ -0,0 +1,10 @@
+node_modules/
+dist/
+.env
+.env.*
+!.env.example
+.DS_Store
+*.log
+.vscode/
+!.vscode/extensions.json
+!.vscode/settings.json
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
diff --git a/index.html b/index.html
new file mode 100644
index 0000000..61e6bb5
--- /dev/null
+++ b/index.html
@@ -0,0 +1,84 @@
+<!doctype html>
+<html lang="ja">
+  <head>
+    <meta charset="UTF-8" />
+    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
+    <title>JST 225 Clock</title>
+  </head>
+  <body>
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
+      <dialog id="settings-dialog" class="settings-dialog" aria-labelledby="settings-dialog-title" hidden>
+        <h2 id="settings-dialog-title">表示設定</h2>
+        <p class="settings-dialog__description">変更はすぐに時計へ反映されます。</p>
+
+        <div class="settings-dialog__fields">
+          <div class="settings-field">
+            <label for="settings-text-scale">文字サイズ</label>
+            <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" value="1" />
+          </div>
+          <div class="settings-field">
+            <label for="settings-display-scale">表示サイズ</label>
+            <input id="settings-display-scale" type="range" min="0.8" max="1.4" step="0.05" value="1" />
+          </div>
+          <div class="settings-field">
+            <label for="settings-panel-color">青いパネルの色</label>
+            <input id="settings-panel-color" type="color" value="#0669f5" />
+          </div>
+          <div class="settings-field">
+            <label for="settings-accent-color">赤いアクセントの色</label>
+            <input id="settings-accent-color" type="color" value="#ed354e" />
+          </div>
+          <div class="settings-field">
+            <label for="settings-text-color">文字色</label>
+            <input id="settings-text-color" type="color" value="#f7ffff" />
+          </div>
+        </div>
+
+        <div class="settings-dialog__actions">
+          <button id="settings-fullscreen" type="button">全画面表示</button>
+          <button id="settings-reset" type="button">初期設定に戻す</button>
+          <button id="settings-close" type="button">閉じる</button>
+        </div>
+      </dialog>
+    </main>
+    <script type="module" src="/src/main.ts"></script>
+  </body>
+</html>
diff --git a/package-lock.json b/package-lock.json
new file mode 100644
index 0000000..7e646c8
--- /dev/null
+++ b/package-lock.json
@@ -0,0 +1,2147 @@
+{
+  "name": "jst-225-clock",
+  "lockfileVersion": 3,
+  "requires": true,
+  "packages": {
+    "": {
+      "name": "jst-225-clock",
+      "engines": {
+        "node": "24.x"
+      },
+      "devDependencies": {
+        "jsdom": "^26.1.0",
+        "typescript": "^5.8.3",
+        "vite": "^7.0.0",
+        "vitest": "^3.2.4"
+      }
+    },
+    "node_modules/@asamuzakjp/css-color": {
+      "version": "3.2.0",
+      "resolved": "https://registry.npmjs.org/@asamuzakjp/css-color/-/css-color-3.2.0.tgz",
+      "integrity": "sha512-K1A6z8tS3XsmCMM86xoWdn7Fkdn9m6RSVtocUrJYIwZnFVkng/PvkEoWtOWmP+Scc6saYWHWZYbndEEXxl24jw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@csstools/css-calc": "^2.1.3",
+        "@csstools/css-color-parser": "^3.0.9",
+        "@csstools/css-parser-algorithms": "^3.0.4",
+        "@csstools/css-tokenizer": "^3.0.3",
+        "lru-cache": "^10.4.3"
+      }
+    },
+    "node_modules/@csstools/color-helpers": {
+      "version": "5.1.0",
+      "resolved": "https://registry.npmjs.org/@csstools/color-helpers/-/color-helpers-5.1.0.tgz",
+      "integrity": "sha512-S11EXWJyy0Mz5SYvRmY8nJYTFFd1LCNV+7cXyAgQtOOuzb4EsgfqDufL+9esx72/eLhsRdGZwaldu/h+E4t4BA==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/csstools"
+        },
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/csstools"
+        }
+      ],
+      "license": "MIT-0",
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@csstools/css-calc": {
+      "version": "2.1.4",
+      "resolved": "https://registry.npmjs.org/@csstools/css-calc/-/css-calc-2.1.4.tgz",
+      "integrity": "sha512-3N8oaj+0juUw/1H3YwmDDJXCgTB1gKU6Hc/bB502u9zR0q2vd786XJH9QfrKIEgFlZmhZiq6epXl4rHqhzsIgQ==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/csstools"
+        },
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/csstools"
+        }
+      ],
+      "license": "MIT",
+      "engines": {
+        "node": ">=18"
+      },
+      "peerDependencies": {
+        "@csstools/css-parser-algorithms": "^3.0.5",
+        "@csstools/css-tokenizer": "^3.0.4"
+      }
+    },
+    "node_modules/@csstools/css-color-parser": {
+      "version": "3.1.0",
+      "resolved": "https://registry.npmjs.org/@csstools/css-color-parser/-/css-color-parser-3.1.0.tgz",
+      "integrity": "sha512-nbtKwh3a6xNVIp/VRuXV64yTKnb1IjTAEEh3irzS+HkKjAOYLTGNb9pmVNntZ8iVBHcWDA2Dof0QtPgFI1BaTA==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/csstools"
+        },
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/csstools"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "@csstools/color-helpers": "^5.1.0",
+        "@csstools/css-calc": "^2.1.4"
+      },
+      "engines": {
+        "node": ">=18"
+      },
+      "peerDependencies": {
+        "@csstools/css-parser-algorithms": "^3.0.5",
+        "@csstools/css-tokenizer": "^3.0.4"
+      }
+    },
+    "node_modules/@csstools/css-parser-algorithms": {
+      "version": "3.0.5",
+      "resolved": "https://registry.npmjs.org/@csstools/css-parser-algorithms/-/css-parser-algorithms-3.0.5.tgz",
+      "integrity": "sha512-DaDeUkXZKjdGhgYaHNJTV9pV7Y9B3b644jCLs9Upc3VeNGg6LWARAT6O+Q+/COo+2gg/bM5rhpMAtf70WqfBdQ==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/csstools"
+        },
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/csstools"
+        }
+      ],
+      "license": "MIT",
+      "engines": {
+        "node": ">=18"
+      },
+      "peerDependencies": {
+        "@csstools/css-tokenizer": "^3.0.4"
+      }
+    },
+    "node_modules/@csstools/css-tokenizer": {
+      "version": "3.0.4",
+      "resolved": "https://registry.npmjs.org/@csstools/css-tokenizer/-/css-tokenizer-3.0.4.tgz",
+      "integrity": "sha512-Vd/9EVDiu6PPJt9yAh6roZP6El1xHrdvIVGjyBsHR0RYwNHgL7FJPyIIW4fANJNG6FtyZfvlRPpFI4ZM/lubvw==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/csstools"
+        },
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/csstools"
+        }
+      ],
+      "license": "MIT",
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/aix-ppc64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/aix-ppc64/-/aix-ppc64-0.28.1.tgz",
+      "integrity": "sha512-Svl7tq8k/08+p6CXPpRjQ1fKX+1odH/BQbb48fV6fj3CWHhsoIOoY87w1oHXm0qEpkIK3ZfVgp0hed3XBXzXMQ==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "aix"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-arm": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-arm/-/android-arm-0.28.1.tgz",
+      "integrity": "sha512-0k2F129Xdio1TdJfzJ8sy1Q47vUD2NnwdhiAf7drUN1EBTfPf4hsFCtmMgu/6m8JSzsBrlmVjudMBQqOfG8usQ==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-arm64/-/android-arm64-0.28.1.tgz",
+      "integrity": "sha512-34EGEbCIAgosYz6goLcopX6Mo7NyGv9tfwEM2/7Ce2VcVRk568iSvniGWcUXIy7wEDR1wzolcxcriFVrWYcwBg==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/android-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/android-x64/-/android-x64-0.28.1.tgz",
+      "integrity": "sha512-dbwY7ltSMDWsRatcRpCnES4F+im88OCUgGZjy52shC7GqHRE/cYlxNbB4Z4UpJswpcc4Qxd2oE/ufM0p61IKng==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/darwin-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/darwin-arm64/-/darwin-arm64-0.28.1.tgz",
+      "integrity": "sha512-TZbWkQY7kvTAXbXUT7uVACR5cMHsDiSz9z7ZKAX/RTq/WJEk3QyRr0wZpNhBDX+/0CtdqUIJlOiodQcta6tY3Q==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/darwin-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/darwin-x64/-/darwin-x64-0.28.1.tgz",
+      "integrity": "sha512-zfdzgK9ACBNZLI/CyHTOx81SyNbM6YXn7rxSgX97VjyiPl9W1i4Ka4fgKECEoFCKGpvBj5qArWIGgQjOwkgskQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/freebsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-arm64/-/freebsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-wG2EA8ENdEI0qhkSZMjfqrdY+ziCYCPMmtZjjIwOmXFjmyzEHn+UUxk5of+SYsjtfs3VpnlC7QLzSI5hY/rOAw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/freebsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/freebsd-x64/-/freebsd-x64-0.28.1.tgz",
+      "integrity": "sha512-i7dZ9vQgnvSCzi/rYCXNgtF/U+eKZNJBzu3eTQbRgHnM7tNSizLOkRFAl3qzVc/Op/u5YkHHa4pf/3DOYHthLQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-arm": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm/-/linux-arm-0.28.1.tgz",
+      "integrity": "sha512-qVXBOHQS+d5Y722GwJzJUtOLlX7km3CraOaGormF1pDtPd2C/l1SHRPgjLunLGe51Sh5YYWKMFDyV4SxgMQYTQ==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-arm64/-/linux-arm64-0.28.1.tgz",
+      "integrity": "sha512-yHs+0uc8+nvEAfAfxrWQKK5peSNzBc4PegcMO0EJ2hT71uA7vB8Ihg2e77R2P7SG5uYjPbHlLLmve4LLLRCf0g==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-ia32": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-ia32/-/linux-ia32-0.28.1.tgz",
+      "integrity": "sha512-d1z4ZuP0ajrfz/FhGT4vv278rX8KnPPJx8i5+AtK7TYbx9Le9F1hyzurZpkEyjkGa9dUGhQow4C1NmeGvqxN2w==",
+      "cpu": [
+        "ia32"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-loong64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-loong64/-/linux-loong64-0.28.1.tgz",
+      "integrity": "sha512-M5sRjUVZrkm1OAPR3dlOYzNmN+loZKGVi1VUQGrwuqLcbR6qeAz+famMhjASeH3YVKvZz+zT1jlh/keC3Rj/lg==",
+      "cpu": [
+        "loong64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-mips64el": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-mips64el/-/linux-mips64el-0.28.1.tgz",
+      "integrity": "sha512-mRObBZeHh2OxcBFPWE/FjylkRgZdYuiTR3vaTozquCGOH14iP9oN4x4Ge81CoIDYQrXmIxpFumJBu5MtZpnQJQ==",
+      "cpu": [
+        "mips64el"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-ppc64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-ppc64/-/linux-ppc64-0.28.1.tgz",
+      "integrity": "sha512-slScBsMAb3GFDcdrCgLwZtPYRoH2H/youv10QiZyRjmsP48fznoveWytSgCI/R0ZcUgpc0ZhIUEx6LHts8yrfQ==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-riscv64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-riscv64/-/linux-riscv64-0.28.1.tgz",
+      "integrity": "sha512-kw0owk1o0GFETUJyW0jc0G4Yzs0BHZn0JDZ8JRT088vjJYX777BAs1fDGxAC+q831qOs2DTC96mNsG2opdfyyQ==",
+      "cpu": [
+        "riscv64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-s390x": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-s390x/-/linux-s390x-0.28.1.tgz",
+      "integrity": "sha512-/lAIjX8aYFRByhh6L5rYtPEDRqa9de/4V/juOXcta5frjvzXO4/sqEtyytse0g3zZFuWu5cDN0MkLz2qRDD2Ag==",
+      "cpu": [
+        "s390x"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/linux-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/linux-x64/-/linux-x64-0.28.1.tgz",
+      "integrity": "sha512-u/anNYF2mmVOEDwLtnQ1wOr3EZ9sTNGLWrsYGYwHWzGA3Si84IOkHXlbWTD1NB+9/1lcnweYKO54uhxZydNzfA==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/netbsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-arm64/-/netbsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-oks0DYbLwWMmaakTsCb+zL4E+aHRVLom9IJZOAthMQEPiQmydXHkziYEsGYRx0uNV/IjEKGAV941JzH02pflqw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "netbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/netbsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/netbsd-x64/-/netbsd-x64-0.28.1.tgz",
+      "integrity": "sha512-aeL6lAnN89Hz43Mlh1G8ARasbuoYvSITDEx0tHh5b7jJnHcssqgjy9Yx430GDpmCa6OyrKoS0aNRjKundRizGg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "netbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openbsd-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-arm64/-/openbsd-arm64-0.28.1.tgz",
+      "integrity": "sha512-MEFJe5C3R8pwXdZ5Y21oo6m7ePiS0d9pWucn99O/wvyJZChoIQKrQDxKrGeW8F5+T0okTHesAmDeiHDTIq0V/Q==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openbsd-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openbsd-x64/-/openbsd-x64-0.28.1.tgz",
+      "integrity": "sha512-i/ZLIOafE0Z8cI/XANJAixoJL/uRAoS2xOA3rb0xN+KK0K177cMAsQYkzHtBrtMXAKuAc7HGgcWiZ/sRC1Nxgw==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openbsd"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/openharmony-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/openharmony-arm64/-/openharmony-arm64-0.28.1.tgz",
+      "integrity": "sha512-ge+Z7EXFNt2BO1oAMsVpiQ8EwndV9i1xXerAeTIK7AtPs3bKFXQM7nlRxDSIUIMeueR1CNXxqztLzdNeReKBJg==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openharmony"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/sunos-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/sunos-x64/-/sunos-x64-0.28.1.tgz",
+      "integrity": "sha512-BEjgtECkL3vY+SaSQ6nzVfiALUeFxpawyp8Jmf5PtYhf1Ug40N1h/hxlhts+f1FvSvarEigdxS3BlSMI2PJLcQ==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "sunos"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-arm64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-arm64/-/win32-arm64-0.28.1.tgz",
+      "integrity": "sha512-lCv9eK/H6ZJWbE7bh2nw54CZ9M2nupBxJcTsdk/QQnWkdSjKGuxmmH8/GWrlT1eMmZfn4dGcCjRte397WqfQXA==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-ia32": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-ia32/-/win32-ia32-0.28.1.tgz",
+      "integrity": "sha512-zvb/mB2bSCoJOpoCBgYKKpX6YM6mJBlBUVUtVj41DlZJVEB6/0CKlRYxP5wWl1C1ILiCoAU5wZZ4q1P3qeS6Eg==",
+      "cpu": [
+        "ia32"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@esbuild/win32-x64": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/@esbuild/win32-x64/-/win32-x64-0.28.1.tgz",
+      "integrity": "sha512-bm4Mowrv+GXMlpWX++EcXw/iLyd1o3+bJkC2DkWXYVvgZCqD/bSj9ctZeAMC3cIxgjRVR2Dufaiu4YPxr5gW1A==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ],
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/@jridgewell/sourcemap-codec": {
+      "version": "1.5.5",
+      "resolved": "https://registry.npmjs.org/@jridgewell/sourcemap-codec/-/sourcemap-codec-1.5.5.tgz",
+      "integrity": "sha512-cYQ9310grqxueWbl+WuIUIaiUaDcj7WOq5fVhEljNVgRfOUhY9fy2zTvfoqWsnebh8Sl70VScFbICvJnLKB0Og==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/@rollup/rollup-android-arm-eabi": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm-eabi/-/rollup-android-arm-eabi-4.62.2.tgz",
+      "integrity": "sha512-6o7ZLZK+BeenkZCFNDXqpbjw9bD6nuWonvS/lwQJp7NoVVxm6p3qE7qQ5jGuBjiFsgvqjD8mZAU5oWxTmbOeOg==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ]
+    },
+    "node_modules/@rollup/rollup-android-arm64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-android-arm64/-/rollup-android-arm64-4.62.2.tgz",
+      "integrity": "sha512-BaH7BllCACHoH1LguOU56UItGfUWjujlO65kS9LAodViaN4bwIKd7oeW/ZHJ/4ljr/7MIiENnNy3HJ0zXv8Zkw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "android"
+      ]
+    },
+    "node_modules/@rollup/rollup-darwin-arm64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-arm64/-/rollup-darwin-arm64-4.62.2.tgz",
+      "integrity": "sha512-v39RCCvj4He82I9sFmk+M1VZ0PLM9sfsLVikjfx2hYBNALhrrOR2D3JjQA6AhlaSOgcR+RzrKY7e1+bT6SUO/A==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ]
+    },
+    "node_modules/@rollup/rollup-darwin-x64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-darwin-x64/-/rollup-darwin-x64-4.62.2.tgz",
+      "integrity": "sha512-yl0y2vq3S3lHeuXhEdss6TWfKW8vkujImO12tn4ZkG/4oghr09LvdYm2RElVjokTQiUvDUGXLGsYeLqUMCKpGA==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ]
+    },
+    "node_modules/@rollup/rollup-freebsd-arm64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-arm64/-/rollup-freebsd-arm64-4.62.2.tgz",
+      "integrity": "sha512-tT4pvt4qXD+vEoezupCWi+a1F0vvDiksiHc+PxRlYTOH1I6/X4id9jPxTP+Fg+545euaFT1jJVs4CEdHZAU1vw==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ]
+    },
+    "node_modules/@rollup/rollup-freebsd-x64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-freebsd-x64/-/rollup-freebsd-x64-4.62.2.tgz",
+      "integrity": "sha512-6nU5F2wCW+qvCBhTn1pdIU3bzsIoF7EUwsCDRxilWGprQR6yd508YnH9+OKFCwpfS8pjZqDUmnCAr7exax0XCg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "freebsd"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-arm-gnueabihf": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-gnueabihf/-/rollup-linux-arm-gnueabihf-4.62.2.tgz",
+      "integrity": "sha512-n1GJHPOvpIfhi3TmrCeh6S6URt9BFCt0KQE3qvexyGCTAKpR4Lg+eWvNZEqu7epxwus/8ElT3hacYEucm49SZg==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-arm-musleabihf": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm-musleabihf/-/rollup-linux-arm-musleabihf-4.62.2.tgz",
+      "integrity": "sha512-JqgflS8wEB+UXV/vS1RpRbifGBeN4D5lz8D8oOFbFZw4vedvdOgCFAjfBmIMdW3yL10XpQQ0Ambepw6MXrhOnA==",
+      "cpu": [
+        "arm"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-arm64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-gnu/-/rollup-linux-arm64-gnu-4.62.2.tgz",
+      "integrity": "sha512-wnFJkogWvN4jm/hQRF2UBaeUmk20j5+DmHvoyWii2b8HJDyvz1MF2OU/6ynXt2KR63rbZLWkFpoytpdc/yBuSA==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-arm64-musl": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-arm64-musl/-/rollup-linux-arm64-musl-4.62.2.tgz",
+      "integrity": "sha512-HVu2bp0zhvJ8xHEV9+UUs7S90VadmBSY3LcIMvozbPo4AuMGDWlz3ymHLHZPX4hR67TKTt8Qp5PJ5RBg/i+RMQ==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-loong64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-gnu/-/rollup-linux-loong64-gnu-4.62.2.tgz",
+      "integrity": "sha512-mQqqAV8QaoSgr9I2fKDLY2BAVvmKjWoGiu/cSYQonsLvtqwEn1E4QYfnCOcp5zoEqNhsDYin1s6jx/VJmrxlZg==",
+      "cpu": [
+        "loong64"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-loong64-musl": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-loong64-musl/-/rollup-linux-loong64-musl-4.62.2.tgz",
+      "integrity": "sha512-IxKLoxCQ2IWi6bT2akyDUBGsOImDKB+sPp4EsTmwFQ/fMwpCKm8uLSSgP/Kx/QYUgKis6SEZ5/Nlhup0DIA0PQ==",
+      "cpu": [
+        "loong64"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-ppc64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-gnu/-/rollup-linux-ppc64-gnu-4.62.2.tgz",
+      "integrity": "sha512-Mk5ha2RQSgyFfmYYLkBpPnUk8D8FriBxesO1u9O75X0mHgXL1UQcH5Itl2lurWL2tj0RxV9b9tJgipac0hRY9A==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-ppc64-musl": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-ppc64-musl/-/rollup-linux-ppc64-musl-4.62.2.tgz",
+      "integrity": "sha512-CjvEnqJL/0/TQ3TXX3OPIJ/kmBellrWd4heXUmHeJlTnmwjKpSJzoehLaL6Xk0ZnMHBu9dZuFADNOrtjF4v+2w==",
+      "cpu": [
+        "ppc64"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-riscv64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-gnu/-/rollup-linux-riscv64-gnu-4.62.2.tgz",
+      "integrity": "sha512-1SiZbzwdkaDURsew/tSOrooKiYy7EQGT6m8ufavAi9NEyQb/6VuIxFXAL1fqa4iZe3g4NbNk4P7J32z2tw5Mgg==",
+      "cpu": [
+        "riscv64"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-riscv64-musl": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-riscv64-musl/-/rollup-linux-riscv64-musl-4.62.2.tgz",
+      "integrity": "sha512-nQts12zJ3NQRoE6uYljOH89v7szzLDvG2JD/vsX+vGXU8w/At1GowTZ5/7qeFQ8m7L55rpR8Okugnuo5bgjy2Q==",
+      "cpu": [
+        "riscv64"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-s390x-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-s390x-gnu/-/rollup-linux-s390x-gnu-4.62.2.tgz",
+      "integrity": "sha512-E9/ll019jhPIJgpzfZoIkBGhcz+kKNgVWYRY0zr9srBdPPFVpvOKW8VaJKUbeK+eZXyQF9ltME+Kk6affeaPgg==",
+      "cpu": [
+        "s390x"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-x64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-gnu/-/rollup-linux-x64-gnu-4.62.2.tgz",
+      "integrity": "sha512-5BqxR/pshjey51iliyzTD5Xi3EN0aLmQ2lZ3lvefVV9c82BvrLo2/6OT55iifpWBufs6kdwWbuOKS841DrmK9A==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "libc": [
+        "glibc"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-linux-x64-musl": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-linux-x64-musl/-/rollup-linux-x64-musl-4.62.2.tgz",
+      "integrity": "sha512-uNN83XxQrRAh/w0/pmAfibcwyb6YWt4gP+dpnQKPVJshAloQ785ii8CT8ZCIxkGg9opVsvAlGhFitSm6D1Jjpg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "libc": [
+        "musl"
+      ],
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "linux"
+      ]
+    },
+    "node_modules/@rollup/rollup-openbsd-x64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-openbsd-x64/-/rollup-openbsd-x64-4.62.2.tgz",
+      "integrity": "sha512-srjEIxSH3LRnJN6THczDHWQplqEMFiAJrTab0msUryh9kwNpkICf3Ea6q6MN/2cZwRFUNx5w+h6Hpi4QuHS6Zg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openbsd"
+      ]
+    },
+    "node_modules/@rollup/rollup-openharmony-arm64": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-openharmony-arm64/-/rollup-openharmony-arm64-4.62.2.tgz",
+      "integrity": "sha512-8hOJnxgbyObnCm5AlRA3A931xX19xq80RjVTKgJOvEKWqJruP/Uf12IbAOaDjjEXYRewwHLfmF0YRIdK3OwKWA==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "openharmony"
+      ]
+    },
+    "node_modules/@rollup/rollup-win32-arm64-msvc": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-arm64-msvc/-/rollup-win32-arm64-msvc-4.62.2.tgz",
+      "integrity": "sha512-mmF4AY1i0hG/bLWUctUq59gtmgaSIRa3cu/A3JFRp/sCNEme2bgDEiDS22P9FbnJB8NJNF4jPJiSP5RHQpUTDg==",
+      "cpu": [
+        "arm64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ]
+    },
+    "node_modules/@rollup/rollup-win32-ia32-msvc": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-ia32-msvc/-/rollup-win32-ia32-msvc-4.62.2.tgz",
+      "integrity": "sha512-DZgkknc6jhHrk46V25vbAM0zZkyP0nSDkJB8/dRkLTxv470dOmWDqGoEJl/9A0dFfS7yE3REOwNDxpHwSLSt0Q==",
+      "cpu": [
+        "ia32"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ]
+    },
+    "node_modules/@rollup/rollup-win32-x64-gnu": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-gnu/-/rollup-win32-x64-gnu-4.62.2.tgz",
+      "integrity": "sha512-T6xr6ucWSFto+VGajA8YH26LdpHRuP4YLHEKAtCWvJDOlnmWcDZVCI2Jmjr+IFHDlt2zRaTAKE4tfjTaWLgJBg==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ]
+    },
+    "node_modules/@rollup/rollup-win32-x64-msvc": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/@rollup/rollup-win32-x64-msvc/-/rollup-win32-x64-msvc-4.62.2.tgz",
+      "integrity": "sha512-BfzEnDJOt9T8M989/lA37EcJgat01wLRnoi5dQf3QzOH7jzpqTAzdDbVfRljVr5r+jzKqpbHeyOfAaXxAd0PAA==",
+      "cpu": [
+        "x64"
+      ],
+      "dev": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "win32"
+      ]
+    },
+    "node_modules/@types/chai": {
+      "version": "5.2.3",
+      "resolved": "https://registry.npmjs.org/@types/chai/-/chai-5.2.3.tgz",
+      "integrity": "sha512-Mw558oeA9fFbv65/y4mHtXDs9bPnFMZAL/jxdPFUpOHHIXX91mcgEHbS5Lahr+pwZFR8A7GQleRWeI6cGFC2UA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@types/deep-eql": "*",
+        "assertion-error": "^2.0.1"
+      }
+    },
+    "node_modules/@types/deep-eql": {
+      "version": "4.0.2",
+      "resolved": "https://registry.npmjs.org/@types/deep-eql/-/deep-eql-4.0.2.tgz",
+      "integrity": "sha512-c9h9dVVMigMPc4bwTvC5dxqtqJZwQPePsWjPlpSOnojbor6pGqdk541lfA7AqFQr5pB1BRdq0juY9db81BwyFw==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/@types/estree": {
+      "version": "1.0.9",
+      "resolved": "https://registry.npmjs.org/@types/estree/-/estree-1.0.9.tgz",
+      "integrity": "sha512-GhdPgy1el4/ImP05X05Uw4cw2/M93BCUmnEvWZNStlCzEKME4Fkk+YpoA5OiHNQmoS7Cafb8Xa3Pya8m1Qrzeg==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/@vitest/expect": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/expect/-/expect-3.2.7.tgz",
+      "integrity": "sha512-E8eBXaKibuvH2pSZErOjdVb5vF4PbKYcrnluBTYxEk1l/VhhwZg1kZQsdtjq+CsF5CFydf2Rdkz7jDHKSisi3w==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@types/chai": "^5.2.2",
+        "@vitest/spy": "3.2.7",
+        "@vitest/utils": "3.2.7",
+        "chai": "^5.2.0",
+        "tinyrainbow": "^2.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/@vitest/mocker": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/mocker/-/mocker-3.2.7.tgz",
+      "integrity": "sha512-Trr0hYO9CM3Wj6ksWHRhK9IZpIY6wTMO5u/MqXurMxT57sWBaOPEtP3Oq60ihZuh5JsiagKfz95OcxdEP6dBrA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@vitest/spy": "3.2.7",
+        "estree-walker": "^3.0.3",
+        "magic-string": "^0.30.17"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      },
+      "peerDependencies": {
+        "msw": "^2.4.9",
+        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0"
+      },
+      "peerDependenciesMeta": {
+        "msw": {
+          "optional": true
+        },
+        "vite": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/@vitest/pretty-format": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/pretty-format/-/pretty-format-3.2.7.tgz",
+      "integrity": "sha512-KUHlwqVu0sRlhCdyPdQ/wBoTfRahjUky1MubOmYw9fWfIZy1gNoHpuaaQBPAaMaVYdQYHJLurzj8ECCj5OwTqA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "tinyrainbow": "^2.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/@vitest/runner": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/runner/-/runner-3.2.7.tgz",
+      "integrity": "sha512-sB9y4ovltoQP+WaUPwmSxO9WIg9Ig694Di5PalVPsYHklAdE027mehpWF2SQSVq+k6sFgaivbTjTJwZLSHbedA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@vitest/utils": "3.2.7",
+        "pathe": "^2.0.3",
+        "strip-literal": "^3.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/@vitest/snapshot": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/snapshot/-/snapshot-3.2.7.tgz",
+      "integrity": "sha512-7C+MwShwtBSI5Buwoyg3s/iY1eHL9PKAf+O1wVh/TdnjXUtkoL/9YQtre90i4MtNXM6edP1wJ2zOBpfCyhIS7g==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@vitest/pretty-format": "3.2.7",
+        "magic-string": "^0.30.17",
+        "pathe": "^2.0.3"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/@vitest/spy": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/spy/-/spy-3.2.7.tgz",
+      "integrity": "sha512-Q2eQGI6d2L/hBtZ0qNuKcAGid68XK6cv1xsoaIma6PaJhHPoqcEJhYpXZ/5myCMqkNgtP6UKuBhbc0nHKnrkuQ==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "tinyspy": "^4.0.3"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/@vitest/utils": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/@vitest/utils/-/utils-3.2.7.tgz",
+      "integrity": "sha512-x6BDOd7dyo3PFLY3I9/HJ25X/6OurhGXk2/B9gOZNPF7XDVjeBK4k01lQE5uvDpbuheErh91qYuE1E2OEjK3Rw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@vitest/pretty-format": "3.2.7",
+        "loupe": "^3.1.4",
+        "tinyrainbow": "^2.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/agent-base": {
+      "version": "7.1.4",
+      "resolved": "https://registry.npmjs.org/agent-base/-/agent-base-7.1.4.tgz",
+      "integrity": "sha512-MnA+YT8fwfJPgBx3m60MNqakm30XOkyIoH1y6huTQvC0PwZG7ki8NacLBcrPbNoo8vEZy7Jpuk7+jMO+CUovTQ==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">= 14"
+      }
+    },
+    "node_modules/assertion-error": {
+      "version": "2.0.1",
+      "resolved": "https://registry.npmjs.org/assertion-error/-/assertion-error-2.0.1.tgz",
+      "integrity": "sha512-Izi8RQcffqCeNVgFigKli1ssklIbpHnCYc6AknXGYoB6grJqyeby7jv12JUQgmTAnIDnbck1uxksT4dzN3PWBA==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=12"
+      }
+    },
+    "node_modules/cac": {
+      "version": "6.7.14",
+      "resolved": "https://registry.npmjs.org/cac/-/cac-6.7.14.tgz",
+      "integrity": "sha512-b6Ilus+c3RrdDk+JhLKUAQfzzgLEPy6wcXqS7f/xe1EETvsDP6GORG7SFuOs6cID5YkqchW/LXZbX5bc8j7ZcQ==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=8"
+      }
+    },
+    "node_modules/chai": {
+      "version": "5.3.3",
+      "resolved": "https://registry.npmjs.org/chai/-/chai-5.3.3.tgz",
+      "integrity": "sha512-4zNhdJD/iOjSH0A05ea+Ke6MU5mmpQcbQsSOkgdaUMJ9zTlDTD/GYlwohmIE2u0gaxHYiVHEn1Fw9mZ/ktJWgw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "assertion-error": "^2.0.1",
+        "check-error": "^2.1.1",
+        "deep-eql": "^5.0.1",
+        "loupe": "^3.1.0",
+        "pathval": "^2.0.0"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/check-error": {
+      "version": "2.1.3",
+      "resolved": "https://registry.npmjs.org/check-error/-/check-error-2.1.3.tgz",
+      "integrity": "sha512-PAJdDJusoxnwm1VwW07VWwUN1sl7smmC3OKggvndJFadxxDRyFJBX/ggnu/KE4kQAB7a3Dp8f/YXC1FlUprWmA==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">= 16"
+      }
+    },
+    "node_modules/cssstyle": {
+      "version": "4.6.0",
+      "resolved": "https://registry.npmjs.org/cssstyle/-/cssstyle-4.6.0.tgz",
+      "integrity": "sha512-2z+rWdzbbSZv6/rhtvzvqeZQHrBaqgogqt85sqFNbabZOuFbCVFb8kPeEtZjiKkbrm395irpNKiYeFeLiQnFPg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@asamuzakjp/css-color": "^3.2.0",
+        "rrweb-cssom": "^0.8.0"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/data-urls": {
+      "version": "5.0.0",
+      "resolved": "https://registry.npmjs.org/data-urls/-/data-urls-5.0.0.tgz",
+      "integrity": "sha512-ZYP5VBHshaDAiVZxjbRVcFJpc+4xGgT0bK3vzy1HLN8jTO975HEbuYzZJcHoQEY5K1a0z8YayJkyVETa08eNTg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "whatwg-mimetype": "^4.0.0",
+        "whatwg-url": "^14.0.0"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/debug": {
+      "version": "4.4.3",
+      "resolved": "https://registry.npmjs.org/debug/-/debug-4.4.3.tgz",
+      "integrity": "sha512-RGwwWnwQvkVfavKVt22FGLw+xYSdzARwm0ru6DhTVA3umU5hZc28V3kO4stgYryrTlLpuvgI9GiijltAjNbcqA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "ms": "^2.1.3"
+      },
+      "engines": {
+        "node": ">=6.0"
+      },
+      "peerDependenciesMeta": {
+        "supports-color": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/decimal.js": {
+      "version": "10.6.0",
+      "resolved": "https://registry.npmjs.org/decimal.js/-/decimal.js-10.6.0.tgz",
+      "integrity": "sha512-YpgQiITW3JXGntzdUmyUR1V812Hn8T1YVXhCu+wO3OpS4eU9l4YdD3qjyiKdV6mvV29zapkMeD390UVEf2lkUg==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/deep-eql": {
+      "version": "5.0.2",
+      "resolved": "https://registry.npmjs.org/deep-eql/-/deep-eql-5.0.2.tgz",
+      "integrity": "sha512-h5k/5U50IJJFpzfL6nO9jaaumfjO/f2NjK/oYB2Djzm4p9L+3T9qWpZqZ2hAbLPuuYq9wrU08WQyBTL5GbPk5Q==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=6"
+      }
+    },
+    "node_modules/entities": {
+      "version": "6.0.1",
+      "resolved": "https://registry.npmjs.org/entities/-/entities-6.0.1.tgz",
+      "integrity": "sha512-aN97NXWF6AWBTahfVOIrB/NShkzi5H7F9r1s9mD3cDj4Ko5f2qhhVoYMibXF7GlLveb/D2ioWay8lxI97Ven3g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=0.12"
+      },
+      "funding": {
+        "url": "https://github.com/fb55/entities?sponsor=1"
+      }
+    },
+    "node_modules/es-module-lexer": {
+      "version": "1.7.0",
+      "resolved": "https://registry.npmjs.org/es-module-lexer/-/es-module-lexer-1.7.0.tgz",
+      "integrity": "sha512-jEQoCwk8hyb2AZziIOLhDqpm5+2ww5uIE6lkO/6jcOCusfk6LhMHpXXfBLXTZ7Ydyt0j4VoUQv6uGNYbdW+kBA==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/esbuild": {
+      "version": "0.28.1",
+      "resolved": "https://registry.npmjs.org/esbuild/-/esbuild-0.28.1.tgz",
+      "integrity": "sha512-HrJrvZv5ayxBzPfwphOoNzkzOIIlifzk0KJrGK2c8R4+LKpMtpYLQeUdjnwjWv/LZlkH2laZk+4w78pi99D4Vw==",
+      "dev": true,
+      "hasInstallScript": true,
+      "license": "MIT",
+      "bin": {
+        "esbuild": "bin/esbuild"
+      },
+      "engines": {
+        "node": ">=18"
+      },
+      "optionalDependencies": {
+        "@esbuild/aix-ppc64": "0.28.1",
+        "@esbuild/android-arm": "0.28.1",
+        "@esbuild/android-arm64": "0.28.1",
+        "@esbuild/android-x64": "0.28.1",
+        "@esbuild/darwin-arm64": "0.28.1",
+        "@esbuild/darwin-x64": "0.28.1",
+        "@esbuild/freebsd-arm64": "0.28.1",
+        "@esbuild/freebsd-x64": "0.28.1",
+        "@esbuild/linux-arm": "0.28.1",
+        "@esbuild/linux-arm64": "0.28.1",
+        "@esbuild/linux-ia32": "0.28.1",
+        "@esbuild/linux-loong64": "0.28.1",
+        "@esbuild/linux-mips64el": "0.28.1",
+        "@esbuild/linux-ppc64": "0.28.1",
+        "@esbuild/linux-riscv64": "0.28.1",
+        "@esbuild/linux-s390x": "0.28.1",
+        "@esbuild/linux-x64": "0.28.1",
+        "@esbuild/netbsd-arm64": "0.28.1",
+        "@esbuild/netbsd-x64": "0.28.1",
+        "@esbuild/openbsd-arm64": "0.28.1",
+        "@esbuild/openbsd-x64": "0.28.1",
+        "@esbuild/openharmony-arm64": "0.28.1",
+        "@esbuild/sunos-x64": "0.28.1",
+        "@esbuild/win32-arm64": "0.28.1",
+        "@esbuild/win32-ia32": "0.28.1",
+        "@esbuild/win32-x64": "0.28.1"
+      }
+    },
+    "node_modules/estree-walker": {
+      "version": "3.0.3",
+      "resolved": "https://registry.npmjs.org/estree-walker/-/estree-walker-3.0.3.tgz",
+      "integrity": "sha512-7RUKfXgSMMkzt6ZuXmqapOurLGPPfgj6l9uRZ7lRGolvk0y2yocc35LdcxKC5PQZdn2DMqioAQ2NoWcrTKmm6g==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@types/estree": "^1.0.0"
+      }
+    },
+    "node_modules/expect-type": {
+      "version": "1.4.0",
+      "resolved": "https://registry.npmjs.org/expect-type/-/expect-type-1.4.0.tgz",
+      "integrity": "sha512-KfYbmpRm0VbLjEvVa9yGwCi9GI34xvi7A/HXYWQO65CSD2u3MczUJSuwXKFIxlGsgBQizV9q5J9NHj4VG0n+pA==",
+      "dev": true,
+      "license": "Apache-2.0",
+      "engines": {
+        "node": ">=12.0.0"
+      }
+    },
+    "node_modules/fdir": {
+      "version": "6.5.0",
+      "resolved": "https://registry.npmjs.org/fdir/-/fdir-6.5.0.tgz",
+      "integrity": "sha512-tIbYtZbucOs0BRGqPJkshJUYdL+SDH7dVM8gjy+ERp3WAUjLEFJE+02kanyHtwjWOnwrKYBiwAmM0p4kLJAnXg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=12.0.0"
+      },
+      "peerDependencies": {
+        "picomatch": "^3 || ^4"
+      },
+      "peerDependenciesMeta": {
+        "picomatch": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/fsevents": {
+      "version": "2.3.3",
+      "resolved": "https://registry.npmjs.org/fsevents/-/fsevents-2.3.3.tgz",
+      "integrity": "sha512-5xoDfX+fL7faATnagmWPpbFtwh/R77WmMMqqHGS65C3vvB0YHrgF+B1YmZ3441tMj5n63k0212XNoJwzlhffQw==",
+      "dev": true,
+      "hasInstallScript": true,
+      "license": "MIT",
+      "optional": true,
+      "os": [
+        "darwin"
+      ],
+      "engines": {
+        "node": "^8.16.0 || ^10.6.0 || >=11.0.0"
+      }
+    },
+    "node_modules/html-encoding-sniffer": {
+      "version": "4.0.0",
+      "resolved": "https://registry.npmjs.org/html-encoding-sniffer/-/html-encoding-sniffer-4.0.0.tgz",
+      "integrity": "sha512-Y22oTqIU4uuPgEemfz7NDJz6OeKf12Lsu+QC+s3BVpda64lTiMYCyGwg5ki4vFxkMwQdeZDl2adZoqUgdFuTgQ==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "whatwg-encoding": "^3.1.1"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/http-proxy-agent": {
+      "version": "7.0.2",
+      "resolved": "https://registry.npmjs.org/http-proxy-agent/-/http-proxy-agent-7.0.2.tgz",
+      "integrity": "sha512-T1gkAiYYDWYx3V5Bmyu7HcfcvL7mUrTWiM6yOfa3PIphViJ/gFPbvidQ+veqSOHci/PxBcDabeUNCzpOODJZig==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "agent-base": "^7.1.0",
+        "debug": "^4.3.4"
+      },
+      "engines": {
+        "node": ">= 14"
+      }
+    },
+    "node_modules/https-proxy-agent": {
+      "version": "7.0.6",
+      "resolved": "https://registry.npmjs.org/https-proxy-agent/-/https-proxy-agent-7.0.6.tgz",
+      "integrity": "sha512-vK9P5/iUfdl95AI+JVyUuIcVtd4ofvtrOr3HNtM2yxC9bnMbEdp3x01OhQNnjb8IJYi38VlTE3mBXwcfvywuSw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "agent-base": "^7.1.2",
+        "debug": "4"
+      },
+      "engines": {
+        "node": ">= 14"
+      }
+    },
+    "node_modules/iconv-lite": {
+      "version": "0.6.3",
+      "resolved": "https://registry.npmjs.org/iconv-lite/-/iconv-lite-0.6.3.tgz",
+      "integrity": "sha512-4fCk79wshMdzMp2rH06qWrJE4iolqLhCUH+OiuIgU++RB0+94NlDL81atO7GX55uUKueo0txHNtvEyI6D7WdMw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "safer-buffer": ">= 2.1.2 < 3.0.0"
+      },
+      "engines": {
+        "node": ">=0.10.0"
+      }
+    },
+    "node_modules/is-potential-custom-element-name": {
+      "version": "1.0.1",
+      "resolved": "https://registry.npmjs.org/is-potential-custom-element-name/-/is-potential-custom-element-name-1.0.1.tgz",
+      "integrity": "sha512-bCYeRA2rVibKZd+s2625gGnGF/t7DSqDs4dP7CrLA1m7jKWz6pps0LpYLJN8Q64HtmPKJ1hrN3nzPNKFEKOUiQ==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/js-tokens": {
+      "version": "9.0.1",
+      "resolved": "https://registry.npmjs.org/js-tokens/-/js-tokens-9.0.1.tgz",
+      "integrity": "sha512-mxa9E9ITFOt0ban3j6L5MpjwegGz6lBQmM1IJkWeBZGcMxto50+eWdjC/52xDbS2vy0k7vIMK0Fe2wfL9OQSpQ==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/jsdom": {
+      "version": "26.1.0",
+      "resolved": "https://registry.npmjs.org/jsdom/-/jsdom-26.1.0.tgz",
+      "integrity": "sha512-Cvc9WUhxSMEo4McES3P7oK3QaXldCfNWp7pl2NNeiIFlCoLr3kfq9kb1fxftiwk1FLV7CvpvDfonxtzUDeSOPg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "cssstyle": "^4.2.1",
+        "data-urls": "^5.0.0",
+        "decimal.js": "^10.5.0",
+        "html-encoding-sniffer": "^4.0.0",
+        "http-proxy-agent": "^7.0.2",
+        "https-proxy-agent": "^7.0.6",
+        "is-potential-custom-element-name": "^1.0.1",
+        "nwsapi": "^2.2.16",
+        "parse5": "^7.2.1",
+        "rrweb-cssom": "^0.8.0",
+        "saxes": "^6.0.0",
+        "symbol-tree": "^3.2.4",
+        "tough-cookie": "^5.1.1",
+        "w3c-xmlserializer": "^5.0.0",
+        "webidl-conversions": "^7.0.0",
+        "whatwg-encoding": "^3.1.1",
+        "whatwg-mimetype": "^4.0.0",
+        "whatwg-url": "^14.1.1",
+        "ws": "^8.18.0",
+        "xml-name-validator": "^5.0.0"
+      },
+      "engines": {
+        "node": ">=18"
+      },
+      "peerDependencies": {
+        "canvas": "^3.0.0"
+      },
+      "peerDependenciesMeta": {
+        "canvas": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/loupe": {
+      "version": "3.2.1",
+      "resolved": "https://registry.npmjs.org/loupe/-/loupe-3.2.1.tgz",
+      "integrity": "sha512-CdzqowRJCeLU72bHvWqwRBBlLcMEtIvGrlvef74kMnV2AolS9Y8xUv1I0U/MNAWMhBlKIoyuEgoJ0t/bbwHbLQ==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/lru-cache": {
+      "version": "10.4.3",
+      "resolved": "https://registry.npmjs.org/lru-cache/-/lru-cache-10.4.3.tgz",
+      "integrity": "sha512-JNAzZcXrCt42VGLuYz0zfAzDfAvJWW6AfYlDBQyDV5DClI2m5sAmK+OIO7s59XfsRsWHp02jAJrRadPRGTt6SQ==",
+      "dev": true,
+      "license": "ISC"
+    },
+    "node_modules/magic-string": {
+      "version": "0.30.21",
+      "resolved": "https://registry.npmjs.org/magic-string/-/magic-string-0.30.21.tgz",
+      "integrity": "sha512-vd2F4YUyEXKGcLHoq+TEyCjxueSeHnFxyyjNp80yg0XV4vUhnDer/lvvlqM/arB5bXQN5K2/3oinyCRyx8T2CQ==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@jridgewell/sourcemap-codec": "^1.5.5"
+      }
+    },
+    "node_modules/ms": {
+      "version": "2.1.3",
+      "resolved": "https://registry.npmjs.org/ms/-/ms-2.1.3.tgz",
+      "integrity": "sha512-6FlzubTLZG3J2a/NVCAleEhjzq5oxgHyaCU9yYXvcLsvoVaHJq/s5xXI6/XXP6tz7R9xAOtHnSO/tXtF3WRTlA==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/nanoid": {
+      "version": "3.3.16",
+      "resolved": "https://registry.npmjs.org/nanoid/-/nanoid-3.3.16.tgz",
+      "integrity": "sha512-bzlKTyNJ7+LdGIIwy8ijFpIqEQIvafahV7eYykJ8Cvh42EdJeODoJ6gUJXpQJvej1BddH8OqTXZNE/KfbWAu8Q==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/ai"
+        }
+      ],
+      "license": "MIT",
+      "bin": {
+        "nanoid": "bin/nanoid.cjs"
+      },
+      "engines": {
+        "node": "^10 || ^12 || ^13.7 || ^14 || >=15.0.1"
+      }
+    },
+    "node_modules/nwsapi": {
+      "version": "2.2.24",
+      "resolved": "https://registry.npmjs.org/nwsapi/-/nwsapi-2.2.24.tgz",
+      "integrity": "sha512-7YRhZ3jS45LwmSCT4b2sVFHt/WuovaktDU07QrtOBY2PXskss5a9jfmR9jptyumwXST+rFjrmppMY1KT/yn35A==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/parse5": {
+      "version": "7.3.0",
+      "resolved": "https://registry.npmjs.org/parse5/-/parse5-7.3.0.tgz",
+      "integrity": "sha512-IInvU7fabl34qmi9gY8XOVxhYyMyuH2xUNpb2q8/Y+7552KlejkRvqvD19nMoUW/uQGGbqNpA6Tufu5FL5BZgw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "entities": "^6.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/inikulin/parse5?sponsor=1"
+      }
+    },
+    "node_modules/pathe": {
+      "version": "2.0.3",
+      "resolved": "https://registry.npmjs.org/pathe/-/pathe-2.0.3.tgz",
+      "integrity": "sha512-WUjGcAqP1gQacoQe+OBJsFA7Ld4DyXuUIjZ5cc75cLHvJ7dtNsTugphxIADwspS+AraAUePCKrSVtPLFj/F88w==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/pathval": {
+      "version": "2.0.1",
+      "resolved": "https://registry.npmjs.org/pathval/-/pathval-2.0.1.tgz",
+      "integrity": "sha512-//nshmD55c46FuFw26xV/xFAaB5HF9Xdap7HJBBnrKdAd6/GxDBaNA1870O79+9ueg61cZLSVc+OaFlfmObYVQ==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">= 14.16"
+      }
+    },
+    "node_modules/picocolors": {
+      "version": "1.1.1",
+      "resolved": "https://registry.npmjs.org/picocolors/-/picocolors-1.1.1.tgz",
+      "integrity": "sha512-xceH2snhtb5M9liqDsmEw56le376mTZkEX/jEb/RxNFyegNul7eNslCXP9FDj/Lcu0X8KEyMceP2ntpaHrDEVA==",
+      "dev": true,
+      "license": "ISC"
+    },
+    "node_modules/picomatch": {
+      "version": "4.0.5",
+      "resolved": "https://registry.npmjs.org/picomatch/-/picomatch-4.0.5.tgz",
+      "integrity": "sha512-RvwwcruNjI1ncT5xRakeyS9Lf8lcItv34KD+aif+VH9kduAyfYBipGh12274xtenIPZ119/R9BdTBa8gAwSh0A==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=12"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/jonschlinkert"
+      }
+    },
+    "node_modules/postcss": {
+      "version": "8.5.23",
+      "resolved": "https://registry.npmjs.org/postcss/-/postcss-8.5.23.tgz",
+      "integrity": "sha512-g50586zr4bZmwFiTlflMu8E0bDTb5I5gertgwAKmsdUlTQIhZtunzUlD1WSzwcVWPoAVpsrA6vlfCD7oXvRwgg==",
+      "dev": true,
+      "funding": [
+        {
+          "type": "opencollective",
+          "url": "https://opencollective.com/postcss/"
+        },
+        {
+          "type": "tidelift",
+          "url": "https://tidelift.com/funding/github/npm/postcss"
+        },
+        {
+          "type": "github",
+          "url": "https://github.com/sponsors/ai"
+        }
+      ],
+      "license": "MIT",
+      "dependencies": {
+        "nanoid": "^3.3.16",
+        "picocolors": "^1.1.1",
+        "source-map-js": "^1.2.1"
+      },
+      "engines": {
+        "node": "^10 || ^12 || >=14"
+      }
+    },
+    "node_modules/punycode": {
+      "version": "2.3.1",
+      "resolved": "https://registry.npmjs.org/punycode/-/punycode-2.3.1.tgz",
+      "integrity": "sha512-vYt7UD1U9Wg6138shLtLOvdAu+8DsC/ilFtEVHcH+wydcSpNE20AfSOduf6MkRFahL5FY7X1oU7nKVZFtfq8Fg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=6"
+      }
+    },
+    "node_modules/rollup": {
+      "version": "4.62.2",
+      "resolved": "https://registry.npmjs.org/rollup/-/rollup-4.62.2.tgz",
+      "integrity": "sha512-RFnrW4lhXA3s3eqHDZvN654g8OTjzRfqpIRJYczCGB6HzphckVAi/Qh4tbPUbRuDi7s1Llv8g/NspLkttY3gTA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@types/estree": "1.0.9"
+      },
+      "bin": {
+        "rollup": "dist/bin/rollup"
+      },
+      "engines": {
+        "node": ">=18.0.0",
+        "npm": ">=8.0.0"
+      },
+      "optionalDependencies": {
+        "@rollup/rollup-android-arm-eabi": "4.62.2",
+        "@rollup/rollup-android-arm64": "4.62.2",
+        "@rollup/rollup-darwin-arm64": "4.62.2",
+        "@rollup/rollup-darwin-x64": "4.62.2",
+        "@rollup/rollup-freebsd-arm64": "4.62.2",
+        "@rollup/rollup-freebsd-x64": "4.62.2",
+        "@rollup/rollup-linux-arm-gnueabihf": "4.62.2",
+        "@rollup/rollup-linux-arm-musleabihf": "4.62.2",
+        "@rollup/rollup-linux-arm64-gnu": "4.62.2",
+        "@rollup/rollup-linux-arm64-musl": "4.62.2",
+        "@rollup/rollup-linux-loong64-gnu": "4.62.2",
+        "@rollup/rollup-linux-loong64-musl": "4.62.2",
+        "@rollup/rollup-linux-ppc64-gnu": "4.62.2",
+        "@rollup/rollup-linux-ppc64-musl": "4.62.2",
+        "@rollup/rollup-linux-riscv64-gnu": "4.62.2",
+        "@rollup/rollup-linux-riscv64-musl": "4.62.2",
+        "@rollup/rollup-linux-s390x-gnu": "4.62.2",
+        "@rollup/rollup-linux-x64-gnu": "4.62.2",
+        "@rollup/rollup-linux-x64-musl": "4.62.2",
+        "@rollup/rollup-openbsd-x64": "4.62.2",
+        "@rollup/rollup-openharmony-arm64": "4.62.2",
+        "@rollup/rollup-win32-arm64-msvc": "4.62.2",
+        "@rollup/rollup-win32-ia32-msvc": "4.62.2",
+        "@rollup/rollup-win32-x64-gnu": "4.62.2",
+        "@rollup/rollup-win32-x64-msvc": "4.62.2",
+        "fsevents": "~2.3.2"
+      }
+    },
+    "node_modules/rrweb-cssom": {
+      "version": "0.8.0",
+      "resolved": "https://registry.npmjs.org/rrweb-cssom/-/rrweb-cssom-0.8.0.tgz",
+      "integrity": "sha512-guoltQEx+9aMf2gDZ0s62EcV8lsXR+0w8915TC3ITdn2YueuNjdAYh/levpU9nFaoChh9RUS5ZdQMrKfVEN9tw==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/safer-buffer": {
+      "version": "2.1.2",
+      "resolved": "https://registry.npmjs.org/safer-buffer/-/safer-buffer-2.1.2.tgz",
+      "integrity": "sha512-YZo3K82SD7Riyi0E1EQPojLz7kpepnSQI9IyPbHHg1XXXevb5dJI7tpyN2ADxGcQbHG7vcyRHk0cbwqcQriUtg==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/saxes": {
+      "version": "6.0.0",
+      "resolved": "https://registry.npmjs.org/saxes/-/saxes-6.0.0.tgz",
+      "integrity": "sha512-xAg7SOnEhrm5zI3puOOKyy1OMcMlIJZYNJY7xLBwSze0UjhPLnWfj2GF2EpT0jmzaJKIWKHLsaSSajf35bcYnA==",
+      "dev": true,
+      "license": "ISC",
+      "dependencies": {
+        "xmlchars": "^2.2.0"
+      },
+      "engines": {
+        "node": ">=v12.22.7"
+      }
+    },
+    "node_modules/siginfo": {
+      "version": "2.0.0",
+      "resolved": "https://registry.npmjs.org/siginfo/-/siginfo-2.0.0.tgz",
+      "integrity": "sha512-ybx0WO1/8bSBLEWXZvEd7gMW3Sn3JFlW3TvX1nREbDLRNQNaeNN8WK0meBwPdAaOI7TtRRRJn/Es1zhrrCHu7g==",
+      "dev": true,
+      "license": "ISC"
+    },
+    "node_modules/source-map-js": {
+      "version": "1.2.1",
+      "resolved": "https://registry.npmjs.org/source-map-js/-/source-map-js-1.2.1.tgz",
+      "integrity": "sha512-UXWMKhLOwVKb728IUtQPXxfYU+usdybtUrK/8uGE8CQMvrhOpwvzDBwj0QhSL7MQc7vIsISBG8VQ8+IDQxpfQA==",
+      "dev": true,
+      "license": "BSD-3-Clause",
+      "engines": {
+        "node": ">=0.10.0"
+      }
+    },
+    "node_modules/stackback": {
+      "version": "0.0.2",
+      "resolved": "https://registry.npmjs.org/stackback/-/stackback-0.0.2.tgz",
+      "integrity": "sha512-1XMJE5fQo1jGH6Y/7ebnwPOBEkIEnT4QF32d5R1+VXdXveM0IBMJt8zfaxX1P3QhVwrYe+576+jkANtSS2mBbw==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/std-env": {
+      "version": "3.10.0",
+      "resolved": "https://registry.npmjs.org/std-env/-/std-env-3.10.0.tgz",
+      "integrity": "sha512-5GS12FdOZNliM5mAOxFRg7Ir0pWz8MdpYm6AY6VPkGpbA7ZzmbzNcBJQ0GPvvyWgcY7QAhCgf9Uy89I03faLkg==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/strip-literal": {
+      "version": "3.1.0",
+      "resolved": "https://registry.npmjs.org/strip-literal/-/strip-literal-3.1.0.tgz",
+      "integrity": "sha512-8r3mkIM/2+PpjHoOtiAW8Rg3jJLHaV7xPwG+YRGrv6FP0wwk/toTpATxWYOW0BKdWwl82VT2tFYi5DlROa0Mxg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "js-tokens": "^9.0.1"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/antfu"
+      }
+    },
+    "node_modules/symbol-tree": {
+      "version": "3.2.4",
+      "resolved": "https://registry.npmjs.org/symbol-tree/-/symbol-tree-3.2.4.tgz",
+      "integrity": "sha512-9QNk5KwDF+Bvz+PyObkmSYjI5ksVUYtjW7AU22r2NKcfLJcXp96hkDWU3+XndOsUb+AQ9QhfzfCT2O+CNWT5Tw==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/tinybench": {
+      "version": "2.9.0",
+      "resolved": "https://registry.npmjs.org/tinybench/-/tinybench-2.9.0.tgz",
+      "integrity": "sha512-0+DUvqWMValLmha6lr4kD8iAMK1HzV0/aKnCtWb9v9641TnP/MFb7Pc2bxoxQjTXAErryXVgUOfv2YqNllqGeg==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/tinyexec": {
+      "version": "0.3.2",
+      "resolved": "https://registry.npmjs.org/tinyexec/-/tinyexec-0.3.2.tgz",
+      "integrity": "sha512-KQQR9yN7R5+OSwaK0XQoj22pwHoTlgYqmUscPYoknOoWCWfj/5/ABTMRi69FrKU5ffPVh5QcFikpWJI/P1ocHA==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/tinyglobby": {
+      "version": "0.2.17",
+      "resolved": "https://registry.npmjs.org/tinyglobby/-/tinyglobby-0.2.17.tgz",
+      "integrity": "sha512-wXR/dYpcqKmfWpEdZjiKJOwCNFndD0DMnrW/cYjVGttEkBfVgcLFHoNrlj47mjOVic9yyNu65alsgF4NQyTa2g==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "fdir": "^6.5.0",
+        "picomatch": "^4.0.4"
+      },
+      "engines": {
+        "node": ">=12.0.0"
+      },
+      "funding": {
+        "url": "https://github.com/sponsors/SuperchupuDev"
+      }
+    },
+    "node_modules/tinypool": {
+      "version": "1.1.1",
+      "resolved": "https://registry.npmjs.org/tinypool/-/tinypool-1.1.1.tgz",
+      "integrity": "sha512-Zba82s87IFq9A9XmjiX5uZA/ARWDrB03OHlq+Vw1fSdt0I+4/Kutwy8BP4Y/y/aORMo61FQ0vIb5j44vSo5Pkg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": "^18.0.0 || >=20.0.0"
+      }
+    },
+    "node_modules/tinyrainbow": {
+      "version": "2.0.0",
+      "resolved": "https://registry.npmjs.org/tinyrainbow/-/tinyrainbow-2.0.0.tgz",
+      "integrity": "sha512-op4nsTR47R6p0vMUUoYl/a+ljLFVtlfaXkLQmqfLR1qHma1h/ysYk4hEXZ880bf2CYgTskvTa/e196Vd5dDQXw==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=14.0.0"
+      }
+    },
+    "node_modules/tinyspy": {
+      "version": "4.0.4",
+      "resolved": "https://registry.npmjs.org/tinyspy/-/tinyspy-4.0.4.tgz",
+      "integrity": "sha512-azl+t0z7pw/z958Gy9svOTuzqIk6xq+NSheJzn5MMWtWTFywIacg2wUlzKFGtt3cthx0r2SxMK0yzJOR0IES7Q==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=14.0.0"
+      }
+    },
+    "node_modules/tldts": {
+      "version": "6.1.86",
+      "resolved": "https://registry.npmjs.org/tldts/-/tldts-6.1.86.tgz",
+      "integrity": "sha512-WMi/OQ2axVTf/ykqCQgXiIct+mSQDFdH2fkwhPwgEwvJ1kSzZRiinb0zF2Xb8u4+OqPChmyI6MEu4EezNJz+FQ==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "tldts-core": "^6.1.86"
+      },
+      "bin": {
+        "tldts": "bin/cli.js"
+      }
+    },
+    "node_modules/tldts-core": {
+      "version": "6.1.86",
+      "resolved": "https://registry.npmjs.org/tldts-core/-/tldts-core-6.1.86.tgz",
+      "integrity": "sha512-Je6p7pkk+KMzMv2XXKmAE3McmolOQFdxkKw0R8EYNr7sELW46JqnNeTX8ybPiQgvg1ymCoF8LXs5fzFaZvJPTA==",
+      "dev": true,
+      "license": "MIT"
+    },
+    "node_modules/tough-cookie": {
+      "version": "5.1.2",
+      "resolved": "https://registry.npmjs.org/tough-cookie/-/tough-cookie-5.1.2.tgz",
+      "integrity": "sha512-FVDYdxtnj0G6Qm/DhNPSb8Ju59ULcup3tuJxkFb5K8Bv2pUXILbf0xZWU8PX8Ov19OXljbUyveOFwRMwkXzO+A==",
+      "dev": true,
+      "license": "BSD-3-Clause",
+      "dependencies": {
+        "tldts": "^6.1.32"
+      },
+      "engines": {
+        "node": ">=16"
+      }
+    },
+    "node_modules/tr46": {
+      "version": "5.1.1",
+      "resolved": "https://registry.npmjs.org/tr46/-/tr46-5.1.1.tgz",
+      "integrity": "sha512-hdF5ZgjTqgAntKkklYw0R03MG2x/bSzTtkxmIRw/sTNV8YXsCJ1tfLAX23lhxhHJlEf3CRCOCGGWw3vI3GaSPw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "punycode": "^2.3.1"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/typescript": {
+      "version": "5.9.3",
+      "resolved": "https://registry.npmjs.org/typescript/-/typescript-5.9.3.tgz",
+      "integrity": "sha512-jl1vZzPDinLr9eUt3J/t7V6FgNEw9QjvBPdysz9KfQDD41fQrC2Y4vKQdiaUpFT4bXlb1RHhLpp8wtm6M5TgSw==",
+      "dev": true,
+      "license": "Apache-2.0",
+      "bin": {
+        "tsc": "bin/tsc",
+        "tsserver": "bin/tsserver"
+      },
+      "engines": {
+        "node": ">=14.17"
+      }
+    },
+    "node_modules/vite": {
+      "version": "7.3.6",
+      "resolved": "https://registry.npmjs.org/vite/-/vite-7.3.6.tgz",
+      "integrity": "sha512-4XP60spRGjSZFf1qYH+dJIkK2znL3zQfl9KkOV9MkkRR/3Dls0dxaBsQPTloEc5BLXWPL9vsOxopxyKoMmDueg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "esbuild": "^0.27.0 || ^0.28.0",
+        "fdir": "^6.5.0",
+        "picomatch": "^4.0.3",
+        "postcss": "^8.5.6",
+        "rollup": "^4.43.0",
+        "tinyglobby": "^0.2.15"
+      },
+      "bin": {
+        "vite": "bin/vite.js"
+      },
+      "engines": {
+        "node": "^20.19.0 || >=22.12.0"
+      },
+      "funding": {
+        "url": "https://github.com/vitejs/vite?sponsor=1"
+      },
+      "optionalDependencies": {
+        "fsevents": "~2.3.3"
+      },
+      "peerDependencies": {
+        "@types/node": "^20.19.0 || >=22.12.0",
+        "jiti": ">=1.21.0",
+        "less": "^4.0.0",
+        "lightningcss": "^1.21.0",
+        "sass": "^1.70.0",
+        "sass-embedded": "^1.70.0",
+        "stylus": ">=0.54.8",
+        "sugarss": "^5.0.0",
+        "terser": "^5.16.0",
+        "tsx": "^4.8.1",
+        "yaml": "^2.4.2"
+      },
+      "peerDependenciesMeta": {
+        "@types/node": {
+          "optional": true
+        },
+        "jiti": {
+          "optional": true
+        },
+        "less": {
+          "optional": true
+        },
+        "lightningcss": {
+          "optional": true
+        },
+        "sass": {
+          "optional": true
+        },
+        "sass-embedded": {
+          "optional": true
+        },
+        "stylus": {
+          "optional": true
+        },
+        "sugarss": {
+          "optional": true
+        },
+        "terser": {
+          "optional": true
+        },
+        "tsx": {
+          "optional": true
+        },
+        "yaml": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/vite-node": {
+      "version": "3.2.4",
+      "resolved": "https://registry.npmjs.org/vite-node/-/vite-node-3.2.4.tgz",
+      "integrity": "sha512-EbKSKh+bh1E1IFxeO0pg1n4dvoOTt0UDiXMd/qn++r98+jPO1xtJilvXldeuQ8giIB5IkpjCgMleHMNEsGH6pg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "cac": "^6.7.14",
+        "debug": "^4.4.1",
+        "es-module-lexer": "^1.7.0",
+        "pathe": "^2.0.3",
+        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0"
+      },
+      "bin": {
+        "vite-node": "vite-node.mjs"
+      },
+      "engines": {
+        "node": "^18.0.0 || ^20.0.0 || >=22.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      }
+    },
+    "node_modules/vitest": {
+      "version": "3.2.7",
+      "resolved": "https://registry.npmjs.org/vitest/-/vitest-3.2.7.tgz",
+      "integrity": "sha512-KrxIJ62Fd89gfysR4WotlgZABiz2dqFPgqGzX7s+CwsqLFomRH7777ZcrOD6+WVAh7khPQP41A+BKbpcJFrdEg==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "@types/chai": "^5.2.2",
+        "@vitest/expect": "3.2.7",
+        "@vitest/mocker": "3.2.7",
+        "@vitest/pretty-format": "^3.2.7",
+        "@vitest/runner": "3.2.7",
+        "@vitest/snapshot": "3.2.7",
+        "@vitest/spy": "3.2.7",
+        "@vitest/utils": "3.2.7",
+        "chai": "^5.2.0",
+        "debug": "^4.4.1",
+        "expect-type": "^1.2.1",
+        "magic-string": "^0.30.17",
+        "pathe": "^2.0.3",
+        "picomatch": "^4.0.2",
+        "std-env": "^3.9.0",
+        "tinybench": "^2.9.0",
+        "tinyexec": "^0.3.2",
+        "tinyglobby": "^0.2.14",
+        "tinypool": "^1.1.1",
+        "tinyrainbow": "^2.0.0",
+        "vite": "^5.0.0 || ^6.0.0 || ^7.0.0-0",
+        "vite-node": "3.2.4",
+        "why-is-node-running": "^2.3.0"
+      },
+      "bin": {
+        "vitest": "vitest.mjs"
+      },
+      "engines": {
+        "node": "^18.0.0 || ^20.0.0 || >=22.0.0"
+      },
+      "funding": {
+        "url": "https://opencollective.com/vitest"
+      },
+      "peerDependencies": {
+        "@edge-runtime/vm": "*",
+        "@types/debug": "^4.1.12",
+        "@types/node": "^18.0.0 || ^20.0.0 || >=22.0.0",
+        "@vitest/browser": "3.2.7",
+        "@vitest/ui": "3.2.7",
+        "happy-dom": "*",
+        "jsdom": "*"
+      },
+      "peerDependenciesMeta": {
+        "@edge-runtime/vm": {
+          "optional": true
+        },
+        "@types/debug": {
+          "optional": true
+        },
+        "@types/node": {
+          "optional": true
+        },
+        "@vitest/browser": {
+          "optional": true
+        },
+        "@vitest/ui": {
+          "optional": true
+        },
+        "happy-dom": {
+          "optional": true
+        },
+        "jsdom": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/w3c-xmlserializer": {
+      "version": "5.0.0",
+      "resolved": "https://registry.npmjs.org/w3c-xmlserializer/-/w3c-xmlserializer-5.0.0.tgz",
+      "integrity": "sha512-o8qghlI8NZHU1lLPrpi2+Uq7abh4GGPpYANlalzWxyWteJOCsr/P+oPBA49TOLu5FTZO4d3F9MnWJfiMo4BkmA==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "xml-name-validator": "^5.0.0"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/webidl-conversions": {
+      "version": "7.0.0",
+      "resolved": "https://registry.npmjs.org/webidl-conversions/-/webidl-conversions-7.0.0.tgz",
+      "integrity": "sha512-VwddBukDzu71offAQR975unBIGqfKZpM+8ZX6ySk8nYhVoo5CYaZyzt3YBvYtRtO+aoGlqxPg/B87NGVZ/fu6g==",
+      "dev": true,
+      "license": "BSD-2-Clause",
+      "engines": {
+        "node": ">=12"
+      }
+    },
+    "node_modules/whatwg-encoding": {
+      "version": "3.1.1",
+      "resolved": "https://registry.npmjs.org/whatwg-encoding/-/whatwg-encoding-3.1.1.tgz",
+      "integrity": "sha512-6qN4hJdMwfYBtE3YBTTHhoeuUrDBPZmbQaxWAqSALV/MeEnR5z1xd8UKud2RAkFoPkmB+hli1TZSnyi84xz1vQ==",
+      "deprecated": "Use @exodus/bytes instead for a more spec-conformant and faster implementation",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "iconv-lite": "0.6.3"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/whatwg-mimetype": {
+      "version": "4.0.0",
+      "resolved": "https://registry.npmjs.org/whatwg-mimetype/-/whatwg-mimetype-4.0.0.tgz",
+      "integrity": "sha512-QaKxh0eNIi2mE9p2vEdzfagOKHCcj1pJ56EEHGQOVxp8r9/iszLUUV7v89x9O1p/T+NlTM5W7jW6+cz4Fq1YVg==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/whatwg-url": {
+      "version": "14.2.0",
+      "resolved": "https://registry.npmjs.org/whatwg-url/-/whatwg-url-14.2.0.tgz",
+      "integrity": "sha512-De72GdQZzNTUBBChsXueQUnPKDkg/5A5zp7pFDuQAj5UFoENpiACU0wlCvzpAGnTkj++ihpKwKyYewn/XNUbKw==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "tr46": "^5.1.0",
+        "webidl-conversions": "^7.0.0"
+      },
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/why-is-node-running": {
+      "version": "2.3.0",
+      "resolved": "https://registry.npmjs.org/why-is-node-running/-/why-is-node-running-2.3.0.tgz",
+      "integrity": "sha512-hUrmaWBdVDcxvYqnyh09zunKzROWjbZTiNy8dBEjkS7ehEDQibXJ7XvlmtbwuTclUiIyN+CyXQD4Vmko8fNm8w==",
+      "dev": true,
+      "license": "MIT",
+      "dependencies": {
+        "siginfo": "^2.0.0",
+        "stackback": "0.0.2"
+      },
+      "bin": {
+        "why-is-node-running": "cli.js"
+      },
+      "engines": {
+        "node": ">=8"
+      }
+    },
+    "node_modules/ws": {
+      "version": "8.21.1",
+      "resolved": "https://registry.npmjs.org/ws/-/ws-8.21.1.tgz",
+      "integrity": "sha512-+0NTnW77fFN/DjQi6k/Sq/Yvk4Sgajw7urW8V+asjXnRgDs9gyGkdb7EzgfhA4goXsRIZKE28fzIXBHEzhuiWw==",
+      "dev": true,
+      "license": "MIT",
+      "engines": {
+        "node": ">=10.0.0"
+      },
+      "peerDependencies": {
+        "bufferutil": "^4.0.1",
+        "utf-8-validate": ">=5.0.2"
+      },
+      "peerDependenciesMeta": {
+        "bufferutil": {
+          "optional": true
+        },
+        "utf-8-validate": {
+          "optional": true
+        }
+      }
+    },
+    "node_modules/xml-name-validator": {
+      "version": "5.0.0",
+      "resolved": "https://registry.npmjs.org/xml-name-validator/-/xml-name-validator-5.0.0.tgz",
+      "integrity": "sha512-EvGK8EJ3DhaHfbRlETOWAS5pO9MZITeauHKJyb8wyajUfQUenkIg2MvLDTZ4T/TgIcm3HU0TFBgWWboAZ30UHg==",
+      "dev": true,
+      "license": "Apache-2.0",
+      "engines": {
+        "node": ">=18"
+      }
+    },
+    "node_modules/xmlchars": {
+      "version": "2.2.0",
+      "resolved": "https://registry.npmjs.org/xmlchars/-/xmlchars-2.2.0.tgz",
+      "integrity": "sha512-JZnDKK8B0RCDw84FNdDAIpZK+JuJw+s7Lz8nksI7SIuU3UXJJslUthsi+uWBUYOwPFwW7W7PRLRfUKpxjtjFCw==",
+      "dev": true,
+      "license": "MIT"
+    }
+  }
+}
diff --git a/package.json b/package.json
new file mode 100644
index 0000000..4d71b75
--- /dev/null
+++ b/package.json
@@ -0,0 +1,21 @@
+{
+  "name": "jst-225-clock",
+  "private": true,
+  "type": "module",
+  "engines": {
+    "node": "24.x"
+  },
+  "scripts": {
+    "dev": "vite",
+    "test": "vitest run",
+    "test:watch": "vitest",
+    "typecheck": "tsc --noEmit",
+    "build": "npm run typecheck && vite build"
+  },
+  "devDependencies": {
+    "jsdom": "^26.1.0",
+    "typescript": "^5.8.3",
+    "vite": "^7.0.0",
+    "vitest": "^3.2.4"
+  }
+}
diff --git a/src/clock/clock.test.ts b/src/clock/clock.test.ts
new file mode 100644
index 0000000..8ec1fc0
--- /dev/null
+++ b/src/clock/clock.test.ts
@@ -0,0 +1,27 @@
+import { describe, expect, it } from "vitest";
+
+import { formatClock } from "./clock";
+
+describe("formatClock", () => {
+  it("formats the supplied Sunday fixture with Japanese and English weekday names", () => {
+    expect(formatClock(new Date(2026, 6, 26, 4, 5, 9), "ja-JP")).toEqual({
+      time: "04:05",
+      date: "2026.07.26",
+      weekday: "日曜日 / Sunday",
+      seconds: "09",
+    });
+  });
+
+  it("preserves 23:59 and pads seconds", () => {
+    expect(formatClock(new Date(2026, 11, 31, 23, 59, 3))).toMatchObject({
+      time: "23:59",
+      seconds: "03",
+    });
+  });
+
+  it("uses the date weekday instead of a hard-coded Sunday", () => {
+    expect(formatClock(new Date(2026, 6, 27, 12, 0, 0))).toMatchObject({
+      weekday: "月曜日 / Monday",
+    });
+  });
+});
diff --git a/src/clock/clock.ts b/src/clock/clock.ts
new file mode 100644
index 0000000..84cf0ac
--- /dev/null
+++ b/src/clock/clock.ts
@@ -0,0 +1,22 @@
+export interface ClockSnapshot {
+  time: string;
+  date: string;
+  weekday: string;
+  seconds: string;
+}
+
+const japaneseWeekdays = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
+const englishWeekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
+
+const pad = (value: number) => String(value).padStart(2, "0");
+
+export function formatClock(date: Date, _locale = "ja-JP"): ClockSnapshot {
+  const weekdayIndex = date.getDay();
+
+  return {
+    time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
+    date: `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`,
+    weekday: `${japaneseWeekdays[weekdayIndex]} / ${englishWeekdays[weekdayIndex]}`,
+    seconds: pad(date.getSeconds()),
+  };
+}
diff --git a/src/clock/scheduler.test.ts b/src/clock/scheduler.test.ts
new file mode 100644
index 0000000..a60504c
--- /dev/null
+++ b/src/clock/scheduler.test.ts
@@ -0,0 +1,60 @@
+import { afterEach, describe, expect, it, vi } from "vitest";
+
+import { startAlignedTicker } from "./scheduler";
+
+describe("startAlignedTicker", () => {
+  afterEach(() => {
+    vi.useRealTimers();
+  });
+
+  it("ticks immediately with a fresh Date", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date(2026, 6, 26, 4, 5, 9, 250));
+    const onTick = vi.fn();
+
+    const stop = startAlignedTicker(onTick);
+
+    expect(onTick).toHaveBeenCalledOnce();
+    expect(onTick.mock.calls[0][0]).toEqual(new Date(2026, 6, 26, 4, 5, 9, 250));
+    stop();
+  });
+
+  it("waits until just after the next second boundary", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date(2026, 6, 26, 4, 5, 9, 250));
+    const onTick = vi.fn();
+    const stop = startAlignedTicker(onTick);
+
+    vi.advanceTimersByTime(754);
+    expect(onTick).toHaveBeenCalledOnce();
+    vi.advanceTimersByTime(1);
+    expect(onTick).toHaveBeenCalledTimes(2);
+    expect(onTick.mock.calls[1][0]).toEqual(new Date(2026, 6, 26, 4, 5, 10, 5));
+    stop();
+  });
+
+  it("recomputes later delays from the current time", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date(2026, 6, 26, 4, 5, 9, 250));
+    const onTick = vi.fn();
+    const stop = startAlignedTicker(onTick);
+
+    vi.advanceTimersByTime(1_755);
+
+    expect(onTick).toHaveBeenCalledTimes(3);
+    expect(onTick.mock.calls[2][0]).toEqual(new Date(2026, 6, 26, 4, 5, 11, 5));
+    stop();
+  });
+
+  it("stops future callbacks after cleanup", () => {
+    vi.useFakeTimers();
+    vi.setSystemTime(new Date(2026, 6, 26, 4, 5, 9, 250));
+    const onTick = vi.fn();
+    const stop = startAlignedTicker(onTick);
+
+    stop();
+    vi.advanceTimersByTime(10_000);
+
+    expect(onTick).toHaveBeenCalledOnce();
+  });
+});
diff --git a/src/clock/scheduler.ts b/src/clock/scheduler.ts
new file mode 100644
index 0000000..d830df2
--- /dev/null
+++ b/src/clock/scheduler.ts
@@ -0,0 +1,22 @@
+export function startAlignedTicker(onTick: (date: Date) => void): () => void {
+  let stopped = false;
+  let timeout: ReturnType<typeof setTimeout> | undefined;
+
+  const scheduleNext = () => {
+    const delay = 1000 - (Date.now() % 1000) + 5;
+    timeout = setTimeout(() => {
+      if (stopped) return;
+
+      onTick(new Date());
+      scheduleNext();
+    }, delay);
+  };
+
+  onTick(new Date());
+  scheduleNext();
+
+  return () => {
+    stopped = true;
+    if (timeout !== undefined) clearTimeout(timeout);
+  };
+}
diff --git a/src/main.test.ts b/src/main.test.ts
new file mode 100644
index 0000000..242c1a4
--- /dev/null
+++ b/src/main.test.ts
@@ -0,0 +1,315 @@
+import { beforeEach, describe, expect, it } from "vitest";
+
+import { createApp } from "./main";
+import type { ClockSettings } from "./settings/settings";
+import { SETTINGS_STORAGE_KEY } from "./settings/storage";
+import type { TimeZoneInfo } from "./time-zone/timeZone";
+
+const TOKYO_ZONE: TimeZoneInfo = {
+  id: "Asia/Tokyo",
+  abbreviation: "JST",
+  titleJa: "日本標準時",
+  titleEn: "Japan Standard Time 225",
+};
+
+const OSAKA_ZONE: TimeZoneInfo = {
+  id: "Asia/Osaka",
+  abbreviation: "JOT",
+  titleJa: "大阪標準時",
+  titleEn: "Osaka Standard Time 225",
+};
+
+const SAVED_SETTINGS: ClockSettings = {
+  textScale: 1.2,
+  displayScale: 1.15,
+  panelColor: "#123456",
+  accentColor: "#abcdef",
+  textColor: "#ffffff",
+};
+
+function clockFixture(): HTMLElement {
+  const root = document.createElement("main");
+  root.id = "app";
+  root.setAttribute("aria-busy", "true");
+  root.innerHTML = `
+    <header>
+      <span data-clock-field="title-ja"></span>
+      <span data-clock-field="title-en"></span>
+      <button id="settings-trigger" type="button">設定</button>
+    </header>
+    <section>
+      <output data-clock-field="time"></output>
+      <output data-clock-field="date"></output>
+      <output data-clock-field="weekday"></output>
+      <output data-clock-field="seconds"></output>
+      <output data-clock-field="zone"></output>
+    </section>
+    <p role="status"></p>
+    <dialog id="settings-dialog" hidden>
+      <label for="settings-text-scale">文字サイズ</label>
+      <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" />
+      <label for="settings-display-scale">表示サイズ</label>
+      <input id="settings-display-scale" type="range" min="0.8" max="1.4" step="0.05" />
+      <label for="settings-panel-color">パネル色</label>
+      <input id="settings-panel-color" type="color" />
+      <label for="settings-accent-color">アクセント色</label>
+      <input id="settings-accent-color" type="color" />
+      <label for="settings-text-color">文字色</label>
+      <input id="settings-text-color" type="color" />
+      <button id="settings-fullscreen" type="button">全画面</button>
+      <button id="settings-reset" type="button">リセット</button>
+      <button id="settings-close" type="button">閉じる</button>
+    </dialog>
+  `;
+  document.body.replaceChildren(root);
+  return root;
+}
+
+function field(root: HTMLElement, name: string): HTMLElement {
+  const element = root.querySelector<HTMLElement>(`[data-clock-field="${name}"]`);
+  if (!element) throw new Error(`Missing test fixture field: ${name}`);
+  return element;
+}
+
+function control<T extends HTMLElement>(root: HTMLElement, id: string): T {
+  const element = root.querySelector<T>(`#${id}`);
+  if (!element) throw new Error(`Missing test fixture control: ${id}`);
+  return element;
+}
+
+function memoryStorage(settings: ClockSettings = SAVED_SETTINGS) {
+  let value: string | null = JSON.stringify(settings);
+
+  const storage: Storage = {
+    get length() {
+      return value === null ? 0 : 1;
+    },
+    clear() {
+      value = null;
+    },
+    getItem(key) {
+      return key === SETTINGS_STORAGE_KEY ? value : null;
+    },
+    key(index) {
+      return index === 0 && value !== null ? SETTINGS_STORAGE_KEY : null;
+    },
+    removeItem(key) {
+      if (key === SETTINGS_STORAGE_KEY) value = null;
+    },
+    setItem(key, nextValue) {
+      if (key === SETTINGS_STORAGE_KEY) value = nextValue;
+    },
+  };
+
+  return {
+    storage,
+    savedSettings: () => value === null ? null : JSON.parse(value) as ClockSettings,
+  };
+}
+
+function setup(options: {
+  initialDate?: Date;
+  resolveZone?: (date: Date) => TimeZoneInfo;
+} = {}) {
+  const root = clockFixture();
+  const persisted = memoryStorage();
+  let currentDate = options.initialDate ?? new Date(2026, 6, 26, 14, 35, 42);
+  let tick: ((date: Date) => void) | undefined;
+  let tickerCleanupCount = 0;
+  const resolveZone = options.resolveZone ?? (() => TOKYO_ZONE);
+  const cleanup = createApp({
+    root,
+    storage: persisted.storage,
+    now: () => currentDate,
+    startTicker: (onTick) => {
+      tick = onTick;
+      return () => {
+        tickerCleanupCount += 1;
+      };
+    },
+    resolveZone,
+    document,
+  });
+
+  return {
+    root,
+    cleanup,
+    persisted,
+    tick: (date: Date) => {
+      if (!tick) throw new Error("Ticker callback was not captured");
+      tick(date);
+    },
+    setNow: (date: Date) => {
+      currentDate = date;
+    },
+    tickerCleanupCount: () => tickerCleanupCount,
+  };
+}
+
+beforeEach(() => {
+  document.body.replaceChildren();
+});
+
+describe("createApp", () => {
+  it("loads saved settings before the initial render and wires live settings changes", () => {
+    const root = clockFixture();
+    const persisted = memoryStorage();
+    const time = field(root, "time");
+    const textContent = Object.getOwnPropertyDescriptor(Node.prototype, "textContent");
+    let themeAtFirstRender: string | null = null;
+
+    if (!textContent?.get || !textContent.set) throw new Error("Node.textContent is unavailable");
+    Object.defineProperty(time, "textContent", {
+      configurable: true,
+      get() {
+        return textContent.get?.call(this) as string | null;
+      },
+      set(value: string | null) {
+        themeAtFirstRender ??= root.style.getPropertyValue("--panel-color");
+        textContent.set?.call(this, value);
+      },
+    });
+
+    const cleanup = createApp({
+      root,
+      storage: persisted.storage,
+      now: () => new Date(2026, 6, 26, 14, 35, 42),
+      startTicker: () => () => undefined,
+      resolveZone: () => TOKYO_ZONE,
+      document,
+    });
+
+    expect(themeAtFirstRender).toBe("#123456");
+    expect(root.style.getPropertyValue("--text-scale")).toBe("1.2");
+    expect(field(root, "title-ja").textContent).toBe("日本標準時");
+    expect(field(root, "title-en").textContent).toBe("Japan Standard Time 225");
+    expect(field(root, "time").textContent).toBe("14:35");
+    expect(field(root, "date").textContent).toBe("2026.07.26");
+    expect(field(root, "weekday").textContent).toBe("日曜日 / Sunday");
+    expect(field(root, "seconds").textContent).toBe("42");
+    expect(field(root, "zone").textContent).toContain("Asia/Tokyo");
+    expect(root.hasAttribute("aria-busy")).toBe(false);
+
+    const trigger = control<HTMLButtonElement>(root, "settings-trigger");
+    const dialog = control<HTMLDialogElement>(root, "settings-dialog");
+    trigger.click();
+    expect(dialog.hidden).toBe(false);
+    expect(control<HTMLInputElement>(root, "settings-text-scale").value).toBe("1.2");
+
+    const accent = control<HTMLInputElement>(root, "settings-accent-color");
+    accent.value = "#654321";
+    accent.dispatchEvent(new Event("input", { bubbles: true }));
+
+    expect(root.style.getPropertyValue("--accent-color")).toBe("#654321");
+    expect(persisted.savedSettings()).toEqual({
+      ...SAVED_SETTINGS,
+      accentColor: "#654321",
+    });
+
+    cleanup();
+  });
+
+  it("refreshes the date, weekday, and zone when a ticker date crosses midnight", () => {
+    let zoneResolutions = 0;
+    const app = setup({
+      resolveZone: () => {
+        zoneResolutions += 1;
+        return zoneResolutions === 1 ? TOKYO_ZONE : OSAKA_ZONE;
+      },
+    });
+
+    app.tick(new Date(2026, 6, 26, 23, 59, 59));
+    expect(zoneResolutions).toBe(1);
+
+    app.tick(new Date(2026, 6, 27, 0, 0, 1));
+
+    expect(field(app.root, "date").textContent).toBe("2026.07.27");
+    expect(field(app.root, "weekday").textContent).toBe("月曜日 / Monday");
+    expect(field(app.root, "zone").textContent).toContain("Asia/Osaka");
+    expect(zoneResolutions).toBe(2);
+
+    app.cleanup();
+  });
+
+  it("re-detects the zone and renders fresh time when the document becomes visible on the same date", () => {
+    let visible = false;
+    let zoneResolutions = 0;
+    Object.defineProperty(document, "visibilityState", {
+      configurable: true,
+      get: () => visible ? "visible" : "hidden",
+    });
+    const app = setup({
+      resolveZone: () => {
+        zoneResolutions += 1;
+        return zoneResolutions === 1 ? TOKYO_ZONE : OSAKA_ZONE;
+      },
+    });
+
+    app.setNow(new Date(2026, 6, 26, 18, 10, 11));
+    visible = true;
+    document.dispatchEvent(new Event("visibilitychange"));
+
+    expect(field(app.root, "time").textContent).toBe("18:10");
+    expect(field(app.root, "date").textContent).toBe("2026.07.26");
+    expect(field(app.root, "weekday").textContent).toBe("日曜日 / Sunday");
+    expect(field(app.root, "seconds").textContent).toBe("11");
+    expect(field(app.root, "zone").textContent).toContain("Asia/Osaka");
+    expect(field(app.root, "title-ja").textContent).toBe("大阪標準時");
+    expect(zoneResolutions).toBe(2);
+
+    app.cleanup();
+  });
+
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
+  it("cleans up the ticker, dialog, and visibility listener and ignores late callbacks", () => {
+    let visible = true;
+    Object.defineProperty(document, "visibilityState", {
+      configurable: true,
+      get: () => visible ? "visible" : "hidden",
+    });
+    const app = setup();
+    const trigger = control<HTMLButtonElement>(app.root, "settings-trigger");
+    const dialog = control<HTMLDialogElement>(app.root, "settings-dialog");
+    const timeBeforeCleanup = field(app.root, "time").textContent;
+
+    app.cleanup();
+    app.cleanup();
+    expect(app.tickerCleanupCount()).toBe(1);
+
+    trigger.click();
+    expect(dialog.hidden).toBe(true);
+
+    app.tick(new Date(2026, 6, 27, 4, 5, 6));
+    app.setNow(new Date(2026, 6, 28, 7, 8, 9));
+    visible = true;
+    document.dispatchEvent(new Event("visibilitychange"));
+
+    expect(field(app.root, "time").textContent).toBe(timeBeforeCleanup);
+  });
+});
diff --git a/src/main.ts b/src/main.ts
new file mode 100644
index 0000000..cb02856
--- /dev/null
+++ b/src/main.ts
@@ -0,0 +1,133 @@
+import "./styles.css";
+
+import { formatClock } from "./clock/clock";
+import { startAlignedTicker } from "./clock/scheduler";
+import { validateSettings } from "./settings/settings";
+import { loadSettings, saveSettings } from "./settings/storage";
+import { resolveTimeZone, type TimeZoneInfo } from "./time-zone/timeZone";
+import { createClockView } from "./ui/clockView";
+import { createSettingsDialog } from "./ui/settingsDialog";
+import { applyTheme } from "./ui/theme";
+
+export interface AppDependencies {
+  root: HTMLElement;
+  storage: Storage;
+  now?: () => Date;
+  startTicker?: (onTick: (date: Date) => void) => () => void;
+  resolveZone?: (date: Date) => TimeZoneInfo;
+  document?: Document;
+}
+
+function requiredElement<T extends HTMLElement>(root: HTMLElement, selector: string): T {
+  const element = root.querySelector<T>(selector);
+  if (!element) throw new Error(`Missing required application hook: ${selector}`);
+  return element;
+}
+
+function localDateKey(date: Date): string {
+  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
+}
+
+export function createApp(dependencies: AppDependencies): () => void {
+  const {
+    root,
+    storage,
+    now = () => new Date(),
+    startTicker = startAlignedTicker,
+    resolveZone = resolveTimeZone,
+    document: appDocument = document,
+  } = dependencies;
+  const settings = loadSettings(storage);
+
+  applyTheme(root, settings);
+
+  const view = createClockView(root);
+  let active = true;
+  const settingsDialog = createSettingsDialog({
+    trigger: requiredElement(root, "#settings-trigger"),
+    dialog: requiredElement(root, "#settings-dialog"),
+    initialSettings: settings,
+    onChange(nextSettings) {
+      if (!active) return;
+      const validated = validateSettings(nextSettings);
+      applyTheme(root, validated);
+      saveSettings(storage, validated);
+    },
+    onStatus(message) {
+      if (active) view.setStatus(message);
+    },
+  });
+  let renderedDateKey: string | undefined;
+  let zone: TimeZoneInfo | undefined;
+
+  const render = (date: Date) => {
+    if (!active) return;
+
+    const dateKey = localDateKey(date);
+    if (!zone || dateKey !== renderedDateKey) {
+      zone = resolveZone(date);
+      renderedDateKey = dateKey;
+    }
+
+    view.render(formatClock(date), zone);
+    root.removeAttribute("aria-busy");
+  };
+  const handleVisibilityChange = () => {
+    if (appDocument.visibilityState === "visible") {
+      zone = undefined;
+      render(now());
+    }
+  };
+
+  render(now());
+  appDocument.addEventListener("visibilitychange", handleVisibilityChange);
+  const stopTicker = startTicker(render);
+
+  return () => {
+    if (!active) return;
+    active = false;
+    stopTicker();
+    settingsDialog.destroy();
+    appDocument.removeEventListener("visibilitychange", handleVisibilityChange);
+  };
+}
+
+function unavailableStorage(): Storage {
+  return {
+    length: 0,
+    clear() {},
+    getItem() {
+      return null;
+    },
+    key() {
+      return null;
+    },
+    removeItem() {},
+    setItem() {},
+  };
+}
+
+function browserStorage(): Storage {
+  try {
+    return window.localStorage;
+  } catch {
+    return unavailableStorage();
+  }
+}
+
+function startBrowserApp(): void {
+  const root = document.querySelector<HTMLElement>("#app");
+  if (!root) throw new Error("時計アプリの表示領域が見つかりません");
+
+  createApp({
+    root,
+    storage: browserStorage(),
+    document,
+  });
+}
+
+const isVitest = (globalThis as {
+  process?: { env?: { VITEST?: string } };
+}).process?.env?.VITEST === "true";
+
+if (!isVitest) startBrowserApp();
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
diff --git a/src/smoke.test.ts b/src/smoke.test.ts
new file mode 100644
index 0000000..09a8447
--- /dev/null
+++ b/src/smoke.test.ts
@@ -0,0 +1,21 @@
+import { readFileSync } from "node:fs";
+import { resolve } from "node:path";
+import { describe, expect, it } from "vitest";
+
+describe("project harness", () => {
+  it("runs TypeScript tests", () => {
+    expect(2 + 2).toBe(4);
+  });
+});
+
+describe("HTML entry point", () => {
+  it("provides the semantic clock mount without malformed tag text", () => {
+    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
+
+    expect(html).toContain('<main id="app">');
+    expect(html).toContain('data-clock-field="time"');
+    expect(html).toContain('id="settings-trigger"');
+    expect(html).toContain('<dialog id="settings-dialog"');
+    expect(html).not.toMatch(/(?<!<)\/main>/);
+  });
+});
diff --git a/src/styles.css b/src/styles.css
new file mode 100644
index 0000000..d17b232
--- /dev/null
+++ b/src/styles.css
@@ -0,0 +1,313 @@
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
+  color: var(--text-color);
+  padding: max(1rem, env(safe-area-inset-top)) max(1rem, env(safe-area-inset-right)) max(1rem, env(safe-area-inset-bottom)) max(1rem, env(safe-area-inset-left));
+}
+
+.clock-board {
+  inline-size: min(100%, 72rem);
+  overflow: hidden;
+  color: var(--text-color);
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
+  color: #f7ffff;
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
+  color: var(--text-color);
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
+.settings-dialog {
+  inline-size: min(calc(100% - 2rem), 34rem);
+  max-block-size: calc(100dvh - 2rem);
+  margin: auto;
+  overflow: auto;
+  border: 0;
+  border-radius: 1rem;
+  padding: clamp(1.25rem, 4vw, 2rem);
+  color: #07101f;
+  background: #f7ffff;
+  box-shadow: 0 1.25rem 4rem rgb(0 0 0 / 48%);
+}
+
+.settings-dialog:not([open]):not([hidden]) { display: block; }
+.settings-dialog::backdrop { background: rgb(0 8 24 / 72%); }
+
+.settings-dialog h2,
+.settings-dialog__description { margin: 0; }
+
+.settings-dialog h2 {
+  font-size: 1.35rem;
+  line-height: 1.3;
+}
+
+.settings-dialog__description {
+  margin-top: 0.5rem;
+  color: #243b53;
+  font-size: 0.95rem;
+  line-height: 1.55;
+}
+
+.settings-dialog__fields {
+  display: grid;
+  gap: 1rem;
+  margin-top: 1.5rem;
+}
+
+.settings-field {
+  display: grid;
+  gap: 0.45rem;
+}
+
+.settings-field label {
+  font-size: 1rem;
+  font-weight: 750;
+  line-height: 1.35;
+}
+
+.settings-field input {
+  inline-size: 100%;
+  min-block-size: 2.75rem;
+  accent-color: #075bdb;
+}
+
+.settings-field input[type="color"] {
+  border: 1px solid #5c7288;
+  border-radius: 0.5rem;
+  padding: 0.2rem;
+  background: #ffffff;
+  cursor: pointer;
+}
+
+.settings-dialog__actions {
+  display: grid;
+  grid-template-columns: repeat(2, minmax(0, 1fr));
+  gap: 0.65rem;
+  margin-top: 1.5rem;
+}
+
+.settings-dialog__actions button {
+  min-block-size: 2.75rem;
+  border: 1px solid #075bdb;
+  border-radius: 0.55rem;
+  padding: 0.55rem 0.8rem;
+  color: #07101f;
+  background: #e5efff;
+  font-weight: 750;
+  cursor: pointer;
+}
+
+.settings-dialog__actions #settings-close {
+  color: #ffffff;
+  background: #075bdb;
+}
+
+.settings-dialog :is(button, input):focus-visible {
+  outline: 3px solid #07101f;
+  outline-offset: 3px;
+}
+
+@media (max-width: 760px) {
+  .clock-row { grid-template-columns: 1fr; gap: 0.45rem; }
+  .clock-row dd { text-align: left; }
+  .settings-dialog__actions { grid-template-columns: 1fr; }
+}
+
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
+@media (prefers-reduced-motion: reduce) {
+  *, *::before, *::after {
+    scroll-behavior: auto !important;
+    transition-duration: 0.01ms !important;
+    animation-duration: 0.01ms !important;
+    animation-iteration-count: 1 !important;
+  }
+}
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
diff --git a/src/time-zone/timeZone.test.ts b/src/time-zone/timeZone.test.ts
new file mode 100644
index 0000000..09ce83d
--- /dev/null
+++ b/src/time-zone/timeZone.test.ts
@@ -0,0 +1,49 @@
+import { describe, expect, it } from "vitest";
+
+import { resolveTimeZone } from "./timeZone";
+
+describe("resolveTimeZone", () => {
+  const winterDate = new Date("2026-01-15T12:00:00.000Z");
+  const summerDate = new Date("2026-07-15T12:00:00.000Z");
+
+  it("presents Tokyo as Japan Standard Time 225", () => {
+    expect(resolveTimeZone(winterDate, "Asia/Tokyo", "en-US")).toMatchObject({
+      id: "Asia/Tokyo",
+      abbreviation: "JST",
+      titleJa: "日本標準時",
+      titleEn: "Japan Standard Time 225",
+    });
+  });
+
+  it("uses JST for Tokyo even when the locale supplies a UTC offset", () => {
+    expect(resolveTimeZone(winterDate, "Asia/Tokyo", "fr-FR").abbreviation).toBe("JST");
+  });
+
+  it("presents non-Tokyo zones as local time and preserves their winter abbreviation", () => {
+    expect(resolveTimeZone(winterDate, "America/New_York", "en-US")).toMatchObject({
+      id: "America/New_York",
+      abbreviation: "EST",
+      titleJa: "現地時刻",
+      titleEn: "Local Time 225",
+    });
+  });
+
+  it("uses the daylight-saving abbreviation for a summer New York date", () => {
+    expect(resolveTimeZone(summerDate, "America/New_York", "en-US").abbreviation).toBe("EDT");
+  });
+
+  it("uses the device IANA time zone when no zone is supplied", () => {
+    const deviceZone = Intl.DateTimeFormat().resolvedOptions().timeZone;
+
+    expect(resolveTimeZone(winterDate, undefined, "en-US").id).toBe(deviceZone);
+  });
+
+  it("falls back when the requested zone is invalid", () => {
+    expect(resolveTimeZone(winterDate, "Not/A_Zone", "en-US")).toEqual({
+      id: "Local",
+      abbreviation: "Local",
+      titleJa: "現地時刻",
+      titleEn: "Local Time 225",
+    });
+  });
+});
diff --git a/src/time-zone/timeZone.ts b/src/time-zone/timeZone.ts
new file mode 100644
index 0000000..1420c24
--- /dev/null
+++ b/src/time-zone/timeZone.ts
@@ -0,0 +1,56 @@
+export interface TimeZoneInfo {
+  id: string;
+  abbreviation: string;
+  titleJa: string;
+  titleEn: string;
+}
+
+const localTimeFallback: TimeZoneInfo = {
+  id: "Local",
+  abbreviation: "Local",
+  titleJa: "現地時刻",
+  titleEn: "Local Time 225",
+};
+
+export function resolveTimeZone(
+  date: Date,
+  zoneId?: string,
+  locale?: string,
+): TimeZoneInfo {
+  try {
+    const id = zoneId ?? Intl.DateTimeFormat().resolvedOptions().timeZone;
+
+    if (!id) {
+      return localTimeFallback;
+    }
+
+    const abbreviation = Intl.DateTimeFormat(locale, {
+      timeZone: id,
+      timeZoneName: "short",
+    })
+      .formatToParts(date)
+      .find((part) => part.type === "timeZoneName")?.value;
+
+    if (!abbreviation) {
+      return localTimeFallback;
+    }
+
+    if (id === "Asia/Tokyo") {
+      return {
+        id,
+        abbreviation: "JST",
+        titleJa: "日本標準時",
+        titleEn: "Japan Standard Time 225",
+      };
+    }
+
+    return {
+      id,
+      abbreviation,
+      titleJa: "現地時刻",
+      titleEn: "Local Time 225",
+    };
+  } catch {
+    return localTimeFallback;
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
diff --git a/src/ui/settingsDialog.test.ts b/src/ui/settingsDialog.test.ts
new file mode 100644
index 0000000..2f0137a
--- /dev/null
+++ b/src/ui/settingsDialog.test.ts
@@ -0,0 +1,225 @@
+import { readFileSync } from "node:fs";
+import { resolve } from "node:path";
+import { describe, expect, it, vi } from "vitest";
+
+import { DEFAULT_SETTINGS } from "../settings/settings";
+import { hasMinimumContrast } from "./theme";
+import { createSettingsDialog } from "./settingsDialog";
+
+const FULLSCREEN_FAILURE_MESSAGE = "フルスクリーンに切り替えられませんでした";
+
+function createFixture() {
+  document.body.innerHTML = `
+    <button id="settings-trigger" type="button">設定</button>
+    <button id="background-action" type="button">背景の操作</button>
+    <dialog id="settings-dialog" hidden>
+      <h2 id="settings-dialog-title">表示設定</h2>
+      <label for="settings-text-scale">文字サイズ</label>
+      <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" />
+      <label for="settings-display-scale">表示サイズ</label>
+      <input id="settings-display-scale" type="range" min="0.8" max="1.4" step="0.05" />
+      <label for="settings-panel-color">青いパネルの色</label>
+      <input id="settings-panel-color" type="color" />
+      <label for="settings-accent-color">赤いアクセントの色</label>
+      <input id="settings-accent-color" type="color" />
+      <label for="settings-text-color">文字色</label>
+      <input id="settings-text-color" type="color" />
+      <button id="settings-fullscreen" type="button">全画面表示</button>
+      <button id="settings-reset" type="button">初期設定に戻す</button>
+      <button id="settings-close" type="button">閉じる</button>
+    </dialog>
+  `;
+
+  const trigger = document.querySelector<HTMLButtonElement>("#settings-trigger");
+  const dialog = document.querySelector<HTMLDialogElement>("#settings-dialog");
+  if (!trigger || !dialog) throw new Error("Fixture is incomplete");
+
+  return { trigger, dialog };
+}
+
+function setup() {
+  const { trigger, dialog } = createFixture();
+  const onChange = vi.fn();
+  const onStatus = vi.fn();
+  const controller = createSettingsDialog({
+    trigger,
+    dialog,
+    initialSettings: { ...DEFAULT_SETTINGS, textScale: 1.1 },
+    onChange,
+    onStatus,
+  });
+
+  return { trigger, dialog, onChange, onStatus, controller };
+}
+
+function control<T extends HTMLElement>(id: string): T {
+  const element = document.querySelector<T>(`#${id}`);
+  if (!element) throw new Error(`Missing control: ${id}`);
+  return element;
+}
+
+describe("createSettingsDialog", () => {
+  it("opens from the gear trigger and focuses the first control", () => {
+    const { trigger, dialog } = setup();
+
+    trigger.click();
+
+    expect(dialog.hidden).toBe(false);
+    expect(document.activeElement).toBe(control("settings-text-scale"));
+  });
+
+  it("previews validated settings when a control changes", () => {
+    const { controller, onChange } = setup();
+    controller.open();
+    const textScale = control<HTMLInputElement>("settings-text-scale");
+    const panelColor = control<HTMLInputElement>("settings-panel-color");
+
+    textScale.value = "1.25";
+    textScale.dispatchEvent(new Event("input", { bubbles: true }));
+    panelColor.value = "#abcdef";
+    panelColor.dispatchEvent(new Event("input", { bubbles: true }));
+
+    expect(onChange).toHaveBeenLastCalledWith({
+      ...DEFAULT_SETTINGS,
+      textScale: 1.25,
+      panelColor: "#abcdef",
+    });
+  });
+
+  it("restores defaults and refreshes every control", () => {
+    const { controller, onChange } = setup();
+    controller.open();
+
+    control<HTMLButtonElement>("settings-reset").click();
+
+    expect(onChange).toHaveBeenLastCalledWith(DEFAULT_SETTINGS);
+    expect(control<HTMLInputElement>("settings-text-scale").value).toBe("1");
+    expect(control<HTMLInputElement>("settings-display-scale").value).toBe("1");
+    expect(control<HTMLInputElement>("settings-panel-color").value).toBe("#0669f5");
+    expect(control<HTMLInputElement>("settings-accent-color").value).toBe("#ed354e");
+    expect(control<HTMLInputElement>("settings-text-color").value).toBe("#f7ffff");
+  });
+
+  it("closes on Escape and restores focus to the gear trigger", () => {
+    const { controller, dialog, trigger } = setup();
+    controller.open();
+
+    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
+
+    expect(dialog.hidden).toBe(true);
+    expect(document.activeElement).toBe(trigger);
+  });
+
+  it("keeps Tab and Shift+Tab focus within the modal", () => {
+    const { controller, dialog } = setup();
+    controller.open();
+    const first = control<HTMLInputElement>("settings-text-scale");
+    const last = control<HTMLButtonElement>("settings-close");
+
+    last.focus();
+    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
+    expect(document.activeElement).toBe(first);
+
+    first.focus();
+    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
+    expect(document.activeElement).toBe(last);
+  });
+
+  it("returns programmatic background focus to the modal while the fallback is open", () => {
+    const { controller } = setup();
+    controller.open();
+
+    control<HTMLButtonElement>("background-action").focus();
+
+    expect(document.activeElement).toBe(control("settings-text-scale"));
+  });
+
+  it("removes all listeners when destroyed", () => {
+    const { controller, trigger, dialog, onChange } = setup();
+    controller.destroy();
+
+    trigger.click();
+    control<HTMLInputElement>("settings-text-scale").dispatchEvent(new Event("input", { bubbles: true }));
+    dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
+
+    expect(dialog.hidden).toBe(true);
+    expect(onChange).not.toHaveBeenCalled();
+  });
+
+  it("hides an open fallback dialog and restores trigger focus when destroyed", () => {
+    const { controller, dialog, trigger } = setup();
+    controller.open();
+
+    controller.destroy();
+
+    expect(dialog.hidden).toBe(true);
+    expect(document.activeElement).toBe(trigger);
+  });
+
+  it("enters full-screen when the document is not full-screen", async () => {
+    const { controller } = setup();
+    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
+    Object.defineProperty(document.documentElement, "requestFullscreen", { configurable: true, value: requestFullscreen });
+    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
+
+    controller.open();
+    control<HTMLButtonElement>("settings-fullscreen").click();
+    await Promise.resolve();
+
+    expect(requestFullscreen).toHaveBeenCalledOnce();
+  });
+
+  it("exits full-screen when the document is already full-screen", async () => {
+    const { controller } = setup();
+    const exitFullscreen = vi.fn().mockResolvedValue(undefined);
+    Object.defineProperty(document, "exitFullscreen", { configurable: true, value: exitFullscreen });
+    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: document.documentElement });
+
+    controller.open();
+    control<HTMLButtonElement>("settings-fullscreen").click();
+    await Promise.resolve();
+
+    expect(exitFullscreen).toHaveBeenCalledOnce();
+  });
+
+  it("reports a full-screen rejection without closing the dialog", async () => {
+    const { controller, dialog, onStatus } = setup();
+    Object.defineProperty(document.documentElement, "requestFullscreen", {
+      configurable: true,
+      value: vi.fn().mockRejectedValue(new Error("Denied")),
+    });
+    Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
+
+    controller.open();
+    control<HTMLButtonElement>("settings-fullscreen").click();
+    await Promise.resolve();
+    await Promise.resolve();
+
+    expect(onStatus).toHaveBeenCalledWith(FULLSCREEN_FAILURE_MESSAGE);
+    expect(dialog.hidden).toBe(false);
+  });
+});
+
+describe("settings dialog visual defaults", () => {
+  it("uses normal-size foreground and background colours with at least 4.5:1 contrast", () => {
+    expect(hasMinimumContrast("#07101f", "#f7ffff", 4.5)).toBe(true);
+  });
+});
+
+describe("settings dialog HTML shell", () => {
+  it("provides Japanese labels for every settings control", () => {
+    const html = readFileSync(resolve(process.cwd(), "index.html"), "utf8");
+
+    expect(html).toContain('aria-labelledby="settings-dialog-title"');
+    expect(html).toContain('id="settings-text-scale"');
+    expect(html).toContain('id="settings-display-scale"');
+    expect(html).toContain('id="settings-panel-color"');
+    expect(html).toContain('id="settings-accent-color"');
+    expect(html).toContain('id="settings-text-color"');
+    expect(html).toContain('id="settings-fullscreen"');
+    expect(html).toContain('id="settings-reset"');
+    expect(html).toContain('id="settings-close"');
+    expect(html).toContain("文字サイズ");
+    expect(html).toContain("全画面表示");
+  });
+});
diff --git a/src/ui/settingsDialog.ts b/src/ui/settingsDialog.ts
new file mode 100644
index 0000000..5726f34
--- /dev/null
+++ b/src/ui/settingsDialog.ts
@@ -0,0 +1,214 @@
+import { DEFAULT_SETTINGS, validateSettings, type ClockSettings } from "../settings/settings";
+
+export interface SettingsDialogOptions {
+  trigger: HTMLButtonElement;
+  dialog: HTMLDialogElement;
+  initialSettings: ClockSettings;
+  onChange: (settings: ClockSettings) => void;
+  onStatus: (message: string) => void;
+}
+
+export interface SettingsDialogController {
+  open(): void;
+  close(): void;
+  destroy(): void;
+}
+
+const FULLSCREEN_FAILURE_MESSAGE = "フルスクリーンに切り替えられませんでした";
+
+interface DialogControls {
+  textScale: HTMLInputElement;
+  displayScale: HTMLInputElement;
+  panelColor: HTMLInputElement;
+  accentColor: HTMLInputElement;
+  textColor: HTMLInputElement;
+  fullscreen: HTMLButtonElement;
+  reset: HTMLButtonElement;
+  close: HTMLButtonElement;
+}
+
+function requiredElement<T extends HTMLElement>(dialog: HTMLDialogElement, selector: string): T {
+  const element = dialog.querySelector<T>(selector);
+  if (!element) throw new Error(`Missing required settings dialog control: ${selector}`);
+  return element;
+}
+
+function getControls(dialog: HTMLDialogElement): DialogControls {
+  return {
+    textScale: requiredElement(dialog, "#settings-text-scale"),
+    displayScale: requiredElement(dialog, "#settings-display-scale"),
+    panelColor: requiredElement(dialog, "#settings-panel-color"),
+    accentColor: requiredElement(dialog, "#settings-accent-color"),
+    textColor: requiredElement(dialog, "#settings-text-color"),
+    fullscreen: requiredElement(dialog, "#settings-fullscreen"),
+    reset: requiredElement(dialog, "#settings-reset"),
+    close: requiredElement(dialog, "#settings-close"),
+  };
+}
+
+function focusableElements(dialog: HTMLDialogElement): HTMLElement[] {
+  return Array.from(dialog.querySelectorAll<HTMLElement>(
+    'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
+  ));
+}
+
+export function createSettingsDialog(options: SettingsDialogOptions): SettingsDialogController {
+  const { trigger, dialog, onChange, onStatus } = options;
+  const controls = getControls(dialog);
+  let settings = validateSettings(options.initialSettings);
+  let isOpen = false;
+  let destroyed = false;
+
+  const syncControls = () => {
+    controls.textScale.value = String(settings.textScale);
+    controls.displayScale.value = String(settings.displayScale);
+    controls.panelColor.value = settings.panelColor;
+    controls.accentColor.value = settings.accentColor;
+    controls.textColor.value = settings.textColor;
+  };
+
+  const preview = () => {
+    settings = validateSettings({
+      textScale: Number(controls.textScale.value),
+      displayScale: Number(controls.displayScale.value),
+      panelColor: controls.panelColor.value,
+      accentColor: controls.accentColor.value,
+      textColor: controls.textColor.value,
+    });
+    syncControls();
+    onChange(settings);
+  };
+
+  const finishClose = () => {
+    if (!isOpen) return;
+    isOpen = false;
+    document.removeEventListener("focusin", handleFocusin);
+    dialog.hidden = true;
+    trigger.focus();
+  };
+
+  const open = () => {
+    if (destroyed || isOpen) return;
+    isOpen = true;
+    syncControls();
+    dialog.hidden = false;
+
+    if (typeof dialog.showModal === "function") {
+      try {
+        dialog.showModal();
+      } catch {
+        // A native dialog can reject showModal when its document is inactive.
+        // The hidden fallback keeps settings available without interrupting the clock.
+      }
+    }
+
+    document.addEventListener("focusin", handleFocusin);
+    controls.textScale.focus();
+  };
+
+  const close = () => {
+    if (destroyed || !isOpen) return;
+
+    if (typeof dialog.close === "function" && dialog.open) {
+      dialog.close();
+      if (!dialog.open) finishClose();
+      return;
+    }
+
+    finishClose();
+  };
+
+  const handleTriggerClick = () => open();
+  const handleInput = () => preview();
+  const handleReset = () => {
+    settings = { ...DEFAULT_SETTINGS };
+    syncControls();
+    onChange(settings);
+  };
+  const handleCloseClick = () => close();
+  const handleNativeClose = () => finishClose();
+  const handleCancel = (event: Event) => {
+    event.preventDefault();
+    close();
+  };
+  const handleKeydown = (event: KeyboardEvent) => {
+    if (!isOpen) return;
+
+    if (event.key === "Escape") {
+      event.preventDefault();
+      close();
+      return;
+    }
+
+    if (event.key !== "Tab") return;
+    const focusable = focusableElements(dialog);
+    if (focusable.length === 0) return;
+
+    const first = focusable[0];
+    const last = focusable[focusable.length - 1];
+    if (event.shiftKey && document.activeElement === first) {
+      event.preventDefault();
+      last.focus();
+    } else if (!event.shiftKey && document.activeElement === last) {
+      event.preventDefault();
+      first.focus();
+    }
+  };
+  const handleFocusin = (event: FocusEvent) => {
+    if (!isOpen || dialog.contains(event.target as Node | null)) return;
+    controls.textScale.focus();
+  };
+  const handleFullscreen = () => {
+    const fullscreenDocument = document as Document & {
+      exitFullscreen?: () => Promise<void>;
+    };
+    const root = document.documentElement as HTMLElement & {
+      requestFullscreen?: () => Promise<void>;
+    };
+
+    const action = document.fullscreenElement
+      ? fullscreenDocument.exitFullscreen?.()
+      : root.requestFullscreen?.();
+
+    if (!action) {
+      onStatus(FULLSCREEN_FAILURE_MESSAGE);
+      return;
+    }
+
+    void Promise.resolve(action).catch(() => onStatus(FULLSCREEN_FAILURE_MESSAGE));
+  };
+
+  trigger.addEventListener("click", handleTriggerClick);
+  for (const input of [controls.textScale, controls.displayScale, controls.panelColor, controls.accentColor, controls.textColor]) {
+    input.addEventListener("input", handleInput);
+  }
+  controls.reset.addEventListener("click", handleReset);
+  controls.close.addEventListener("click", handleCloseClick);
+  controls.fullscreen.addEventListener("click", handleFullscreen);
+  dialog.addEventListener("keydown", handleKeydown);
+  dialog.addEventListener("cancel", handleCancel);
+  dialog.addEventListener("close", handleNativeClose);
+
+  syncControls();
+
+  return {
+    open,
+    close,
+    destroy() {
+      if (destroyed) return;
+      close();
+      destroyed = true;
+      trigger.removeEventListener("click", handleTriggerClick);
+      for (const input of [controls.textScale, controls.displayScale, controls.panelColor, controls.accentColor, controls.textColor]) {
+        input.removeEventListener("input", handleInput);
+      }
+      controls.reset.removeEventListener("click", handleReset);
+      controls.close.removeEventListener("click", handleCloseClick);
+      controls.fullscreen.removeEventListener("click", handleFullscreen);
+      dialog.removeEventListener("keydown", handleKeydown);
+      dialog.removeEventListener("cancel", handleCancel);
+      dialog.removeEventListener("close", handleNativeClose);
+      document.removeEventListener("focusin", handleFocusin);
+    },
+  };
+}
diff --git a/src/ui/theme.test.ts b/src/ui/theme.test.ts
new file mode 100644
index 0000000..4e392b0
--- /dev/null
+++ b/src/ui/theme.test.ts
@@ -0,0 +1,70 @@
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
+  it("chooses white when it has the strongest minimum contrast across dark display backgrounds", () => {
+    const root = document.createElement("main");
+
+    applyTheme(root, {
+      ...DEFAULT_SETTINGS,
+      panelColor: "#000000",
+      accentColor: "#111111",
+      textColor: "#222222",
+    });
+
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
index 0000000..fabf473
--- /dev/null
+++ b/src/ui/theme.ts
@@ -0,0 +1,58 @@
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
diff --git a/tsconfig.json b/tsconfig.json
new file mode 100644
index 0000000..d79b456
--- /dev/null
+++ b/tsconfig.json
@@ -0,0 +1,17 @@
+{
+  "compilerOptions": {
+    "target": "ES2022",
+    "useDefineForClassFields": true,
+    "module": "ESNext",
+    "lib": ["ES2022", "DOM", "DOM.Iterable"],
+    "skipLibCheck": true,
+    "moduleResolution": "Bundler",
+    "allowImportingTsExtensions": true,
+    "verbatimModuleSyntax": true,
+    "moduleDetection": "force",
+    "noEmit": true,
+    "strict": true,
+    "types": ["vitest/globals"]
+  },
+  "include": ["src", "vite.config.ts"]
+}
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
new file mode 100644
index 0000000..e92266f
--- /dev/null
+++ b/vite.config.ts
@@ -0,0 +1,15 @@
+import { defineConfig } from "vite";
+
+export function resolveBasePath(envValue?: string): string {
+  if (!envValue) return "./";
+
+  return `/${envValue.replace(/^\/+|\/+$/g, "")}/`;
+}
+
+export default defineConfig({
+  base: resolveBasePath(process.env.VITE_BASE_PATH),
+  test: {
+    environment: "jsdom",
+    exclude: ["**/node_modules/**", "**/dist/**"],
+  },
+});
```
