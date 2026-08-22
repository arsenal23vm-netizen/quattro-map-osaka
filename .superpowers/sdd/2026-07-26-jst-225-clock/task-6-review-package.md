# Task 6 Review Package
## Commits
```
a5f566a feat: add accessible clock settings
```
## Diff stat
```
 index.html                    |  32 ++++++-
 src/styles.css                |  91 +++++++++++++++++++
 src/ui/settingsDialog.test.ts | 205 +++++++++++++++++++++++++++++++++++++++++
 src/ui/settingsDialog.ts      | 206 ++++++++++++++++++++++++++++++++++++++++++
 4 files changed, 533 insertions(+), 1 deletion(-)
```
## Full diff
```diff
diff --git a/index.html b/index.html
index 6400076..61e6bb5 100644
--- a/index.html
+++ b/index.html
@@ -38,17 +38,47 @@
             <div class="clock-row">
               <dt class="field-label"><span lang="ja">時間帯</span><span lang="en">Time Zone</span></dt>
               <dd><output data-clock-field="zone">Asia/Tokyo（JST）</output></dd>
             </div>
           </dl>
         </div>
       </section>
 
       <p class="sr-only" role="status" aria-live="polite"></p>
 
-      <dialog id="settings-dialog" aria-labelledby="settings-dialog-title">
+      <dialog id="settings-dialog" class="settings-dialog" aria-labelledby="settings-dialog-title" hidden>
         <h2 id="settings-dialog-title">表示設定</h2>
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
       </dialog>
     </main>
     <script type="module" src="/src/main.ts"></script>
   </body>
 </html>
diff --git a/src/styles.css b/src/styles.css
index 4b5161a..d17b232 100644
--- a/src/styles.css
+++ b/src/styles.css
@@ -168,23 +168,114 @@ button:focus-visible { outline: 3px solid #f7ffff; outline-offset: 3px; }
   block-size: 1px;
   padding: 0;
   overflow: hidden;
   clip: rect(0, 0, 0, 0);
   white-space: nowrap;
   border: 0;
 }
 
 dialog { color: #07101f; }
 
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
 @media (max-width: 760px) {
   .clock-row { grid-template-columns: 1fr; gap: 0.45rem; }
   .clock-row dd { text-align: left; }
+  .settings-dialog__actions { grid-template-columns: 1fr; }
 }
 
 @media (min-width: 761px) and (max-height: 820px) {
   #app { padding-block: 0.65rem; }
 
   .clock-header {
     padding: 0.7rem 1.5rem;
   }
 
   .clock-title-ja { font-size: calc(clamp(1.1rem, 2vw, 1.5rem) * var(--text-scale)); }
diff --git a/src/ui/settingsDialog.test.ts b/src/ui/settingsDialog.test.ts
new file mode 100644
index 0000000..e383ca3
--- /dev/null
+++ b/src/ui/settingsDialog.test.ts
@@ -0,0 +1,205 @@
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
index 0000000..e474c41
--- /dev/null
+++ b/src/ui/settingsDialog.ts
@@ -0,0 +1,206 @@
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
+    },
+  };
+}
```
