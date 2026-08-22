# Task 3: Time-zone Detection and Regional Title

## Global constraints

- Work only in the independent repository at `jst-225-clock`.
- Detect the device IANA time zone.
- Show `日本標準時` and `Japan Standard Time 225` only for `Asia/Tokyo`.
- Show `現地時刻` and `Local Time 225` for all other or failed zones.
- Require no remote API.

## Files

- Create: `src/time-zone/timeZone.ts`
- Create: `src/time-zone/timeZone.test.ts`

## Interface

```ts
export interface TimeZoneInfo {
  id: string;
  abbreviation: string;
  titleJa: string;
  titleEn: string;
}

export function resolveTimeZone(
  date: Date,
  zoneId?: string,
  locale?: string,
): TimeZoneInfo;
```

## Steps

1. Write failing tests for:

```ts
expect(resolveTimeZone(date, "Asia/Tokyo", "en-US")).toMatchObject({
  id: "Asia/Tokyo",
  abbreviation: "JST",
  titleJa: "日本標準時",
  titleEn: "Japan Standard Time 225",
});
```

```ts
expect(resolveTimeZone(date, "America/New_York", "en-US")).toMatchObject({
  id: "America/New_York",
  titleJa: "現地時刻",
  titleEn: "Local Time 225",
});
```

Assert New York abbreviation is `EST` or `EDT` according to the injected
winter/summer date. Test an invalid zone returns:

```ts
{
  id: "Local",
  abbreviation: "Local",
  titleJa: "現地時刻",
  titleEn: "Local Time 225"
}
```

Also test omitted `zoneId` uses
`Intl.DateTimeFormat().resolvedOptions().timeZone`.

2. Run `npm test -- src/time-zone/timeZone.test.ts` and record expected failure.

3. Implement zone resolution. When `zoneId` is omitted, read
`Intl.DateTimeFormat().resolvedOptions().timeZone`. Extract the
`timeZoneName: "short"` part through `formatToParts`. Catch invalid-zone and
Intl failures. Normalize any `GMT+9` result to `JST` for `Asia/Tokyo`; preserve
locale-derived abbreviations elsewhere.

4. Run `npm test -- src/time-zone/timeZone.test.ts`; all Japan, overseas, DST,
omitted-zone, and fallback cases must pass.

5. Run `npm run typecheck`.

6. Commit with message `feat: add local time-zone presentation`.

## Report contract

Write
`C:/Users/arsen/OneDrive/デスクトップ/javascript-study/quattro-map-osaka/.superpowers/sdd/2026-07-26-jst-225-clock/task-3-report.md`
with status, files, red/green commands and outputs, commit hash, self-review,
and concerns.
