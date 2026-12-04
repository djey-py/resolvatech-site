import { describe, expect, it } from "vitest";
import {
  clockDrift,
  fetchDateHeaderTime,
  fetchEndpointTime,
  fetchTrustedTime,
  readSnapshot,
  type ClockSnapshot,
} from "./trustedClock";

const SERVER_NOW = Date.UTC(2026, 11, 31, 22, 59, 50); // 10 s before unlock (Angola)

function fakePerf(values: number[]) {
  let i = 0;
  return () => values[Math.min(i++, values.length - 1)];
}

const jsonResponse = (body: unknown, type = "application/json") =>
  new Response(JSON.stringify(body), { status: 200, headers: { "content-type": type } });

describe("fetchEndpointTime", () => {
  it("uses the server time and compensates half the round trip", async () => {
    const sample = await fetchEndpointTime({
      fetchImpl: async () => jsonResponse({ now: SERVER_NOW }),
      perfNow: fakePerf([1000, 1200]),
    });
    expect(sample).toEqual({ epochMs: SERVER_NOW + 100, perfMs: 1200 });
  });

  it("rejects HTML fallbacks and implausible values", async () => {
    expect(await fetchEndpointTime({ fetchImpl: async () => jsonResponse("<html>", "text/html") })).toBeNull();
    expect(await fetchEndpointTime({ fetchImpl: async () => jsonResponse({ now: 42 }) })).toBeNull();
    expect(
      await fetchEndpointTime({
        fetchImpl: async () => {
          throw new Error("offline");
        },
      }),
    ).toBeNull();
  });
});

describe("fetchDateHeaderTime", () => {
  it("reads Date + Age headers", async () => {
    const sample = await fetchDateHeaderTime({
      fetchImpl: async () =>
        new Response(null, { headers: { date: new Date(SERVER_NOW).toUTCString(), age: "2" } }),
      perfNow: fakePerf([0, 0]),
    });
    expect(sample?.epochMs).toBe(SERVER_NOW + 2000 + 500);
  });
});

describe("fetchTrustedTime", () => {
  it("falls back to the Date header when /api/time is missing", async () => {
    const sample = await fetchTrustedTime(1000, {
      fetchImpl: async (input) =>
        String(input).includes("/api/time")
          ? new Response("not found", { status: 404 })
          : new Response(null, { headers: { date: new Date(SERVER_NOW).toUTCString() } }),
      perfNow: () => 0,
    });
    expect(sample?.epochMs).toBe(SERVER_NOW + 500);
  });

  it("returns null when nothing trusted answers", async () => {
    const sample = await fetchTrustedTime(1000, {
      fetchImpl: async () => {
        throw new Error("offline");
      },
    });
    expect(sample).toBeNull();
  });
});

describe("snapshot extrapolation", () => {
  const snapshot: ClockSnapshot = { epochMs: SERVER_NOW, perfMs: 1000, deviceMs: 5_000_000, source: "server" };

  it("advances with the monotonic clock, ignoring the device clock", () => {
    expect(readSnapshot(snapshot, 4000)).toBe(SERVER_NOW + 3000);
  });

  it("detects a device clock jump (e.g. user moved the date forward)", () => {
    // 3 s of monotonic time passed but the device clock jumped a whole day.
    expect(clockDrift(snapshot, 4000, 5_000_000 + 86_400_000 + 3000)).toBe(86_400_000);
    // A normal tick has no drift.
    expect(clockDrift(snapshot, 4000, 5_003_000)).toBe(0);
  });
});
