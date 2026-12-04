import { useRef, useState } from "react";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { getWhatsAppUrl } from "../../../data";
import { CHRISTMAS_YEAR } from "../seasonalConfig";
import "../seasonal.css";
import { ChristmasTree, type LightMode } from "./ChristmasTree";
import { ChristmasBackdrop, Garland, HangingOrnaments, HollySprig, SnowDrift } from "./ChristmasDecor";
import { Snowfall, type SnowfallHandle } from "./Snowfall";

const container: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 26 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
};

const LIGHT_MODES: { id: LightMode; label: string }[] = [
  { id: "twinkle", label: "Cintilar" },
  { id: "chase", label: "Cascata" },
  { id: "party", label: "Festa" },
];

export function ChristmasSection() {
  const snowRef = useRef<SnowfallHandle>(null);
  const [mode, setMode] = useState<LightMode>("twinkle");

  return (
    <MotionConfig reducedMotion="user">
      <section
        id="natal"
        aria-labelledby="natal-title"
        className="relative isolate overflow-hidden pb-24 pt-28 md:pb-32 md:pt-36"
      >
        <ChristmasBackdrop />
        <Snowfall ref={snowRef} className="absolute inset-0 z-[1] h-full w-full" />
        <Garland />
        <HangingOrnaments />

        <div className="relative z-10 mx-auto grid max-w-7xl items-center gap-14 px-4 sm:px-6 lg:grid-cols-[1.05fr_1fr] lg:gap-10 lg:px-8">
          {/* ---------- message ---------- */}
          <motion.div
            variants={container}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            className="relative text-center lg:text-left"
          >
            <motion.div variants={item} className="mb-6 flex justify-center lg:justify-start">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#facc15]/30 bg-[#facc15]/[0.07] px-4 py-1.5 font-mono text-[11px] uppercase tracking-[0.2em] text-[#fde68a]">
                <span aria-hidden="true">❄</span> Edição especial · Natal {CHRISTMAS_YEAR}
              </span>
            </motion.div>

            <motion.p variants={item} className="xmas-script relative inline-block" aria-hidden="true">
              Feliz Natal!
              <HollySprig className="absolute -right-10 -top-3 w-12 rotate-12 sm:-right-14 sm:w-16" />
            </motion.p>

            <motion.h2
              id="natal-title"
              variants={item}
              className="mt-4 font-heading text-3xl font-bold leading-tight tracking-tight text-text-primary sm:text-4xl md:text-5xl"
            >
              <span className="sr-only">Feliz Natal! </span>O Natal chegou à{" "}
              <span className="whitespace-nowrap">
                <span className="text-accent">Resolva</span>
                <span className="text-[#ff4d5e]">Tech</span>!
              </span>
            </motion.h2>

            <motion.p
              variants={item}
              className="mx-auto mt-6 max-w-xl text-base leading-relaxed text-[#e7e5e4] md:text-lg lg:mx-0"
            >
              Que esta época seja repleta de paz, união, alegria e novas oportunidades. Agradecemos a todos os clientes e
              parceiros que fizeram parte da nossa jornada.
            </motion.p>

            <motion.p
              variants={item}
              className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-text-secondary lg:mx-0"
            >
              Obrigado por confiar nas nossas soluções e por fazer parte da nossa história.
            </motion.p>

            <motion.div variants={item} className="mt-8 flex justify-center lg:justify-start">
              <div className="xmas-signature relative rounded-2xl px-5 py-4 text-left sm:px-6">
                <div className="font-heading text-lg font-bold tracking-tight text-text-primary">
                  RESOLVA<span className="text-accent">TECH</span>{" "}
                  <span className="font-medium text-[#fde68a]">Studio</span>
                </div>
                <div className="mt-1 text-sm text-text-secondary">Problemas reais. Soluções sob medida.</div>
              </div>
            </motion.div>

            <motion.div variants={item} className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
              <a
                href={getWhatsAppUrl("Olá, ResolvaTech! Feliz Natal! 🎄 Gostaria de falar sobre um projeto.")}
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#c81e2c] to-[#e23a46] px-6 py-3 text-sm font-semibold text-white shadow-[0_0_30px_rgba(226,58,70,0.35)] transition-transform duration-300 hover:-translate-y-0.5"
              >
                <span aria-hidden="true">🎁</span> Celebrar connosco no WhatsApp
                <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
              </a>
            </motion.div>
          </motion.div>

          {/* ---------- tree ---------- */}
          <div className="relative">
            <ChristmasTree mode={mode} onStarActivate={() => snowRef.current?.gust()} />

            <div className="relative z-10 mt-6 flex flex-col items-center gap-3">
              <div
                role="radiogroup"
                aria-label="Efeito das luzes da árvore"
                className="inline-flex rounded-full border border-white/10 bg-black/40 p-1 backdrop-blur-md"
              >
                {LIGHT_MODES.map((m) => (
                  <button
                    key={m.id}
                    type="button"
                    role="radio"
                    aria-checked={mode === m.id}
                    onClick={() => setMode(m.id)}
                    className={`min-h-11 min-w-[5.5rem] rounded-full px-4 text-sm font-medium transition-colors duration-300 ${
                      mode === m.id
                        ? "bg-gradient-to-r from-[#facc15] to-[#f59e0b] text-[#1a1205] shadow-[0_0_18px_rgba(250,204,21,0.35)]"
                        : "text-text-secondary hover:text-text-primary"
                    }`}
                  >
                    {m.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-text-muted">Toque na estrela ou nas bolas da árvore ✨</p>
            </div>
          </div>
        </div>

        <SnowDrift />
      </section>
    </MotionConfig>
  );
}
