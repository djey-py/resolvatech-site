import { memo, useCallback, useRef, useState } from "react";
import { motion, useAnimate } from "framer-motion";
import { Gifts } from "./Gifts";
import {
  GARLANDS,
  LIGHTS,
  ORNAMENTS,
  SPARKLES,
  TIERS,
  VIEW_H,
  VIEW_W,
  pctW,
  pos,
  tierPath,
  tierRimPath,
  type Ornament,
} from "./treeGeometry";

export type LightMode = "twinkle" | "chase" | "party";

function starPath(cx: number, cy: number, outer: number, inner: number) {
  let d = "";
  for (let i = 0; i < 10; i++) {
    const r = i % 2 === 0 ? outer : inner;
    const a = -Math.PI / 2 + (i * Math.PI) / 5;
    d += `${i === 0 ? "M" : "L"} ${cx + r * Math.cos(a)} ${cy + r * Math.sin(a)} `;
  }
  return `${d}Z`;
}

const STAR = { x: 200, y: 60 };

/** The static part of the tree — rendered once, never re-painted by animations. */
const TreeBody = memo(function TreeBody() {
  return (
    <svg
      viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
      className="absolute inset-0 h-full w-full overflow-visible"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="xt-foliage" gradientUnits="userSpaceOnUse" x1="20" y1="0" x2="380" y2="0">
          <stop offset="0" stopColor="#2a9d5c" />
          <stop offset="0.35" stopColor="#1c8048" />
          <stop offset="0.62" stopColor="#11612f" />
          <stop offset="1" stopColor="#073a1c" />
        </linearGradient>
        <linearGradient id="xt-shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.08" />
          <stop offset="0.55" stopColor="#000000" stopOpacity="0" />
          <stop offset="1" stopColor="#000000" stopOpacity="0.4" />
        </linearGradient>
        <pattern id="xt-needles" width="14" height="9" patternUnits="userSpaceOnUse">
          <path d="M0 9 L7 1 L14 9" fill="none" stroke="#000" strokeOpacity="0.22" strokeWidth="1" />
          <path d="M3 9 L7 4.5 L11 9" fill="none" stroke="#bbf7d0" strokeOpacity="0.07" strokeWidth="1" />
        </pattern>
        <linearGradient id="xt-trunk" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b220f" />
          <stop offset="0.45" stopColor="#7a4a24" />
          <stop offset="1" stopColor="#2e1a0b" />
        </linearGradient>
        <linearGradient id="xt-tinsel" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#fde68a" />
          <stop offset="0.3" stopColor="#f5b942" />
          <stop offset="0.6" stopColor="#b7791f" />
          <stop offset="1" stopColor="#fde68a" />
        </linearGradient>
        <linearGradient id="xt-star" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fffbe0" />
          <stop offset="0.45" stopColor="#facc15" />
          <stop offset="1" stopColor="#e08a00" />
        </linearGradient>
        <radialGradient id="xt-ground" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#dbeafe" stopOpacity="0.12" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* snowy ground glow */}
      <ellipse cx="200" cy="540" rx="205" ry="30" fill="url(#xt-ground)" />

      {/* trunk */}
      <rect x="183" y="440" width="34" height="66" rx="4" fill="url(#xt-trunk)" />

      {/* tiers, bottom → top so upper tiers overlap lower ones */}
      {[...TIERS.keys()].reverse().map((i) => {
        const tier = TIERS[i];
        const d = tierPath(tier);
        const garland = i > 0 ? GARLANDS[i - 1] : null;
        return (
          <g key={i}>
            <path d={tierPath(tier, 8)} fill="#03200d" />
            <path d={d} fill="url(#xt-foliage)" />
            <path d={d} fill="url(#xt-needles)" />
            <path d={d} fill="url(#xt-shade)" />
            {/* frosty snow on the branch tips */}
            <path d={tierRimPath(tier)} fill="none" stroke="#ffffff" strokeOpacity="0.16" strokeWidth="6" strokeLinecap="round" />
            <path
              d={tierRimPath(tier)}
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.75"
              strokeWidth="2.4"
              strokeLinecap="round"
              strokeDasharray="0.5 7"
            />
            {garland && (
              <>
                <path d={garland.d} fill="none" stroke="#4a3208" strokeOpacity="0.5" strokeWidth="5" transform="translate(0 2)" />
                <path d={garland.d} fill="none" stroke="url(#xt-tinsel)" strokeWidth="3.4" strokeLinecap="round" />
                <path
                  d={garland.d}
                  fill="none"
                  stroke="#fffbe6"
                  strokeOpacity="0.85"
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  strokeDasharray="1.5 7"
                />
              </>
            )}
          </g>
        );
      })}

      {/* star */}
      <path d={starPath(STAR.x, STAR.y, 31, 13)} fill="url(#xt-star)" stroke="#fff3b0" strokeWidth="1.4" strokeLinejoin="round" />
      <path d={starPath(STAR.x, STAR.y - 2, 13, 5.5)} fill="#fffbea" opacity="0.65" />
    </svg>
  );
});

function Bauble({ ornament, onBurst }: { ornament: Ornament; onBurst: (x: number, y: number) => void }) {
  const [scope, animate] = useAnimate();

  const jingle = () => {
    animate(scope.current, { rotate: [0, -22, 16, -10, 6, 0] }, { duration: 0.9, ease: "easeOut" });
    onBurst(ornament.x, ornament.y);
  };

  return (
    <span
      className="xmas-ornament-wrap"
      style={{ ...pos(ornament.x, ornament.y), width: pctW(ornament.r * 2), ["--d" as string]: `${ornament.swingDelay}s` }}
    >
      <span ref={scope} className="xmas-ornament-hit" onPointerDown={jingle}>
        <span className={`xmas-ornament xmas-ornament--${ornament.kind}`} />
      </span>
    </span>
  );
}

interface BurstItem {
  id: number;
  x: number;
  y: number;
  big: boolean;
}

const BURST_COLORS = ["#FACC15", "#FFFFFF", "#4ADE80", "#FF5A6A", "#FDE68A"];

function Burst({ x, y, big }: Omit<BurstItem, "id">) {
  const count = big ? 14 : 8;
  const dist = big ? 70 : 34;
  return (
    <span className="pointer-events-none absolute" style={pos(x, y)}>
      {Array.from({ length: count }, (_, i) => {
        const a = (i / count) * Math.PI * 2;
        return (
          <motion.span
            key={i}
            className="xmas-burst-dot"
            style={{ background: BURST_COLORS[i % BURST_COLORS.length], color: BURST_COLORS[i % BURST_COLORS.length] }}
            initial={{ x: 0, y: 0, scale: 1, opacity: 1 }}
            animate={{ x: Math.cos(a) * dist, y: Math.sin(a) * dist + (big ? 12 : 6), scale: 0.2, opacity: 0 }}
            transition={{ duration: big ? 1 : 0.7, ease: [0.16, 1, 0.3, 1] }}
          />
        );
      })}
    </span>
  );
}

interface ChristmasTreeProps {
  mode: LightMode;
  onStarActivate?: () => void;
}

export function ChristmasTree({ mode, onStarActivate }: ChristmasTreeProps) {
  const [bursts, setBursts] = useState<BurstItem[]>([]);
  const nextId = useRef(0);

  const addBurst = useCallback((x: number, y: number, big = false) => {
    const id = ++nextId.current;
    setBursts((list) => [...list.slice(-8), { id, x, y, big }]);
    window.setTimeout(() => setBursts((list) => list.filter((b) => b.id !== id)), 1100);
  }, []);

  const activateStar = () => {
    addBurst(STAR.x, STAR.y, true);
    onStarActivate?.();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 40, scale: 0.94 }}
      whileInView={{ opacity: 1, y: 0, scale: 1 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
      className={`xmas-tree lights-${mode} relative mx-auto aspect-[400/560] w-full max-w-[290px] sm:max-w-[360px] lg:max-w-[440px]`}
    >
      {/* warm halo behind the tree */}
      <div className="xmas-tree-halo" aria-hidden="true" />

      <TreeBody />

      <div className="absolute inset-0" aria-hidden="true">
        {/* star glow + rotating rays */}
        <span className="xmas-star-rays" style={{ ...pos(STAR.x, STAR.y), width: pctW(190) }} />
        <span className="xmas-star-glow" style={{ ...pos(STAR.x, STAR.y), width: pctW(120) }} />

        {LIGHTS.map((l) => (
          <span
            key={l.index}
            className="xmas-light"
            style={{
              ...pos(l.x, l.y),
              ["--c" as string]: l.color,
              ["--d" as string]: `${l.delay}s`,
              ["--dur" as string]: `${l.duration}s`,
              ["--i" as string]: l.index,
            }}
          />
        ))}

        {SPARKLES.map((s, i) => (
          <span
            key={i}
            className="xmas-sparkle"
            style={{ ...pos(s.x, s.y), width: s.size, height: s.size, ["--d" as string]: `${s.delay}s` }}
          />
        ))}
      </div>

      {/* interactive baubles (pointer only — purely decorative for assistive tech) */}
      <div className="absolute inset-0" aria-hidden="true">
        {ORNAMENTS.map((o) => (
          <Bauble key={o.id} ornament={o} onBurst={addBurst} />
        ))}
      </div>

      <Gifts />

      {/* the star is the accessible interaction */}
      <button
        type="button"
        onClick={activateStar}
        className="xmas-star-button"
        style={{ ...pos(STAR.x, STAR.y), width: pctW(84) }}
        aria-label="Tocar na estrela: lançar brilhos e uma rajada de neve"
        title="Toque na estrela ✨"
      />

      <div className="pointer-events-none absolute inset-0">
        {bursts.map((b) => (
          <Burst key={b.id} x={b.x} y={b.y} big={b.big} />
        ))}
      </div>
    </motion.div>
  );
}
