import { useEffect, useRef } from "react";
import { motion, type Variants } from "framer-motion";
import { getWhatsAppUrl } from "../../../data";
import { NEW_YEAR_UNLOCK_LABEL, SITE_URL, WHATSAPP_DISPLAY } from "../seasonalConfig";
import { AmbientParticles } from "./AmbientParticles";
import { Fireworks, type FireworksHandle } from "./Fireworks";
import { NewYearBackdrop } from "./NewYearBackdrop";
import { Year2027 } from "./Year2027";

interface Props {
  /** The visitor witnessed the unlock live → longer, more dramatic entrance. */
  celebrate: boolean;
}

export function UnlockedView({ celebrate }: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const fireworks = useRef<FireworksHandle>(null);
  const base = celebrate ? 1.3 : 0.5;

  const stagger: Variants = { hidden: {}, visible: { transition: { staggerChildren: 0.14, delayChildren: base } } };
  const rise: Variants = {
    hidden: { opacity: 0, y: 26, filter: "blur(6px)" },
    visible: { opacity: 1, y: 0, filter: "blur(0px)", transition: { duration: 0.8, ease: [0.16, 1, 0.3, 1] } },
  };

  useEffect(() => {
    if (celebrate) fireworks.current?.volley(6);
  }, [celebrate]);

  // Tap/click anywhere on the stage (except links & buttons) launches a firework there.
  const onPointerDown = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest("a, button")) return;
    const rect = rootRef.current?.getBoundingClientRect();
    if (!rect) return;
    fireworks.current?.launchAt(e.clientX - rect.left, e.clientY - rect.top);
  };

  return (
    <motion.div
      key="unlocked"
      ref={rootRef}
      className="relative cursor-crosshair"
      onPointerDown={onPointerDown}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <NewYearBackdrop variant="celebration" />
      <AmbientParticles className="absolute inset-0 z-[1] h-full w-full" intensity={1.6} goldRatio={0.55} />
      <Fireworks ref={fireworks} mode={celebrate ? "burst" : "calm"} className="absolute inset-0 z-[2] h-full w-full" />

      <div className="relative z-10 mx-auto flex max-w-5xl flex-col items-center px-4 pb-24 pt-24 text-center sm:px-6 md:pb-32 md:pt-32">
        <motion.span
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: celebrate ? 0.1 : 0, duration: 0.6 }}
          className="mb-6 inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-[#facc15]/30 bg-[#facc15]/[0.07] px-3 py-1.5 font-mono text-[9.5px] uppercase tracking-[0.12em] text-[#fde68a] sm:px-4 sm:text-[11px] sm:tracking-[0.2em]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-accent" /> Desbloqueado · {NEW_YEAR_UNLOCK_LABEL}
        </motion.span>

        <Year2027 cinematic={celebrate} trackRef={rootRef} />

        <motion.div variants={stagger} initial="hidden" animate="visible" className="flex flex-col items-center">
          <motion.h2
            variants={rise}
            id="ano-novo-title"
            className="ny-title mt-6 font-heading text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl"
          >
            FELIZ ANO NOVO 2027!
          </motion.h2>

          <motion.p variants={rise} className="mt-6 max-w-2xl text-base leading-relaxed text-[#e7e5e4] md:text-lg">
            Um novo ano começa. Novos desafios, novas oportunidades e novas possibilidades de transformar ideias em realidade.
          </motion.p>

          <motion.p variants={rise} className="mt-4 max-w-2xl text-base leading-relaxed text-text-secondary">
            Obrigado por fazer parte da nossa história. Em 2027, continuaremos a transformar problemas reais em soluções sob medida.
          </motion.p>

          <motion.p variants={rise} className="mt-10 font-heading text-2xl font-semibold text-text-primary md:text-3xl">
            Vamos construir algo <span className="text-accent">extraordinário</span> juntos?
          </motion.p>

          <motion.div variants={rise} className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <a
              href={getWhatsAppUrl("Olá, ResolvaTech! Feliz Ano Novo 2027! 🎆 Vamos construir algo extraordinário juntos?")}
              target="_blank"
              rel="noopener noreferrer"
              className="group inline-flex min-h-12 items-center justify-center gap-2 rounded-xl bg-accent px-7 py-3.5 text-sm font-semibold text-background transition-all duration-300 hover:bg-accent-hover glow-green"
            >
              Começar o meu projecto em 2027
              <span className="transition-transform duration-300 group-hover:translate-x-0.5">→</span>
            </a>
            <button
              type="button"
              onClick={() => fireworks.current?.volley(5)}
              className="inline-flex min-h-12 items-center justify-center gap-2 rounded-xl border border-[#facc15]/40 px-6 py-3.5 text-sm font-medium text-[#fde68a] transition-colors duration-300 hover:bg-[#facc15]/10"
            >
              <span aria-hidden="true">🎆</span> Lançar fogos
            </button>
          </motion.div>

          <motion.div variants={rise} className="ny-glass mt-12 w-full max-w-xl rounded-2xl px-6 py-6 text-left sm:px-8">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <div className="font-heading text-xl font-bold tracking-tight text-text-primary">
                  RESOLVA<span className="text-accent">TECH</span> <span className="font-medium text-[#fde68a]">Studio</span>
                </div>
                <div className="mt-1 text-sm text-text-secondary">Problemas reais. Soluções sob medida.</div>
              </div>
              <ul className="space-y-2 text-sm">
                <li>
                  <a href={SITE_URL} className="inline-flex min-h-8 items-center gap-2 text-text-secondary transition-colors hover:text-accent">
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" className="text-accent" aria-hidden="true">
                      <circle cx="12" cy="12" r="9" />
                      <path d="M3 12h18M12 3a14 14 0 0 1 0 18M12 3a14 14 0 0 0 0 18" />
                    </svg>
                    resolvatech.vercel.app
                  </a>
                </li>
                <li>
                  <a
                    href={getWhatsAppUrl("Olá, ResolvaTech! Feliz Ano Novo! 🎆")}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-2 text-text-secondary transition-colors hover:text-accent"
                  >
                    <svg width="15" height="15" viewBox="0 0 24 24" fill="currentColor" className="text-accent" aria-hidden="true">
                      <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2.05 22l5.25-1.38c1.45.79 3.08 1.21 4.74 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm0 1.67c4.55 0 8.24 3.69 8.24 8.24 0 4.55-3.69 8.24-8.24 8.24-1.5 0-2.92-.4-4.17-1.15l-.3-.18-3.12.82.83-3.04-.2-.31a8.2 8.2 0 0 1-1.26-4.38c0-4.55 3.69-8.24 8.22-8.24z" />
                    </svg>
                    WhatsApp: {WHATSAPP_DISPLAY}
                  </a>
                </li>
              </ul>
            </div>
          </motion.div>

          <motion.p variants={rise} className="mt-6 text-xs text-text-muted">
            Toque em qualquer ponto para lançar fogos de artifício ✨
          </motion.p>
        </motion.div>
      </div>
    </motion.div>
  );
}
