/**
 * Static geometry for the Christmas tree, computed once at module load.
 * Coordinate space: 400 × 560 (the tree's SVG viewBox).
 */
import { seededRandom } from "../shared/useAnimatedCanvas";

export const VIEW_W = 400;
export const VIEW_H = 560;
const CX = 200;

export interface Tier {
  top: number;
  bottom: number;
  w: number;
}

export const TIERS: Tier[] = [
  { top: 80, bottom: 160, w: 60 },
  { top: 112, bottom: 222, w: 94 },
  { top: 160, bottom: 292, w: 128 },
  { top: 220, bottom: 370, w: 160 },
  { top: 288, bottom: 452, w: 190 },
];

type Pt = { x: number; y: number };

const cubic = (p0: Pt, p1: Pt, p2: Pt, p3: Pt, t: number): Pt => {
  const u = 1 - t;
  return {
    x: u * u * u * p0.x + 3 * u * u * t * p1.x + 3 * u * t * t * p2.x + t * t * t * p3.x,
    y: u * u * u * p0.y + 3 * u * u * t * p1.y + 3 * u * t * t * p2.y + t * t * t * p3.y,
  };
};

const quad = (p0: Pt, p1: Pt, p2: Pt, t: number): Pt => {
  const u = 1 - t;
  return { x: u * u * p0.x + 2 * u * t * p1.x + t * t * p2.x, y: u * u * p0.y + 2 * u * t * p1.y + t * t * p2.y };
};

/** Half-width of a tier at a given y (follows the curved silhouette). */
function halfWidthAt(tier: Tier, y: number) {
  const h = tier.bottom - tier.top;
  const p0 = { x: 0, y: tier.top };
  const p1 = { x: tier.w * 0.18, y: tier.top + h * 0.35 };
  const p2 = { x: tier.w * 0.62, y: tier.top + h * 0.78 };
  const p3 = { x: tier.w, y: tier.bottom };
  let best = 0;
  for (let t = 0; t <= 1; t += 0.02) {
    const p = cubic(p0, p1, p2, p3, t);
    if (p.y <= y) best = p.x;
  }
  return best;
}

function scallops(tier: Tier, dy: number) {
  const n = Math.max(3, Math.round(tier.w / 26));
  const seg = (2 * tier.w) / n;
  let d = "";
  for (let i = 0; i < n; i++) {
    const x1 = CX + tier.w - seg * (i + 1);
    d += ` Q ${x1 + seg / 2} ${tier.bottom + 13 + dy} ${x1} ${tier.bottom + dy}`;
  }
  return d;
}

export function tierPath(tier: Tier, dy = 0) {
  const { top, bottom, w } = tier;
  const h = bottom - top;
  return (
    `M ${CX} ${top + dy}` +
    ` C ${CX + w * 0.18} ${top + h * 0.35 + dy} ${CX + w * 0.62} ${top + h * 0.78 + dy} ${CX + w} ${bottom + dy}` +
    scallops(tier, dy) +
    ` C ${CX - w * 0.62} ${top + h * 0.78 + dy} ${CX - w * 0.18} ${top + h * 0.35 + dy} ${CX} ${top + dy} Z`
  );
}

/** Just the scalloped bottom edge — used for the frosted/snowy rim. */
export function tierRimPath(tier: Tier) {
  return `M ${CX + tier.w} ${tier.bottom}` + scallops(tier, 0);
}

interface Garland {
  d: string;
  p0: Pt;
  p1: Pt;
  p2: Pt;
}

/** A gold tinsel strand draped diagonally across each tier (except the top one). */
export const GARLANDS: Garland[] = TIERS.slice(1).map((tier, i) => {
  const h = tier.bottom - tier.top;
  const flip = i % 2 === 0 ? 1 : -1;
  const yLow = tier.top + h * 0.86;
  const yHigh = tier.top + h * 0.6;
  const p0 = { x: CX - flip * halfWidthAt(tier, yLow) * 0.98, y: yLow };
  const p2 = { x: CX + flip * halfWidthAt(tier, yHigh) * 0.98, y: yHigh };
  const p1 = { x: CX - flip * tier.w * 0.05, y: tier.top + h * 1.0 };
  return { d: `M ${p0.x} ${p0.y} Q ${p1.x} ${p1.y} ${p2.x} ${p2.y}`, p0, p1, p2 };
});

export const LIGHT_COLORS = ["#FFD166", "#FF4D5E", "#4ADE80", "#FFF4D6", "#FACC15", "#FF6B6B"];

export interface Light {
  x: number;
  y: number;
  color: string;
  delay: number;
  duration: number;
  index: number;
}

const rng = seededRandom(2026);

export const LIGHTS: Light[] = (() => {
  const lights: Light[] = [];
  let index = 0;
  GARLANDS.forEach((g, gi) => {
    const tier = TIERS[gi + 1];
    const n = Math.round(tier.w / 21);
    for (let k = 0; k < n; k++) {
      const p = quad(g.p0, g.p1, g.p2, (k + 0.5) / n);
      lights.push({
        x: p.x,
        y: p.y + 3,
        color: LIGHT_COLORS[(k + gi) % LIGHT_COLORS.length],
        delay: -rng() * 3,
        duration: 1.8 + rng() * 1.8,
        index: index++,
      });
    }
  });
  // A small ring of lights on the top tier.
  const top = TIERS[0];
  for (let k = 0; k < 4; k++) {
    const t = (k + 0.5) / 4;
    const y = top.top + (top.bottom - top.top) * (0.55 + 0.35 * t);
    const hw = halfWidthAt(top, y) * 0.8;
    lights.push({
      x: CX - hw + 2 * hw * t,
      y,
      color: LIGHT_COLORS[(k + 3) % LIGHT_COLORS.length],
      delay: -rng() * 3,
      duration: 1.8 + rng() * 1.8,
      index: index++,
    });
  }
  return lights;
})();

export type OrnamentKind = "red" | "gold" | "green" | "white";

export interface Ornament {
  id: string;
  x: number;
  y: number;
  r: number;
  kind: OrnamentKind;
  swingDelay: number;
}

const ORNAMENT_KINDS: OrnamentKind[] = ["red", "gold", "green", "gold", "red", "white"];

export const ORNAMENTS: Ornament[] = (() => {
  const list: Ornament[] = [];
  let c = 0;
  TIERS.forEach((tier, ti) => {
    const h = tier.bottom - tier.top;
    const rows =
      ti === 0
        ? [{ f: 0.92, spread: 0.55, count: 2 }]
        : [
            { f: 0.5, spread: 0.6, count: Math.max(2, Math.round(tier.w / 60)) },
            { f: 1.02, spread: 0.82, count: Math.max(3, Math.round(tier.w / 42)) },
          ];
    rows.forEach((row, ri) => {
      const y = tier.top + h * row.f;
      const hw = halfWidthAt(tier, Math.min(y, tier.bottom)) * row.spread;
      for (let k = 0; k < row.count; k++) {
        const t = row.count === 1 ? 0.5 : k / (row.count - 1);
        const jitter = (rng() - 0.5) * 8;
        list.push({
          id: `o-${ti}-${ri}-${k}`,
          x: CX - hw + 2 * hw * t + jitter,
          y: y + (rng() - 0.5) * 6,
          r: (ti === 0 ? 6.5 : 7.5 + ti * 0.9) * (0.85 + rng() * 0.3),
          kind: ORNAMENT_KINDS[c++ % ORNAMENT_KINDS.length],
          swingDelay: -rng() * 4,
        });
      }
    });
  });
  return list;
})();

export interface Sparkle {
  x: number;
  y: number;
  size: number;
  delay: number;
}

export const SPARKLES: Sparkle[] = Array.from({ length: 14 }, () => {
  const tier = TIERS[1 + Math.floor(rng() * 4)];
  const y = tier.top + (tier.bottom - tier.top) * (0.3 + rng() * 0.6);
  const hw = halfWidthAt(tier, y) * 1.25;
  return { x: CX + (rng() * 2 - 1) * hw, y, size: 8 + rng() * 10, delay: -rng() * 4 };
});

/** Position helper: SVG coordinates → percentage offsets in the tree box. */
export const pos = (x: number, y: number) => ({ left: `${(x / VIEW_W) * 100}%`, top: `${(y / VIEW_H) * 100}%` });
export const pctW = (size: number) => `${(size / VIEW_W) * 100}%`;
