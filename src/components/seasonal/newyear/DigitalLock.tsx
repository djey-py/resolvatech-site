import { motion } from "framer-motion";

interface Props {
  /** Plays the opening animation (shackle pops, lock dissolves). */
  opening: boolean;
  /** Last seconds before the unlock: faster pulse. */
  imminent: boolean;
}

/** An elegant "digital padlock" with circuit traces carrying data pulses. */
export function DigitalLock({ opening, imminent }: Props) {
  return (
    <motion.div
      className={`ny-lock relative ${imminent ? "ny-lock--imminent" : ""}`}
      animate={
        opening
          ? { scale: [1, 1.08, 1.6], opacity: [1, 1, 0], filter: ["blur(0px)", "blur(0px)", "blur(14px)"] }
          : { scale: 1, opacity: 1, filter: "blur(0px)" }
      }
      transition={opening ? { duration: 1.25, times: [0, 0.45, 1], ease: "easeInOut" } : { duration: 0.4 }}
      aria-hidden="true"
    >
      <div className="ny-lock-glow" />
      <svg viewBox="-120 -100 240 200" className="relative h-full w-full overflow-visible">
        <defs>
          <linearGradient id="ny-shackle" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#fde68a" />
            <stop offset="0.5" stopColor="#22c55e" />
            <stop offset="1" stopColor="#15803d" />
          </linearGradient>
          <linearGradient id="ny-body" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#0f2a1a" stopOpacity="0.95" />
            <stop offset="1" stopColor="#050c08" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        {/* orbit rings */}
        <g className="ny-orbit">
          <circle r="86" fill="none" stroke="#22c55e" strokeOpacity="0.28" strokeWidth="1" strokeDasharray="2 7" />
        </g>
        <g className="ny-orbit ny-orbit--reverse">
          <circle r="72" fill="none" stroke="#facc15" strokeOpacity="0.25" strokeWidth="1" strokeDasharray="22 10 4 10" />
        </g>

        {/* circuit traces */}
        <g fill="none" strokeWidth="1.4" strokeLinecap="round">
          {[
            "M -42 18 H -78 L -92 4 H -118",
            "M -42 34 H -70 L -84 48 H -112",
            "M 42 18 H 78 L 92 4 H 118",
            "M 42 34 H 70 L 84 48 H 112",
          ].map((d, i) => (
            <g key={i}>
              <path d={d} stroke="#22c55e" strokeOpacity="0.25" />
              <path d={d} stroke={i % 2 ? "#facc15" : "#4ade80"} className="ny-trace" style={{ animationDelay: `${i * -0.6}s` }} />
            </g>
          ))}
          {[
            [-118, 4],
            [-112, 48],
            [118, 4],
            [112, 48],
          ].map(([x, y], i) => (
            <circle key={i} cx={x} cy={y} r="2.6" fill="#22c55e" fillOpacity="0.8" stroke="none" />
          ))}
        </g>

        {/* shackle */}
        <motion.path
          d="M -24 -6 V -34 A 24 24 0 0 1 24 -34 V -6"
          fill="none"
          stroke="url(#ny-shackle)"
          strokeWidth="9"
          strokeLinecap="round"
          animate={opening ? { y: [0, -20, -16], rotate: [0, 0, 18] } : { y: 0, rotate: 0 }}
          style={{ originX: "24px", originY: "-6px" }}
          transition={{ duration: 0.7, ease: [0.34, 1.56, 0.64, 1] }}
        />

        {/* body */}
        <rect x="-44" y="-10" width="88" height="70" rx="14" fill="url(#ny-body)" stroke="#22c55e" strokeOpacity="0.7" strokeWidth="1.5" />
        <rect x="-38" y="-4" width="76" height="58" rx="10" fill="none" stroke="#facc15" strokeOpacity="0.18" strokeWidth="1" />
        {/* chip pattern */}
        <g stroke="#22c55e" strokeOpacity="0.22" strokeWidth="1">
          <path d="M -30 6 H -16 M -30 14 H -20 M 16 6 H 30 M 20 14 H 30 M -30 42 H -14 M 14 42 H 30" />
        </g>

        {/* keyhole */}
        <g className="ny-keyhole">
          <circle cx="0" cy="18" r="8" fill="#22c55e" />
          <path d="M -4 22 L -6 38 H 6 L 4 22 Z" fill="#22c55e" />
        </g>
      </svg>
    </motion.div>
  );
}
