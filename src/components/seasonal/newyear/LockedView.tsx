import { useRef } from "react";
import { AnimatePresence, motion, type Variants } from "framer-motion";
import type { TimeSource } from "../../../seasonal/time/trustedClock";
import { NEW_YEAR_UNLOCK_LABEL } from "../seasonalConfig";
import { AmbientParticles } from "./AmbientParticles";
import { Countdown } from "./Countdown";
import { DigitalLock } from "./DigitalLock";
import { NewYearBackdrop } from "./NewYearBackdrop";

const stagger: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.12 } } };
const rise: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

interface Props {
  remainingMs: number;
  syncing: boolean;
  opening: boolean;
  source: TimeSource | null;
}

function SyncStatus({ source, syncing }: { source: TimeSource | null; syncing: boolean }) {
  const text = syncing
    ? "A sincronizar com a hora oficial…"
    : source === "server"
      ? "Hora sincronizada com o servidor"
      : source === "simulated" && import.meta.env.DEV
        ? "Simulação de data (apenas em desenvolvimento)"
        : "Sem ligação ao servidor — a usar o relógio do dispositivo";
  const color = syncing ? "bg-[#facc15]" : source === "server" ? "bg-accent" : "bg-[#f97316]";
  return (
    <p className="mt-6 inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted" aria-live="polite">
      <span className={`h-1.5 w-1.5 rounded-full ${color} ${syncing ? "animate-pulse" : ""}`} />
      {text}
    </p>
  );
}

export function LockedView({ remainingMs, syncing, opening, source }: Props) {
  const stageRef = useRef<HTMLDivElement>(null);
  const frame = useRef(0);

  // Spotlight that partially reveals the silhouette under the pointer (CSS vars, no re-render).
  const onPointerMove = (e: React.PointerEvent) => {
    const el = stageRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      el.style.setProperty("--mx", `${x}px`);
      el.style.setProperty("--my", `${y}px`);
    });
  };

  const imminent = !syncing && remainingMs <= 10_000;

  return (
    <motion.div
      key="locked"
      className="relative"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, transition: { duration: 0.5 } }}
    >
      <NewYearBackdrop variant="locked" intense={opening} />
      <AmbientParticles className="absolute inset-0 z-[1] h-full w-full" intensity={opening ? 4 : imminent ? 2 : 1} />

      <motion.div
        variants={stagger}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-60px" }}
        className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 pb-24 pt-24 text-center sm:px-6 md:pb-32 md:pt-32"
      >
        <motion.span
          variants={rise}
          className="mb-8 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-accent/25 bg-accent/[0.06] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-accent sm:px-4 sm:text-[11px] sm:tracking-[0.2em]"
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" aria-hidden="true">
            <rect x="4" y="11" width="16" height="10" rx="2" />
            <path d="M8 11V7a4 4 0 0 1 8 0v4" />
          </svg>
          Experiência bloqueada · Ano Novo 2027
        </motion.span>

        {/* silhouette + lock */}
        <motion.div variants={rise} ref={stageRef} onPointerMove={onPointerMove} className="ny-silhouette-stage relative flex w-full items-center justify-center">
          <div className="ny-silhouette" aria-hidden="true">
            <span className="ny-silhouette-outline">2027</span>
            <span className="ny-silhouette-shimmer">2027</span>
            <span className="ny-silhouette-spot">2027</span>
          </div>
          <div className="relative z-10 h-36 w-44 sm:h-44 sm:w-56">
            <DigitalLock opening={opening} imminent={imminent} />
          </div>
        </motion.div>

        <motion.h2
          variants={rise}
          id="ano-novo-title"
          className="mt-6 max-w-3xl font-heading text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-4xl md:text-5xl"
        >
          Algo extraordinário está prestes a começar
          <span className="text-accent">...</span>
        </motion.h2>

        <motion.p variants={rise} className="mt-5 max-w-2xl text-base leading-relaxed text-text-secondary md:text-lg">
          Estamos a preparar a chegada de um novo ano. Uma nova oportunidade para transformar ideias em realidade.
        </motion.p>

        <motion.div variants={rise} className="mt-8 flex flex-col items-center gap-1">
          <p className="ny-unlock-label rounded-full px-5 py-2 text-sm text-text-primary sm:text-base">
            Desbloqueio oficial: <strong className="font-semibold text-[#facc15]">{NEW_YEAR_UNLOCK_LABEL}</strong>
          </p>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-text-muted">Hora de Angola · WAT (UTC+1)</span>
        </motion.div>

        <motion.div variants={rise} className="mt-10 w-full max-w-3xl">
          <AnimatePresence>
            {!opening && (
              <motion.div exit={{ opacity: 0, scale: 0.9, filter: "blur(8px)", transition: { duration: 0.5 } }}>
                <Countdown remainingMs={remainingMs} syncing={syncing} />
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        <motion.p variants={rise} className="mt-8 font-heading text-lg font-medium text-text-primary md:text-xl">
          O futuro está a segundos de começar.
        </motion.p>

        <motion.div variants={rise}>
          <SyncStatus source={source} syncing={syncing} />
        </motion.div>
      </motion.div>

      {/* unlock flash */}
      <AnimatePresence>
        {opening && (
          <motion.div
            className="ny-flash pointer-events-none absolute inset-0 z-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0, 1, 0.85] }}
            transition={{ duration: 1.6, times: [0, 0.55, 0.85, 1] }}
            aria-hidden="true"
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
