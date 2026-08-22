# Task 3 Fix Round 1 Review Package
## Commits
```
9b6847d fix: normalize Tokyo abbreviation to JST
```
## Diff stat
```
 src/time-zone/timeZone.test.ts | 4 ++++
 src/time-zone/timeZone.ts      | 2 +-
 2 files changed, 5 insertions(+), 1 deletion(-)
```
## Full diff
```diff
diff --git a/src/time-zone/timeZone.test.ts b/src/time-zone/timeZone.test.ts
index a10a38d..09ce83d 100644
--- a/src/time-zone/timeZone.test.ts
+++ b/src/time-zone/timeZone.test.ts
@@ -8,20 +8,24 @@ describe("resolveTimeZone", () => {
 
   it("presents Tokyo as Japan Standard Time 225", () => {
     expect(resolveTimeZone(winterDate, "Asia/Tokyo", "en-US")).toMatchObject({
       id: "Asia/Tokyo",
       abbreviation: "JST",
       titleJa: "日本標準時",
       titleEn: "Japan Standard Time 225",
     });
   });
 
+  it("uses JST for Tokyo even when the locale supplies a UTC offset", () => {
+    expect(resolveTimeZone(winterDate, "Asia/Tokyo", "fr-FR").abbreviation).toBe("JST");
+  });
+
   it("presents non-Tokyo zones as local time and preserves their winter abbreviation", () => {
     expect(resolveTimeZone(winterDate, "America/New_York", "en-US")).toMatchObject({
       id: "America/New_York",
       abbreviation: "EST",
       titleJa: "現地時刻",
       titleEn: "Local Time 225",
     });
   });
 
   it("uses the daylight-saving abbreviation for a summer New York date", () => {
diff --git a/src/time-zone/timeZone.ts b/src/time-zone/timeZone.ts
index d5ffbc1..1420c24 100644
--- a/src/time-zone/timeZone.ts
+++ b/src/time-zone/timeZone.ts
@@ -31,21 +31,21 @@ export function resolveTimeZone(
       .formatToParts(date)
       .find((part) => part.type === "timeZoneName")?.value;
 
     if (!abbreviation) {
       return localTimeFallback;
     }
 
     if (id === "Asia/Tokyo") {
       return {
         id,
-        abbreviation: abbreviation === "GMT+9" ? "JST" : abbreviation,
+        abbreviation: "JST",
         titleJa: "日本標準時",
         titleEn: "Japan Standard Time 225",
       };
     }
 
     return {
       id,
       abbreviation,
       titleJa: "現地時刻",
       titleEn: "Local Time 225",
```
