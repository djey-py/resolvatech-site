import { useImperativeHandle, useRef, type Ref } from "react";
import { createGlowSprite, useAnimatedCanvas } from "../shared/useAnimatedCanvas";

export interface SnowfallHandle {
  /** Short gust of wind + heavier snowfall. */
  gust: () => void;
}

interface Flake {
  x: number;
  y: number;
  r: number;
  speed: number;
  sway: number;
  phase: number;
  alpha: number;
}

/** Three depth layers: far (small, slow, faint) → near (big, fast, bright). */
const LAYERS = [
  { share: 0.5, r: [0.6, 1.3], speed: [14, 26], sway: [6, 12], alpha: [0.25, 0.45] },
  { share: 0.33, r: [1.3, 2.3], speed: [28, 46], sway: [10, 20], alpha: [0.45, 0.7] },
  { share: 0.17, r: [2.3, 3.8], speed: [50, 78], sway: [16, 30], alpha: [0.7, 0.95] },
] as const;

const rand = (min: number, max: number) => min + Math.random() * (max - min);

export function Snowfall({ className = "", ref }: { className?: string; ref?: Ref<SnowfallHandle> }) {
  const flakes = useRef<Flake[]>([]);
  const sprite = useRef<HTMLCanvasElement | null>(null);
  const gustRef = useRef(0); // 0..1, decays over time
  const windRef = useRef(0);

  useImperativeHandle(ref, () => ({
    gust: () => {
      gustRef.current = 1;
    },
  }));

  const canvasRef = useAnimatedCanvas({
    maxDpr: 1.5,
    onResize: (width, height) => {
      sprite.current ??= createGlowSprite("rgba(255,255,255,0.85)", 32, 0.35);
      const target = Math.round(Math.min(230, Math.max(45, (width * height) / 6500)));
      const list: Flake[] = [];
      for (const layer of LAYERS) {
        const count = Math.round(target * layer.share);
        for (let i = 0; i < count; i++) {
          list.push({
            x: Math.random() * width,
            y: Math.random() * height,
            r: rand(layer.r[0], layer.r[1]),
            speed: rand(layer.speed[0], layer.speed[1]),
            sway: rand(layer.sway[0], layer.sway[1]),
            phase: Math.random() * Math.PI * 2,
            alpha: rand(layer.alpha[0], layer.alpha[1]),
          });
        }
      }
      flakes.current = list;
    },
    render: ({ ctx, width, height, dt, time }) => {
      const img = sprite.current;
      if (!img) return;

      gustRef.current = Math.max(0, gustRef.current - dt * 0.45);
      const gust = gustRef.current;
      const speedMul = 1 + gust * 2.2;
      // Gentle global breeze that changes slowly, plus the gust.
      windRef.current = Math.sin(time * 0.15) * 10 + gust * 140;

      for (const f of flakes.current) {
        f.y += f.speed * speedMul * dt;
        f.x += (Math.sin(time * 0.8 + f.phase) * f.sway + windRef.current * (f.r / 3)) * dt;

        if (f.y - f.r * 3 > height) {
          f.y = -f.r * 3;
          f.x = Math.random() * width;
        }
        if (f.x > width + 10) f.x = -10;
        else if (f.x < -10) f.x = width + 10;

        const size = f.r * 4;
        ctx.globalAlpha = f.alpha;
        ctx.drawImage(img, f.x - size / 2, f.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
    },
  });

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
