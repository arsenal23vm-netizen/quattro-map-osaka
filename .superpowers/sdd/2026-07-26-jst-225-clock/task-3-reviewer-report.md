# Task 3 Review

Reviewed commit `a2586b38025a51e0d6fa6af284b55f67d71fc719` against `ef655bb`.
Review was read-only; no broad test suite was rerun.

## Verdicts

- **Spec Compliance: PASS, with one robustness finding.** The implementation obtains an IANA zone when none is supplied, uses `formatToParts` and `timeZoneName: "short"`, assigns the Japan titles only to `Asia/Tokyo`, uses the exact required overseas titles everywhere else, avoids remote APIs, and falls back safely.
- **Task Quality: PASS WITH CONCERNS.** The code is small, typed, and focused. Test coverage includes Tokyo, a genuine overseas zone, winter/summer DST, omitted-zone behavior, and an invalid-zone fallback. Its normalization and fallback tests need broader coverage.

## Strengths

- `src/time-zone/timeZone.ts:21` obtains the device zone through `Intl.DateTimeFormat().resolvedOptions().timeZone` only when no explicit zone is supplied.
- `src/time-zone/timeZone.ts:27-32` extracts the short zone name with `formatToParts`, avoiding brittle string parsing.
- `src/time-zone/timeZone.ts:38-44` is the only branch that emits the Japan-specific Japanese and English titles; non-Tokyo zones get the required local-time labels at `:47-52`.
- `src/time-zone/timeZone.ts:53-55` provides the required no-throw fallback for invalid zones and `Intl` failures.
- Both source and test files contain genuine Unicode Japanese: `日本標準時` (U+65E5 U+672C U+6A19 U+6E96 U+6642) and `現地時刻` (U+73FE U+5730 U+6642 U+523B), confirmed directly from their UTF-8 contents.
- `src/time-zone/timeZone.test.ts:18-29` verifies both EST and EDT with injected dates, so DST behavior does not depend on today’s date.
- `git diff --check ef655bb a2586b3` completed with no whitespace errors.

## Findings

1. **Medium — Tokyo can expose a locale-specific offset rather than `JST`.** `src/time-zone/timeZone.ts:41` normalizes only the exact string `GMT+9`. With `locale: "fr-FR"`, the platform used for review produces `UTC+9`; other engines/locales can use equivalent variants such as `GMT+09:00`. Those values are returned unchanged for `Asia/Tokyo`, even though the intended presentation is Japan Standard Time. Normalize recognized UTC/GMT +09:00 variants (or make the Tokyo abbreviation unconditionally `JST`) and add regression tests for at least one non-English offset-form locale.

2. **Low — The omitted-zone test does not independently prove device-zone detection.** `src/time-zone/timeZone.test.ts:31-35` obtains its expected value using the same ambient `Intl` call the implementation is expected to make. On a Tokyo-configured CI runner, an implementation hard-coded to `Asia/Tokyo` would pass. Mock `Intl.DateTimeFormat`/`resolvedOptions` to return a non-Tokyo IANA zone and assert that exact zone is propagated.

3. **Low — The promised `Intl` failure path is not tested.** `src/time-zone/timeZone.ts:20-55` catches formatter failures, but `src/time-zone/timeZone.test.ts:37-44` only covers an invalid `zoneId`. Mock `Intl.DateTimeFormat` to throw and assert the full `Local` fallback object.

