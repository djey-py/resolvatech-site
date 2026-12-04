import { useCallback, useEffect, useRef, useState } from "react";
import {
  clockDrift,
  deviceSnapshot,
  fetchTrustedTime,
  readSnapshot,
  snapshotFromSample,
  type ClockSnapshot,
} from "../time/trustedClock";

const RESYNC_INTERVAL_MS = 10 * 60_000; // refresh the trusted offset every 10 min
const RETRY_INTERVAL_MS = 60_000; // retry the server every minute while on device fallback
const DRIFT_CHECK_MS = 5_000;
const DRIFT_TOLERANCE_MS = 2_000;

/**
 * Provides a trusted "now" (server-synchronised, monotonic between syncs).
 * `snapshot` is null while the first synchronisation is in progress.
 */
export function useTrustedClock(initial: ClockSnapshot | null = null) {
  const [snapshot, setSnapshot] = useState<ClockSnapshot | null>(initial);
  const currentRef = useRef<ClockSnapshot | null>(initial);

  useEffect(() => {
    if (initial?.source === "simulated") return; // dev-only simulation: no network sync

    let cancelled = false;
    let inFlight = false;
    let retryTimer: ReturnType<typeof setTimeout> | undefined;

    const apply = (next: ClockSnapshot) => {
      currentRef.current = next;
      if (!cancelled) setSnapshot(next);
    };

    const sync = async () => {
      if (inFlight || cancelled) return;
      inFlight = true;
      clearTimeout(retryTimer);

      const sample = await fetchTrustedTime();
      inFlight = false;
      if (cancelled) return;

      if (sample) {
        apply(snapshotFromSample(sample, "server"));
      } else if (!currentRef.current) {
        // No trusted source reachable: last-resort fallback to the device clock.
        apply(deviceSnapshot());
      }
      // If we already had a snapshot (e.g. from the server) keep extrapolating it.

      const usingServer = currentRef.current?.source === "server";
      retryTimer = setTimeout(sync, usingServer ? RESYNC_INTERVAL_MS : RETRY_INTERVAL_MS);
    };

    void sync();

    const onVisibility = () => {
      if (!document.hidden) void sync();
    };
    const onOnline = () => void sync();

    // Detect sleep/resume or system clock changes and re-sync with the server.
    const driftTimer = setInterval(() => {
      const current = currentRef.current;
      if (current && Math.abs(clockDrift(current)) > DRIFT_TOLERANCE_MS) void sync();
    }, DRIFT_CHECK_MS);

    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("online", onOnline);

    return () => {
      cancelled = true;
      clearTimeout(retryTimer);
      clearInterval(driftTimer);
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("online", onOnline);
    };
  }, [initial]);

  const now = useCallback(() => (snapshot ? readSnapshot(snapshot) : Number.NaN), [snapshot]);

  return { snapshot, now };
}
