import { memo } from "react";
import { seededRandom } from "../shared/useAnimatedCanvas";

const rng = seededRandom(1225);

const STARS = Array.from({ length: 38 }, () => ({
  left: rng() * 100,
  top: rng() * 70,
  size: 1 + rng() * 2.2,
  delay: -rng() * 5,
  duration: 2.5 + rng() * 3.5,
}));

const BOKEH = [
  { left: 8, top: 18, size: 220, color: "rgba(220,38,38,0.20)", delay: 0 },
  { left: 78, top: 12, size: 260, color: "rgba(250,204,21,0.14)", delay: -3 },
  { left: 62, top: 58, size: 320, color: "rgba(220,38,38,0.16)", delay: -6 },
  { left: 22, top: 70, size: 240, color: "rgba(34,197,94,0.14)", delay: -2 },
  { left: 92, top: 70, size: 180, color: "rgba(34,197,94,0.12)", delay: -4 },
  { left: 45, top: 8, size: 160, color: "rgba(255,255,255,0.06)", delay: -1 },
];

const BULB_COLORS = ["#FF4D5E", "#FACC15", "#4ADE80", "#FFF4D6"];

/** Gradients, bokeh lights and twinkling stars behind the Christmas scene. */
export const ChristmasBackdrop = memo(function ChristmasBackdrop() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      <div className="xmas-backdrop absolute inset-0" />
      {BOKEH.map((b, i) => (
        <span
          key={i}
          className="xmas-bokeh"
          style={{
            left: `${b.left}%`,
            top: `${b.top}%`,
            width: b.size,
            height: b.size,
            background: `radial-gradient(circle, ${b.color} 0%, transparent 68%)`,
            ["--d" as string]: `${b.delay}s`,
          }}
        />
      ))}
      {STARS.map((s, i) => (
        <span
          key={i}
          className="xmas-bg-star"
          style={{
            left: `${s.left}%`,
            top: `${s.top}%`,
            width: s.size,
            height: s.size,
            ["--d" as string]: `${s.delay}s`,
            ["--dur" as string]: `${s.duration}s`,
          }}
        />
      ))}
      {/* edge fades into the rest of the site */}
      <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
});

/** A string of festive bulbs hanging along the top of the section. */
export const Garland = memo(function Garland() {
  const segments = 14;
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[3] flex" aria-hidden="true">
      {Array.from({ length: segments }, (_, i) => (
        <div key={i} className={`relative h-10 flex-1 ${i >= 8 ? "hidden md:block" : ""} ${i >= 11 ? "md:hidden lg:block" : ""}`}>
          <svg viewBox="0 0 100 30" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-7 w-full">
            <path d="M0 2 Q50 30 100 2" fill="none" stroke="#1f2a22" strokeWidth="2.2" vectorEffect="non-scaling-stroke" />
            <path d="M0 2 Q50 30 100 2" fill="none" stroke="#14532d" strokeWidth="1" vectorEffect="non-scaling-stroke" />
          </svg>
          <span
            className="xmas-bulb"
            style={{
              ["--c" as string]: BULB_COLORS[i % BULB_COLORS.length],
              ["--d" as string]: `${-(i * 0.37) % 3}s`,
            }}
          />
        </div>
      ))}
    </div>
  );
});

/** Large swinging baubles hanging from the top corners (desktop only). */
export function HangingOrnaments() {
  const items = [
    { side: "left-[4%]", len: 120, size: 54, kind: "red", delay: 0 },
    { side: "left-[10%]", len: 70, size: 38, kind: "gold", delay: -1.4 },
    { side: "right-[5%]", len: 96, size: 50, kind: "gold", delay: -0.8 },
    { side: "right-[11%]", len: 150, size: 40, kind: "green", delay: -2.2 },
  ];
  return (
    <div className="pointer-events-none absolute inset-x-0 top-0 z-[2] hidden xl:block" aria-hidden="true">
      {items.map((o, i) => (
        <div key={i} className={`xmas-hanging absolute top-0 ${o.side}`} style={{ ["--d" as string]: `${o.delay}s` }}>
          <div className="mx-auto w-px bg-gradient-to-b from-transparent via-[#facc15]/50 to-[#facc15]/80" style={{ height: o.len }} />
          <div className={`xmas-ornament xmas-ornament--${o.kind} xmas-ornament--big`} style={{ width: o.size, height: o.size }} />
        </div>
      ))}
    </div>
  );
}

/** Soft snow drift along the bottom edge. */
export function SnowDrift() {
  return (
    <svg
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-x-0 bottom-0 z-[4] h-16 w-full md:h-24"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="xmas-drift" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.16" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path d="M0 70 C 180 30 320 90 520 60 S 860 20 1040 58 S 1320 40 1440 64 V120 H0 Z" fill="url(#xmas-drift)" />
      <path
        d="M0 70 C 180 30 320 90 520 60 S 860 20 1040 58 S 1320 40 1440 64"
        fill="none"
        stroke="#ffffff"
        strokeOpacity="0.28"
        strokeWidth="1.5"
        vectorEffect="non-scaling-stroke"
      />
    </svg>
  );
}

export function HollySprig({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 40" className={className} aria-hidden="true">
      <path d="M32 22 C 22 6, 6 8, 2 16 C 8 16, 10 22, 6 26 C 14 24, 18 30, 16 34 C 24 28, 30 30, 32 22 Z" fill="#15803d" />
      <path d="M32 22 C 42 6, 58 8, 62 16 C 56 16, 54 22, 58 26 C 50 24, 46 30, 48 34 C 40 28, 34 30, 32 22 Z" fill="#166534" />
      <path d="M32 22 C 24 16 12 15 4 16 M32 22 C 40 16 52 15 60 16" stroke="#0b3d1f" strokeWidth="1" fill="none" />
      <circle cx="28" cy="24" r="4.5" fill="#dc2626" />
      <circle cx="36" cy="24" r="4.5" fill="#b91c1c" />
      <circle cx="32" cy="19" r="4.5" fill="#ef4444" />
      <circle cx="30.5" cy="17.5" r="1.3" fill="#fff" opacity="0.7" />
    </svg>
  );
}
