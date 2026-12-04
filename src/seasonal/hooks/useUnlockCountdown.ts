import { useEffect, useRef, useState } from "react";
import { msUntilNextSecondBoundary } from "../time/angolaTime";
import { getDevSimulatedSnapshot } from "../time/simulation";
import type { TimeSource } from "../time/trustedClock";
import { useTrustedClock } from "./useTrustedClock";

export type UnlockPhase = "syncing" | "locked" | "unlocked";

export interface UnlockState {
  phase: UnlockPhase;
  /** Milliseconds left until the unlock (never negative). */
  remainingMs: number;
  source: TimeSource | null;
  /**
   * True when the visitor was on the page while it was still locked and the
   * unlock happened live — used to play the special unlock animation.
   */
  unlockedLive: boolean;
}

/**
 * Countdown to `unlockAt` driven by the trusted clock. Ticks exactly on the
 * second boundaries and flips to "unlocked" automatically (no reload).
 */
export function useUnlockCountdown(unlockAt: number): UnlockState {
  // Evaluated once; always null in production builds.
  const [simulated] = useState(() => getDevSimulatedSnapshot(unlockAt));
  const { snapshot, now } = useTrustedClock(simulated);

  const [remainingMs, setRemainingMs] = useState<number | null>(null);
  const sawLockedRef = useRef(false);
  const latchedRef = useRef(false);
  const [unlockedLive, setUnlockedLive] = useState(false);

  useEffect(() => {
    if (!snapshot) return;

    let timer: ReturnType<typeof setTimeout> | undefined;

    const tick = () => {
      clearTimeout(timer);
      const remaining = Math.max(0, unlockAt - now());
      setRemainingMs(remaining);

      if (remaining > 0) {
        sawLockedRef.current = true;
        // +8 ms so we land just after the boundary, never just before it.
        timer = setTimeout(tick, Math.max(16, msUntilNextSecondBoundary(remaining) + 8));
      } else {
        // Once a trusted source says "unlocked", stay unlocked even if a later
        // re-sync shifts the offset by a few milliseconds.
        if (snapshot.source !== "device") latchedRef.current = true;
        if (sawLockedRef.current) setUnlockedLive(true);
      }
    };

    tick();

    // Background tabs throttle timers: recompute as soon as the tab is visible.
    const onVisibility = () => {
      if (!document.hidden) tick();
    };
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      clearTimeout(timer);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [snapshot, now, unlockAt]);

  if (!snapshot || remainingMs === null) {
    return { phase: "syncing", remainingMs: 0, source: snapshot?.source ?? null, unlockedLive: false };
  }

  const unlocked = latchedRef.current || remainingMs <= 0;
  return {
    phase: unlocked ? "unlocked" : "locked",
    remainingMs: unlocked ? 0 : remainingMs,
    source: snapshot.source,
    unlockedLive: unlocked && unlockedLive,
  };
}
