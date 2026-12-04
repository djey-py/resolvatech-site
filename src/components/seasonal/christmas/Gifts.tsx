import { motion } from "framer-motion";
import { VIEW_H, VIEW_W } from "./treeGeometry";

interface GiftSpec {
  id: string;
  /** left edge in tree coordinates */
  x: number;
  w: number;
  h: number;
  body: string;
  lid: string;
  shade: string;
  ribbon: string;
  dots?: string;
  delay: number;
  z: number;
  tilt: number;
}

const GROUND = 552;
const BOW = 20;

const GIFTS: GiftSpec[] = [
  { id: "green", x: 34, w: 64, h: 84, body: "#15803d", lid: "#22a050", shade: "#0b4d24", ribbon: "#FACC15", delay: 0.15, z: 1, tilt: -2 },
  { id: "red", x: 92, w: 104, h: 70, body: "#c81e2c", lid: "#e23a46", shade: "#7a0f18", ribbon: "#FACC15", delay: 0, z: 3, tilt: 1 },
  { id: "gold", x: 200, w: 78, h: 60, body: "#e3a521", lid: "#f6c445", shade: "#9a6a0c", ribbon: "#c81e2c", dots: "#fff3c4", delay: 0.3, z: 2, tilt: -1 },
  { id: "white", x: 270, w: 58, h: 44, body: "#f3f4f6", lid: "#ffffff", shade: "#b9bec7", ribbon: "#dc2626", delay: 0.45, z: 4, tilt: 2 },
  { id: "wine", x: 318, w: 52, h: 74, body: "#9f1239", lid: "#be185d", shade: "#5c0a22", ribbon: "#4ADE80", delay: 0.6, z: 1, tilt: -1 },
];

function GiftBox({ g }: { g: GiftSpec }) {
  const lidH = Math.max(10, g.h * 0.2);
  const rw = Math.max(7, g.w * 0.13);
  const cx = g.w / 2;
  const totalH = g.h + BOW;
  return (
    <svg viewBox={`-4 0 ${g.w + 8} ${totalH}`} className="h-full w-full overflow-visible" aria-hidden="true">
      {/* body */}
      <rect x="2" y={BOW + lidH - 2} width={g.w - 4} height={g.h - lidH + 2} rx="2" fill={g.body} />
      {g.dots &&
        Array.from({ length: 6 }, (_, i) => (
          <circle
            key={i}
            cx={8 + ((i * 37) % (g.w - 16))}
            cy={BOW + lidH + 8 + ((i * 23) % (g.h - lidH - 14))}
            r="2.6"
            fill={g.dots}
            opacity="0.8"
          />
        ))}
      <rect x={g.w * 0.64} y={BOW + lidH - 2} width={g.w * 0.36 - 2} height={g.h - lidH + 2} fill={g.shade} opacity="0.45" />
      {/* lid */}
      <rect x="-3" y={BOW} width={g.w + 6} height={lidH} rx="2.5" fill={g.lid} />
      <rect x="-3" y={BOW + lidH - 3} width={g.w + 6} height="3" fill="#000" opacity="0.18" />
      <rect x="-1" y={BOW + 1.5} width={g.w + 2} height="1.6" rx="0.8" fill="#fff" opacity="0.35" />
      {/* ribbon */}
      <rect x={cx - rw / 2} y={BOW} width={rw} height={g.h} fill={g.ribbon} />
      <rect x={cx - rw / 2} y={BOW} width={rw * 0.35} height={g.h} fill="#fff" opacity="0.25" />
      {/* bow */}
      <g fill={g.ribbon} stroke="#000" strokeOpacity="0.18" strokeWidth="1">
        <ellipse cx={cx - 10} cy={BOW - 6} rx="11" ry="6.5" transform={`rotate(-24 ${cx - 10} ${BOW - 6})`} />
        <ellipse cx={cx + 10} cy={BOW - 6} rx="11" ry="6.5" transform={`rotate(24 ${cx + 10} ${BOW - 6})`} />
        <path d={`M ${cx - 3} ${BOW} l -7 12 l 5 -1 z M ${cx + 3} ${BOW} l 7 12 l -5 -1 z`} />
        <circle cx={cx} cy={BOW - 2} r="4.2" />
      </g>
      <circle cx={cx - 1.2} cy={BOW - 3.4} r="1.4" fill="#fff" opacity="0.55" />
    </svg>
  );
}

export function Gifts() {
  return (
    <div className="pointer-events-none absolute inset-0">
      {GIFTS.map((g) => {
        const totalH = g.h + BOW;
        return (
          <motion.div
            key={g.id}
            className="pointer-events-auto absolute"
            style={{
              left: `${((g.x - 4) / VIEW_W) * 100}%`,
              top: `${((GROUND - totalH) / VIEW_H) * 100}%`,
              width: `${((g.w + 8) / VIEW_W) * 100}%`,
              height: `${(totalH / VIEW_H) * 100}%`,
              zIndex: g.z,
              transformOrigin: "50% 100%",
            }}
            initial={{ opacity: 0, y: 46, scale: 0.55, rotate: g.tilt * 4 }}
            whileInView={{ opacity: 1, y: 0, scale: 1, rotate: g.tilt }}
            whileHover={{ y: -7, rotate: -g.tilt * 2, transition: { type: "spring", stiffness: 400, damping: 12 } }}
            viewport={{ once: true, margin: "-40px" }}
            transition={{ type: "spring", stiffness: 210, damping: 15, delay: 0.5 + g.delay }}
          >
            <GiftBox g={g} />
          </motion.div>
        );
      })}
    </div>
  );
}
