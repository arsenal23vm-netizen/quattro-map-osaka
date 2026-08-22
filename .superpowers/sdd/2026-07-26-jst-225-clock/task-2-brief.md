# Task 2: Deterministic Clock Model and Aligned Scheduler

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Use 24-hour `HH:mm`; show seconds separately.
- Require no API, account, or backend.
- Keep clock formatting deterministic through injected `Date` values.

## Files

- Create: `src/clock/clock.ts`
- Create: `src/clock/clock.test.ts`
- Create: `src/clock/scheduler.ts`
- Create: `src/clock/scheduler.test.ts`

## Interfaces

```ts
export interface ClockSnapshot {
  time: string;
  date: string;
  weekday: string;
  seconds: string;
}

export function formatClock(date: Date, locale?: string): ClockSnapshot;
export function startAlignedTicker(onTick: (date: Date) => void): () => void;
```

## Steps

1. Write failing formatting tests. This exact case must pass:

```ts
expect(formatClock(new Date(2026, 6, 26, 4, 5, 9), "ja-JP")).toEqual({
  time: "04:05",
  date: "2026.07.26",
  weekday: "日曜日 / Sunday",
  seconds: "09",
});
```

Also test `23:59`, zero-padded seconds, and a Monday so output is not
hard-coded.

2. Run `npm test -- src/clock/clock.test.ts` and record the expected failure.

3. Implement `formatClock`. Use numeric local-time getters for stable `HH:mm`,
`YYYY.MM.DD`, and seconds. Map `date.getDay()` through paired Japanese and
English weekday arrays.

4. Run `npm test -- src/clock/clock.test.ts` and record passing output.

5. Write failing fake-timer scheduler tests. Assert:
   - `onTick` is invoked immediately with a fresh `Date`.
   - The next callback occurs near the next second boundary.
   - Later callbacks realign from the current `Date.now()` value.
   - The returned cleanup prevents future callbacks.

6. Run the scheduler tests and record the expected failure.

7. Implement `startAlignedTicker`. Call `onTick(new Date())` immediately.
Schedule the next call after `1000 - (Date.now() % 1000) + 5`, then repeat with
a newly computed delay. Return a function that clears the active timeout and
marks the ticker stopped.

8. Run `npm test -- src/clock`. All formatter and scheduler tests must pass.

9. Commit with message `feat: add drift-resistant clock model`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-2-report.md`
containing:

- Status: `DONE`, `DONE_WITH_CONCERNS`, `NEEDS_CONTEXT`, or `BLOCKED`
- Files created
- Red and green test commands with concise outputs
- Commit hash
- Self-review findings
- Concerns
