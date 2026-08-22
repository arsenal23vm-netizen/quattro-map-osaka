# Task 2 Fix Round 1 Review Package
## Commits
```
ef655bb fix: restore Japanese weekday labels
```
## Diff stat
```
 src/clock/clock.test.ts | 4 ++--
 src/clock/clock.ts      | 2 +-
 2 files changed, 3 insertions(+), 3 deletions(-)
```
## Full diff
```diff
diff --git a/src/clock/clock.test.ts b/src/clock/clock.test.ts
index 335445d..8ec1fc0 100644
--- a/src/clock/clock.test.ts
+++ b/src/clock/clock.test.ts
@@ -1,27 +1,27 @@
 import { describe, expect, it } from "vitest";
 
 import { formatClock } from "./clock";
 
 describe("formatClock", () => {
   it("formats the supplied Sunday fixture with Japanese and English weekday names", () => {
     expect(formatClock(new Date(2026, 6, 26, 4, 5, 9), "ja-JP")).toEqual({
       time: "04:05",
       date: "2026.07.26",
-      weekday: "譌･譖懈律 / Sunday",
+      weekday: "日曜日 / Sunday",
       seconds: "09",
     });
   });
 
   it("preserves 23:59 and pads seconds", () => {
     expect(formatClock(new Date(2026, 11, 31, 23, 59, 3))).toMatchObject({
       time: "23:59",
       seconds: "03",
     });
   });
 
   it("uses the date weekday instead of a hard-coded Sunday", () => {
     expect(formatClock(new Date(2026, 6, 27, 12, 0, 0))).toMatchObject({
-      weekday: "譛域律 / Monday",
+      weekday: "月曜日 / Monday",
     });
   });
 });
diff --git a/src/clock/clock.ts b/src/clock/clock.ts
index 93bcb14..84cf0ac 100644
--- a/src/clock/clock.ts
+++ b/src/clock/clock.ts
@@ -1,18 +1,18 @@
 export interface ClockSnapshot {
   time: string;
   date: string;
   weekday: string;
   seconds: string;
 }
 
-const japaneseWeekdays = ["譌･譖懈律", "譛域律", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
+const japaneseWeekdays = ["日曜日", "月曜日", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
 const englishWeekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
 
 const pad = (value: number) => String(value).padStart(2, "0");
 
 export function formatClock(date: Date, _locale = "ja-JP"): ClockSnapshot {
   const weekdayIndex = date.getDay();
 
   return {
     time: `${pad(date.getHours())}:${pad(date.getMinutes())}`,
     date: `${date.getFullYear()}.${pad(date.getMonth() + 1)}.${pad(date.getDate())}`,
```
