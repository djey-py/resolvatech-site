/**
 * Trusted clock.
 *
 * The visitor's device clock can't be trusted: changing it must not unlock
 * the New Year experience early. So we:
 *   1. ask our own server for the current time (`/api/time`, a Vercel Edge
 *      Function), compensating for half the round-trip time;
 *   2. if that endpoint isn't available, fall back to the HTTP `Date` header
 *      of a same-origin request (plus `Age`, if a CDN cached it);
 *   3. then extrapolate with `performance.now()`, a monotonic clock that is
 *      not affected when someone changes the system date while the page is open.
 *
 * The device clock is used only as a last resort when no trusted source
 * answers (offline, blocked network, local file).
 */

export type TimeSource = "server" | "device" | "simulated";

export interface ClockSnapshot {
  /** Trusted epoch (ms) at the moment `perfMs` was captured. */
  epochMs: number;
  /** `performance.now()` at capture time. */
  perfMs: number;
  /** `Date.now()` at capture time — used to detect sleep / clock jumps. */
  deviceMs: number;
  source: TimeSource;
}

export interface TrustedTimeSample {
  epochMs: number;
  perfMs: number;
}

export const TIME_ENDPOINT = "/api/time";

type FetchLike = typeof fetch;

interface FetchOptions {
  signal?: AbortSignal;
  fetchImpl?: FetchLike;
  perfNow?: () => number;
  origin?: string;
}

const isPlausibleEpoch = (value: unknown): value is number =>
  typeof value === "number" && Number.isFinite(value) && value > Date.UTC(2020, 0, 1) && value < Date.UTC(2100, 0, 1);

/** Reads the JSON time endpoint. Returns null if unavailable or malformed. */
export async function fetchEndpointTime({
  signal,
  fetchImpl = fetch,
  perfNow = () => performance.now(),
  origin = "",
}: FetchOptions = {}): Promise<TrustedTimeSample | null> {
  try {
    const started = perfNow();
    const res = await fetchImpl(`${origin}${TIME_ENDPOINT}?t=${Math.random().toString(36).slice(2)}`, {
      cache: "no-store",
      headers: { accept: "application/json" },
      signal,
    });
    const ended = perfNow();
    if (!res.ok) return null;
    const type = res.headers.get("content-type") ?? "";
    if (!type.includes("application/json")) return null; // e.g. SPA fallback returning index.html

    const data: unknown = await res.json();
    const now = (data as { now?: unknown } | null)?.now;
    if (!isPlausibleEpoch(now)) return null;

    return { epochMs: now + (ended - started) / 2, perfMs: ended };
  } catch {
    return null;
  }
}

/** Reads the `Date` (+ `Age`) header of a same-origin request. Second precision. */
export async function fetchDateHeaderTime({
  signal,
  fetchImpl = fetch,
  perfNow = () => performance.now(),
  origin = "",
}: FetchOptions = {}): Promise<TrustedTimeSample | null> {
  try {
    const started = perfNow();
    const res = await fetchImpl(`${origin}/?time-probe=${Math.random().toString(36).slice(2)}`, {
      method: "HEAD",
      cache: "no-store",
      signal,
    });
    const ended = perfNow();
    const header = res.headers.get("date");
    if (!header) return null;
    const parsed = Date.parse(header);
    if (!isPlausibleEpoch(parsed)) return null;

    const age = Number(res.headers.get("age") ?? 0);
    const ageMs = Number.isFinite(age) && age > 0 ? age * 1000 : 0;

    // The header is truncated to the second: assume the middle of that second.
    return { epochMs: parsed + ageMs + 500 + (ended - started) / 2, perfMs: ended };
  } catch {
    return null;
  }
}

/** Tries the JSON endpoint, then the Date header, with an overall timeout. */
export async function fetchTrustedTime(timeoutMs = 5000, options: Omit<FetchOptions, "signal"> = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    return (
      (await fetchEndpointTime({ ...options, signal: controller.signal })) ??
      (await fetchDateHeaderTime({ ...options, signal: controller.signal }))
    );
  } finally {
    clearTimeout(timer);
  }
}

export function snapshotFromSample(sample: TrustedTimeSample, source: TimeSource): ClockSnapshot {
  // Re-anchor deviceMs to the same perf instant as the sample.
  const deviceMs = Date.now() - (performance.now() - sample.perfMs);
  return { epochMs: sample.epochMs, perfMs: sample.perfMs, deviceMs, source };
}

export function deviceSnapshot(): ClockSnapshot {
  const perfMs = performance.now();
  const now = Date.now();
  return { epochMs: now, perfMs, deviceMs: now, source: "device" };
}

/** Current trusted time extrapolated from a snapshot with the monotonic clock. */
export function readSnapshot(snapshot: ClockSnapshot, perfNow = performance.now()): number {
  return snapshot.epochMs + (perfNow - snapshot.perfMs);
}

/**
 * How far the device clock and the monotonic clock disagree since the
 * snapshot. A large value means the machine slept (monotonic clock may pause)
 * or the system clock was changed — either way we should re-sync.
 */
export function clockDrift(snapshot: ClockSnapshot, perfNow = performance.now(), deviceNow = Date.now()): number {
  return deviceNow - snapshot.deviceMs - (perfNow - snapshot.perfMs);
}
