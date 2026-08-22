# Task 6 Fix Round 1 Review Package
## Commits
```
53a3084 fix: contain fallback dialog focus
```
## Diff stat
```
 src/ui/settingsDialog.test.ts | 20 ++++++++++++++++++++
 src/ui/settingsDialog.ts      |  8 ++++++++
 2 files changed, 28 insertions(+)
```
## Full diff
```diff
diff --git a/src/ui/settingsDialog.test.ts b/src/ui/settingsDialog.test.ts
index e383ca3..2f0137a 100644
--- a/src/ui/settingsDialog.test.ts
+++ b/src/ui/settingsDialog.test.ts
@@ -4,20 +4,21 @@ import { describe, expect, it, vi } from "vitest";
 
 import { DEFAULT_SETTINGS } from "../settings/settings";
 import { hasMinimumContrast } from "./theme";
 import { createSettingsDialog } from "./settingsDialog";
 
 const FULLSCREEN_FAILURE_MESSAGE = "フルスクリーンに切り替えられませんでした";
 
 function createFixture() {
   document.body.innerHTML = `
     <button id="settings-trigger" type="button">設定</button>
+    <button id="background-action" type="button">背景の操作</button>
     <dialog id="settings-dialog" hidden>
       <h2 id="settings-dialog-title">表示設定</h2>
       <label for="settings-text-scale">文字サイズ</label>
       <input id="settings-text-scale" type="range" min="0.8" max="1.4" step="0.05" />
       <label for="settings-display-scale">表示サイズ</label>
       <input id="settings-display-scale" type="range" min="0.8" max="1.4" step="0.05" />
       <label for="settings-panel-color">青いパネルの色</label>
       <input id="settings-panel-color" type="color" />
       <label for="settings-accent-color">赤いアクセントの色</label>
       <input id="settings-accent-color" type="color" />
@@ -117,32 +118,51 @@ describe("createSettingsDialog", () => {
 
     last.focus();
     dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true }));
     expect(document.activeElement).toBe(first);
 
     first.focus();
     dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Tab", shiftKey: true, bubbles: true, cancelable: true }));
     expect(document.activeElement).toBe(last);
   });
 
+  it("returns programmatic background focus to the modal while the fallback is open", () => {
+    const { controller } = setup();
+    controller.open();
+
+    control<HTMLButtonElement>("background-action").focus();
+
+    expect(document.activeElement).toBe(control("settings-text-scale"));
+  });
+
   it("removes all listeners when destroyed", () => {
     const { controller, trigger, dialog, onChange } = setup();
     controller.destroy();
 
     trigger.click();
     control<HTMLInputElement>("settings-text-scale").dispatchEvent(new Event("input", { bubbles: true }));
     dialog.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
 
     expect(dialog.hidden).toBe(true);
     expect(onChange).not.toHaveBeenCalled();
   });
 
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
   it("enters full-screen when the document is not full-screen", async () => {
     const { controller } = setup();
     const requestFullscreen = vi.fn().mockResolvedValue(undefined);
     Object.defineProperty(document.documentElement, "requestFullscreen", { configurable: true, value: requestFullscreen });
     Object.defineProperty(document, "fullscreenElement", { configurable: true, value: null });
 
     controller.open();
     control<HTMLButtonElement>("settings-fullscreen").click();
     await Promise.resolve();
 
diff --git a/src/ui/settingsDialog.ts b/src/ui/settingsDialog.ts
index e474c41..5726f34 100644
--- a/src/ui/settingsDialog.ts
+++ b/src/ui/settingsDialog.ts
@@ -75,39 +75,41 @@ export function createSettingsDialog(options: SettingsDialogOptions): SettingsDi
       accentColor: controls.accentColor.value,
       textColor: controls.textColor.value,
     });
     syncControls();
     onChange(settings);
   };
 
   const finishClose = () => {
     if (!isOpen) return;
     isOpen = false;
+    document.removeEventListener("focusin", handleFocusin);
     dialog.hidden = true;
     trigger.focus();
   };
 
   const open = () => {
     if (destroyed || isOpen) return;
     isOpen = true;
     syncControls();
     dialog.hidden = false;
 
     if (typeof dialog.showModal === "function") {
       try {
         dialog.showModal();
       } catch {
         // A native dialog can reject showModal when its document is inactive.
         // The hidden fallback keeps settings available without interrupting the clock.
       }
     }
 
+    document.addEventListener("focusin", handleFocusin);
     controls.textScale.focus();
   };
 
   const close = () => {
     if (destroyed || !isOpen) return;
 
     if (typeof dialog.close === "function" && dialog.open) {
       dialog.close();
       if (!dialog.open) finishClose();
       return;
@@ -145,20 +147,24 @@ export function createSettingsDialog(options: SettingsDialogOptions): SettingsDi
     const first = focusable[0];
     const last = focusable[focusable.length - 1];
     if (event.shiftKey && document.activeElement === first) {
       event.preventDefault();
       last.focus();
     } else if (!event.shiftKey && document.activeElement === last) {
       event.preventDefault();
       first.focus();
     }
   };
+  const handleFocusin = (event: FocusEvent) => {
+    if (!isOpen || dialog.contains(event.target as Node | null)) return;
+    controls.textScale.focus();
+  };
   const handleFullscreen = () => {
     const fullscreenDocument = document as Document & {
       exitFullscreen?: () => Promise<void>;
     };
     const root = document.documentElement as HTMLElement & {
       requestFullscreen?: () => Promise<void>;
     };
 
     const action = document.fullscreenElement
       ? fullscreenDocument.exitFullscreen?.()
@@ -183,24 +189,26 @@ export function createSettingsDialog(options: SettingsDialogOptions): SettingsDi
   dialog.addEventListener("cancel", handleCancel);
   dialog.addEventListener("close", handleNativeClose);
 
   syncControls();
 
   return {
     open,
     close,
     destroy() {
       if (destroyed) return;
+      close();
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
+      document.removeEventListener("focusin", handleFocusin);
     },
   };
 }
```
