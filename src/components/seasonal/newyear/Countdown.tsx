import { AnimatePresence, motion } from "framer-motion";
import { getCountdownParts, pad2 } from "../../../seasonal/time/angolaTime";

function RollingDigit({ char }: { char: string }) {
  return (
    <span className="ny-digit-slot">
      <AnimatePresence initial={false} mode="popLayout">
        <motion.span
          key={char}
          className="ny-digit-char"
          initial={{ y: "-45%", opacity: 0, filter: "blur(6px)" }}
          animate={{ y: "0%", opacity: 1, filter: "blur(0px)" }}
          exit={{ y: "45%", opacity: 0, filter: "blur(6px)" }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        >
          {char}
        </motion.span>
      </AnimatePresence>
    </span>
  );
}

interface Props {
  remainingMs: number;
  /** While the trusted time is being fetched, show placeholders. */
  syncing: boolean;
}

export function Countdown({ remainingMs, syncing }: Props) {
  const { days, hours, minutes, seconds } = getCountdownParts(remainingMs);
  const units = [
    { label: "Dias", value: days },
    { label: "Horas", value: hours },
    { label: "Minutos", value: minutes },
    { label: "Segundos", value: seconds },
  ];
  const imminent = !syncing && remainingMs <= 60_000;

  const spoken = syncing
    ? "A sincronizar a hora oficial"
    : `Faltam ${days} dias, ${hours} horas, ${minutes} minutos e ${seconds} segundos`;

  return (
    <div role="timer" aria-label={spoken} className={`ny-countdown ${imminent ? "ny-countdown--imminent" : ""}`}>
      <div className="grid grid-cols-4 gap-2 sm:gap-4 md:gap-5">
        {units.map((unit) => (
          <div key={unit.label} className="ny-glass relative flex flex-col items-center rounded-xl px-1 py-3 sm:rounded-2xl sm:px-4 sm:py-5 md:px-6">
            <span className="ny-count-value" aria-hidden="true">
              {syncing
                ? "--"
                : pad2(unit.value)
                    .split("")
                    .map((c, i) => <RollingDigit key={i} char={c} />)}
            </span>
            <span className="mt-1 font-mono text-[9px] uppercase tracking-[0.18em] text-text-muted sm:mt-2 sm:text-[11px] sm:tracking-[0.25em]">
              {unit.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
