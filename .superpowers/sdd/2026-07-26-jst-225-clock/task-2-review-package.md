# Task 2 Review Package
## Commits
```
c0a3edf feat: add drift-resistant clock model
```
## Diff stat
```
 src/clock/clock.test.ts     | 27 ++++++++++++++++++++
 src/clock/clock.ts          | 22 +++++++++++++++++
 src/clock/scheduler.test.ts | 60 +++++++++++++++++++++++++++++++++++++++++++++
 src/clock/scheduler.ts      | 22 +++++++++++++++++
 4 files changed, 131 insertions(+)
```
## Full diff
```diff
diff --git a/src/clock/clock.test.ts b/src/clock/clock.test.ts
new file mode 100644
index 0000000..335445d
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
+      weekday: "譌･譖懈律 / Sunday",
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
+      weekday: "譛域律 / Monday",
+    });
+  });
+});
diff --git a/src/clock/clock.ts b/src/clock/clock.ts
new file mode 100644
index 0000000..93bcb14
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
+const japaneseWeekdays = ["譌･譖懈律", "譛域律", "火曜日", "水曜日", "木曜日", "金曜日", "土曜日"];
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
```
