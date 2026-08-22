# Task 3 Report: Time-zone Detection and Regional Title

Status: complete

Files:

- `jst-225-clock/src/time-zone/timeZone.ts`
- `jst-225-clock/src/time-zone/timeZone.test.ts`

## TDD evidence

Red command (run as `npm.cmd` because this PowerShell session blocks `npm.ps1`):

```text
npm.cmd test -- src/time-zone/timeZone.test.ts
```

Expected red output: Vitest failed to resolve `./timeZone` from
`src/time-zone/timeZone.test.ts` because the production module did not exist.

Green command:

```text
npm.cmd test -- src/time-zone/timeZone.test.ts
```

Green output: `1 passed`, `5 passed`.

Typecheck command:

```text
npm.cmd run typecheck
```

Typecheck output: `tsc --noEmit` exited 0.

## Commit

`a2586b38025a51e0d6fa6af284b55f67d71fc719 feat: add local time-zone presentation`

## Self-review

- The implementation reads the device IANA zone when none is injected and uses
  `formatToParts` with `timeZoneName: "short"` for the abbreviation.
- Tokyo alone receives `日本標準時` / `Japan Standard Time 225`; `GMT+9` is
  normalized to `JST`.
- Other zones retain their locale-derived abbreviation and receive
  `現地時刻` / `Local Time 225`.
- Invalid zones and `Intl` failures return the required local fallback.
- Tests cover Tokyo, New York winter and summer DST, omitted zone, and invalid
  zone fallback. Both source files were validated as UTF-8 with genuine Unicode
  Japanese labels.

## Concerns

None. The test and typecheck commands require elevated execution in this
environment because Vite/esbuild cannot resolve the workspace path within the
filesystem sandbox.

## Fix round 1/5

Status: complete

Root cause: `Intl.DateTimeFormat("fr-FR", { timeZone: "Asia/Tokyo",
timeZoneName: "short" })` emits `UTC+9`. The previous implementation only
normalized the exact `GMT+9` value, so it exposed `UTC+9` instead of the
required `JST` label.

Red command:

```text
npm.cmd test -- src/time-zone/timeZone.test.ts
```

Red output: the new `fr-FR` Tokyo regression failed with
`expected 'UTC+9' to be 'JST'`.

Fix: Tokyo now returns `JST` unconditionally after its IANA zone has been
validated; non-Tokyo zones continue to return the locale-derived abbreviation.

Green verification:

```text
npm.cmd test -- src/time-zone/timeZone.test.ts  # 1 file, 6 tests passed
npm.cmd run typecheck                            # tsc --noEmit exited 0
```

Commit: `9b6847d5673305277446c434c0628c157cbc3eca fix: normalize Tokyo abbreviation to JST`.

Self-review: the change is limited to the reported Tokyo-label defect and adds
a real `fr-FR` regression test. The two deferred Low findings were not changed.
