# Task 3 Review Package
## Commits
```
a2586b3 feat: add local time-zone presentation
```
## Diff stat
```
 src/time-zone/timeZone.test.ts | 45 +++++++++++++++++++++++++++++++++
 src/time-zone/timeZone.ts      | 56 ++++++++++++++++++++++++++++++++++++++++++
 2 files changed, 101 insertions(+)
```
## Full diff
```diff
diff --git a/src/time-zone/timeZone.test.ts b/src/time-zone/timeZone.test.ts
new file mode 100644
index 0000000..a10a38d
--- /dev/null
+++ b/src/time-zone/timeZone.test.ts
@@ -0,0 +1,45 @@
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
index 0000000..d5ffbc1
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
+        abbreviation: abbreviation === "GMT+9" ? "JST" : abbreviation,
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
```
