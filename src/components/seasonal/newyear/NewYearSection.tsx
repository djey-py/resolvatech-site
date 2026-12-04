import { useEffect, useState } from "react";
import { AnimatePresence, MotionConfig, useReducedMotion } from "framer-motion";
import { useUnlockCountdown } from "../../../seasonal/hooks/useUnlockCountdown";
import { NEW_YEAR_UNLOCK_AT } from "../seasonalConfig";
import "../seasonal.css";
import { LockedView } from "./LockedView";
import { UnlockedView } from "./UnlockedView";

/** Duration of the lock-opening sequence before the celebration is revealed. */
const OPENING_MS = 1700;

/**
 * Ano Novo 2027 — locked until 01/01/2027 00:00 (Africa/Luanda).
 * The celebration content is not rendered at all before the unlock.
 */
export function NewYearSection() {
  const { phase, remainingMs, source, unlockedLive } = useUnlockCountdown(NEW_YEAR_UNLOCK_AT);
  const reduced = useReducedMotion();
  const [revealed, setRevealed] = useState(false);
  const [opening, setOpening] = useState(false);

  useEffect(() => {
    if (phase !== "unlocked") {
      setRevealed(false);
      setOpening(false);
      return;
    }
    if (!unlockedLive) {
      setRevealed(true); // visitor arrived after the unlock: show it directly
      return;
    }
    setOpening(true);
    const timer = setTimeout(() => setRevealed(true), reduced ? 250 : OPENING_MS);
    return () => clearTimeout(timer);
  }, [phase, unlockedLive, reduced]);

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="ano-novo"
        aria-labelledby="ano-novo-title"
        data-phase={revealed ? "unlocked" : phase}
        className="relative isolate overflow-hidden bg-[#030304]"
      >
        <AnimatePresence mode="wait">
          {revealed ? (
            <UnlockedView key="unlocked" celebrate={unlockedLive} />
          ) : (
            <LockedView
              key="locked"
              remainingMs={remainingMs}
              syncing={phase === "syncing"}
              opening={opening}
              source={source}
            />
          )}
        </AnimatePresence>
      </section>
    </MotionConfig>
  );
}
