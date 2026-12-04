import { describe, expect, it } from "vitest";
import {
  ANGOLA_TIME_ZONE,
  NEW_YEAR_UNLOCK_AT,
  getCountdownParts,
  getTimeZoneOffsetMs,
  msUntilNextSecondBoundary,
  zonedDateTimeToEpochMs,
} from "./angolaTime";
import { parseSimulation } from "./simulation";

describe("Africa/Luanda unlock instant", () => {
  it("is midnight of 1 Jan 2027 in Angola (= 2026-12-31T23:00:00Z)", () => {
    expect(new Date(NEW_YEAR_UNLOCK_AT).toISOString()).toBe("2026-12-31T23:00:00.000Z");
  });

  it("formats as 00:00 on 01/01/2027 in Africa/Luanda regardless of the host zone", () => {
    const text = new Intl.DateTimeFormat("en-GB", {
      timeZone: ANGOLA_TIME_ZONE,
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: "h23",
    }).format(NEW_YEAR_UNLOCK_AT);
    expect(text).toBe("01/01/2027, 00:00");
  });

  it("knows Angola is UTC+1", () => {
    expect(getTimeZoneOffsetMs(Date.UTC(2026, 11, 1), ANGOLA_TIME_ZONE)).toBe(3600_000);
  });

  it("handles DST zones too (generic helper)", () => {
    // 2026-07-01 00:00 in Lisbon (WEST, UTC+1) = 2026-06-30T23:00Z
    expect(zonedDateTimeToEpochMs({ year: 2026, month: 7, day: 1 }, "Europe/Lisbon")).toBe(
      Date.UTC(2026, 5, 30, 23),
    );
  });
});

describe("getCountdownParts", () => {
  it("never goes negative", () => {
    expect(getCountdownParts(-5000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0, totalSeconds: 0 });
    expect(getCountdownParts(Number.NaN).totalSeconds).toBe(0);
  });

  it("rounds up so 00:00:00:00 only shows at the exact unlock", () => {
    expect(getCountdownParts(1).seconds).toBe(1);
    expect(getCountdownParts(999).seconds).toBe(1);
    expect(getCountdownParts(1000).seconds).toBe(1);
    expect(getCountdownParts(1001).seconds).toBe(2);
    expect(getCountdownParts(0).totalSeconds).toBe(0);
  });

  it("splits into days/hours/minutes/seconds", () => {
    const ms = ((27 * 24 + 5) * 3600 + 7 * 60 + 9) * 1000;
    expect(getCountdownParts(ms)).toMatchObject({ days: 27, hours: 5, minutes: 7, seconds: 9 });
  });

  it("computes the countdown from 4 Dec 2026 12:00 Angola time", () => {
    const now = zonedDateTimeToEpochMs({ year: 2026, month: 12, day: 4, hour: 12 }, ANGOLA_TIME_ZONE);
    expect(getCountdownParts(NEW_YEAR_UNLOCK_AT - now)).toMatchObject({ days: 27, hours: 12, minutes: 0, seconds: 0 });
  });
});

describe("msUntilNextSecondBoundary", () => {
  it("schedules the next tick on the second boundary", () => {
    expect(msUntilNextSecondBoundary(2500)).toBe(500);
    expect(msUntilNextSecondBoundary(3000)).toBe(1000);
    expect(msUntilNextSecondBoundary(0)).toBe(0);
  });
});

describe("parseSimulation (dev only)", () => {
  it("parses relative offsets around the unlock", () => {
    expect(parseSimulation("T-10", NEW_YEAR_UNLOCK_AT)).toBe(NEW_YEAR_UNLOCK_AT - 10_000);
    expect(parseSimulation("T+30", NEW_YEAR_UNLOCK_AT)).toBe(NEW_YEAR_UNLOCK_AT + 30_000);
    expect(parseSimulation("T 30", NEW_YEAR_UNLOCK_AT)).toBe(NEW_YEAR_UNLOCK_AT + 30_000); // "+" decoded as space
  });

  it("parses ISO dates and rejects garbage", () => {
    expect(parseSimulation("2027-01-01T00:00:00 01:00", 0)).toBe(NEW_YEAR_UNLOCK_AT);
    expect(parseSimulation("banana", 0)).toBeNull();
  });
});
