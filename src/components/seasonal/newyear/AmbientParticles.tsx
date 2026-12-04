import { useRef } from "react";
import { createGlowSprite, useAnimatedCanvas } from "../shared/useAnimatedCanvas";

interface Particle {
  x: number;
  y: number;
  r: number;
  vy: number;
  vx: number;
  phase: number;
  twinkle: number;
  gold: boolean;
}

interface Props {
  className?: string;
  /** 1 = calm; >1 = more energetic and brighter (used during the unlock). */
  intensity?: number;
  /** Share of gold particles (the rest are green). */
  goldRatio?: number;
}

/** Floating luminous green/gold particles — ambient "tech" atmosphere. */
export function AmbientParticles({ className = "", intensity = 1, goldRatio = 0.4 }: Props) {
  const particles = useRef<Particle[]>([]);
  const sprites = useRef<{ green: HTMLCanvasElement; gold: HTMLCanvasElement } | null>(null);
  const intensityRef = useRef(intensity);
  const smoothed = useRef(intensity);
  intensityRef.current = intensity;

  const canvasRef = useAnimatedCanvas({
    maxDpr: 1.5,
    onResize: (width, height) => {
      sprites.current ??= {
        green: createGlowSprite("rgba(34,197,94,0.55)", 48, 0.12),
        gold: createGlowSprite("rgba(250,204,21,0.55)", 48, 0.12),
      };
      const count = Math.round(Math.min(110, Math.max(30, (width * height) / 11000)));
      particles.current = Array.from({ length: count }, () => ({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 1 + Math.random() * 2.6,
        vy: -(6 + Math.random() * 18),
        vx: (Math.random() - 0.5) * 6,
        phase: Math.random() * Math.PI * 2,
        twinkle: 0.6 + Math.random() * 1.8,
        gold: Math.random() < goldRatio,
      }));
    },
    render: ({ ctx, width, height, dt, time }) => {
      const s = sprites.current;
      if (!s) return;
      // ease toward the requested intensity
      smoothed.current += (intensityRef.current - smoothed.current) * Math.min(1, dt * 2.5);
      const k = smoothed.current;

      ctx.globalCompositeOperation = "lighter";
      for (const p of particles.current) {
        p.y += p.vy * k * dt;
        p.x += (p.vx + Math.sin(time * 0.5 + p.phase) * 4) * dt;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        if (p.x < -10) p.x = width + 10;
        else if (p.x > width + 10) p.x = -10;

        const flicker = 0.55 + 0.45 * Math.sin(time * p.twinkle + p.phase);
        const size = p.r * 7 * (0.85 + 0.15 * k);
        ctx.globalAlpha = Math.min(1, flicker * (0.55 + 0.2 * k));
        ctx.drawImage(p.gold ? s.gold : s.green, p.x - size / 2, p.y - size / 2, size, size);
      }
      ctx.globalAlpha = 1;
      ctx.globalCompositeOperation = "source-over";
    },
  });

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
