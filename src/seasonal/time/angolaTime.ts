/**
 * Time-zone helpers for the seasonal experiences.
 *
 * Everything here is pure (no React, no DOM) so it can be unit-tested and
 * reused. The unlock instant is derived from the IANA zone `Africa/Luanda`
 * instead of trusting the visitor's local time zone.
 */

export const ANGOLA_TIME_ZONE = "Africa/Luanda";

export interface ZonedDateTime {
  year: number;
  /** 1 – 12 */
  month: number;
  day: number;
  hour?: number;
  minute?: number;
  second?: number;
}

/** Offset (ms) between UTC and `timeZone` at the given instant. Positive east of Greenwich. */
export function getTimeZoneOffsetMs(epochMs: number, timeZone: string): number {
  const dtf = new Intl.DateTimeFormat("en-US", {
    timeZone,
    hourCycle: "h23",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });

  const values: Record<string, number> = {};
  for (const part of dtf.formatToParts(new Date(epochMs))) {
    if (part.type !== "literal") values[part.type] = Number(part.value);
  }

  const asUtc = Date.UTC(
    values.year,
    values.month - 1,
    values.day,
    values.hour === 24 ? 0 : values.hour,
    values.minute,
    values.second,
  );

  const flooredEpoch = Math.floor(epochMs / 1000) * 1000;
  return asUtc - flooredEpoch;
}

/** Converts a wall-clock date/time in `timeZone` to an absolute epoch (ms). */
export function zonedDateTimeToEpochMs(dt: ZonedDateTime, timeZone: string): number {
  const naiveUtc = Date.UTC(dt.year, dt.month - 1, dt.day, dt.hour ?? 0, dt.minute ?? 0, dt.second ?? 0);
  const firstOffset = getTimeZoneOffsetMs(naiveUtc, timeZone);
  let result = naiveUtc - firstOffset;

  // Second pass handles zones whose offset changes around the target instant (DST).
  const secondOffset = getTimeZoneOffsetMs(result, timeZone);
  if (secondOffset !== firstOffset) result = naiveUtc - secondOffset;

  return result;
}

/**
 * Africa/Luanda is West Africa Time (UTC+1) with no daylight saving, so the
 * expected instant is 2026-12-31T23:00:00Z. Used only if the runtime lacks
 * time-zone data.
 */
const NEW_YEAR_2027_FALLBACK_MS = Date.UTC(2026, 11, 31, 23, 0, 0);

function computeNewYearUnlock(): number {
  try {
    const value = zonedDateTimeToEpochMs({ year: 2027, month: 1, day: 1 }, ANGOLA_TIME_ZONE);
    // Guard against broken ICU data: Angola's offset can't be more than a few hours away.
    if (Number.isFinite(value) && Math.abs(value - NEW_YEAR_2027_FALLBACK_MS) <= 3 * 3600_000) {
      return value;
    }
  } catch {
    /* fall through */
  }
  return NEW_YEAR_2027_FALLBACK_MS;
}

/** 01/01/2027 00:00 in Angola, as an absolute epoch in ms. */
export const NEW_YEAR_UNLOCK_AT = computeNewYearUnlock();

export const NEW_YEAR_UNLOCK_LABEL = "01.01.2027 às 00:00";

export interface CountdownParts {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  /** Whole seconds left (rounded up, never negative). */
  totalSeconds: number;
}

/**
 * Splits a remaining duration into days/hours/minutes/seconds.
 * Rounds *up* to the next second so the display only reaches 00:00:00:00 at
 * the exact unlock instant, and never returns negative values.
 */
export function getCountdownParts(remainingMs: number): CountdownParts {
  const safe = Number.isFinite(remainingMs) ? Math.max(0, remainingMs) : 0;
  const totalSeconds = Math.ceil(safe / 1000);

  return {
    days: Math.floor(totalSeconds / 86_400),
    hours: Math.floor((totalSeconds % 86_400) / 3_600),
    minutes: Math.floor((totalSeconds % 3_600) / 60),
    seconds: totalSeconds % 60,
    totalSeconds,
  };
}

/** Milliseconds until the countdown display changes again. */
export function msUntilNextSecondBoundary(remainingMs: number): number {
  if (remainingMs <= 0) return 0;
  const rest = remainingMs % 1000;
  return rest === 0 ? 1000 : rest;
}

export const pad2 = (value: number) => String(Math.max(0, Math.floor(value))).padStart(2, "0");
