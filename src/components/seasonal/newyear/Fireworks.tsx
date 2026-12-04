import { useImperativeHandle, useRef, type Ref } from "react";
import { createGlowSprite, isSmallScreen, useAnimatedCanvas } from "../shared/useAnimatedCanvas";

export interface FireworksHandle {
  /** Launch a rocket that explodes at (x, y) — coordinates relative to the canvas. */
  launchAt: (x: number, y: number) => void;
  /** A volley of several rockets at once. */
  volley: (count?: number) => void;
}

type Rgb = readonly [number, number, number];

const PALETTE: Rgb[] = [
  [34, 197, 94], // brand green
  [74, 222, 128],
  [250, 204, 21], // gold
  [253, 230, 138],
  [255, 255, 255],
  [245, 185, 66],
];

interface Rocket {
  x: number;
  y: number;
  vx: number;
  vy: number;
  targetY: number;
  color: Rgb;
}

interface Flash {
  x: number;
  y: number;
  life: number;
  color: Rgb;
}

interface Spark {
  x: number;
  y: number;
  px: number;
  py: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: Rgb;
  width: number;
  glitter: boolean;
}

const GRAVITY = 80;
const pick = <T,>(list: readonly T[]) => list[Math.floor(Math.random() * list.length)];
const rand = (a: number, b: number) => a + Math.random() * (b - a);

interface Props {
  className?: string;
  /** "burst" = celebratory volley at start, then calmer; "calm" = occasional; "off" = only on demand. */
  mode?: "burst" | "calm" | "off";
  ref?: Ref<FireworksHandle>;
}

export function Fireworks({ className = "", mode = "calm", ref }: Props) {
  const rockets = useRef<Rocket[]>([]);
  const sparks = useRef<Spark[]>([]);
  const flashes = useRef<Flash[]>([]);
  const glow = useRef<HTMLCanvasElement | null>(null);
  const size = useRef({ w: 0, h: 0 });
  const nextAuto = useRef(0);
  const elapsed = useRef(0);
  const pendingVolley = useRef(mode === "burst" ? 4 : 0);
  const modeRef = useRef(mode);
  modeRef.current = mode;

  const maxSparks = () => (isSmallScreen() ? 520 : 1300);

  const launch = (x: number, targetY: number) => {
    const { h } = size.current;
    const startY = h + 10;
    const dist = Math.max(60, startY - targetY);
    // initial speed so the rocket decelerates to ~0 at targetY under gravity-ish drag
    const vy = -Math.sqrt(2 * (GRAVITY * 2.2) * dist);
    rockets.current.push({ x: x + rand(-30, 30), y: startY, vx: rand(-12, 12), vy, targetY, color: pick(PALETTE) });
  };

  const randomLaunch = () => {
    const { w, h } = size.current;
    if (!w) return;
    launch(rand(w * 0.12, w * 0.88), rand(h * 0.12, h * 0.45));
  };

  const explode = (x: number, y: number, base: Rgb) => {
    const budget = maxSparks() - sparks.current.length;
    if (budget < 40) return;
    const small = isSmallScreen();
    const count = Math.min(budget, Math.round(small ? rand(45, 70) : rand(80, 130)));
    const pattern = Math.random();
    flashes.current.push({ x, y, life: 0.35, color: base });
    const second = Math.random() < 0.4 ? pick(PALETTE) : base;
    const power = small ? rand(110, 170) : rand(150, 240);

    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + rand(-0.05, 0.05);
      // ring = uniform speed; peony = randomised speed
      const speed = pattern < 0.3 ? power : power * Math.sqrt(Math.random());
      const life = rand(1.1, 1.9);
      sparks.current.push({
        x,
        y,
        px: x,
        py: y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life,
        maxLife: life,
        color: i % 2 ? base : second,
        width: rand(1.2, 2.4),
        glitter: Math.random() < 0.25,
      });
    }
  };

  useImperativeHandle(ref, () => ({
    launchAt: (x, y) => launch(x, y),
    volley: (count = 4) => {
      pendingVolley.current += count;
    },
  }));

  const canvasRef = useAnimatedCanvas({
    maxDpr: 1.5,
    onResize: (w, h) => {
      size.current = { w, h };
      glow.current ??= createGlowSprite("rgba(255,236,170,0.5)", 128, 0.08);
    },
    render: ({ ctx, dt, reducedMotion }) => {
      if (reducedMotion) return; // no fireworks for reduced-motion users
      elapsed.current += dt;

      // volleys (spread over a few frames for a natural feel)
      if (pendingVolley.current > 0 && Math.random() < 0.25) {
        randomLaunch();
        pendingVolley.current--;
      }

      // automatic launches
      const m = modeRef.current;
      if (m !== "off") {
        nextAuto.current -= dt;
        if (nextAuto.current <= 0) {
          randomLaunch();
          const burstPhase = m === "burst" && elapsed.current < 8;
          nextAuto.current = burstPhase ? rand(0.18, 0.45) : rand(0.9, 1.9);
        }
      }

      ctx.globalCompositeOperation = "lighter";
      ctx.lineCap = "round";

      // rockets
      const rs = rockets.current;
      for (let i = rs.length - 1; i >= 0; i--) {
        const r = rs[i];
        const px = r.x;
        const py = r.y;
        r.vy += GRAVITY * 2.2 * dt;
        r.x += r.vx * dt;
        r.y += r.vy * dt;
        ctx.strokeStyle = `rgba(${r.color[0]},${r.color[1]},${r.color[2]},0.9)`;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(px, py + 10);
        ctx.lineTo(r.x, r.y);
        ctx.stroke();
        if (r.vy >= -20 || r.y <= r.targetY) {
          explode(r.x, r.y, r.color);
          rs.splice(i, 1);
        }
      }

      // explosion core flashes
      const fl = flashes.current;
      for (let i = fl.length - 1; i >= 0; i--) {
        const f = fl[i];
        f.life -= dt;
        if (f.life <= 0 || !glow.current) {
          fl.splice(i, 1);
          continue;
        }
        const k = f.life / 0.35;
        const r = 90 + (1 - k) * 60;
        ctx.globalAlpha = k * 0.9;
        ctx.drawImage(glow.current, f.x - r, f.y - r, r * 2, r * 2);
      }
      ctx.globalAlpha = 1;

      // sparks
      const ss = sparks.current;
      const drag = Math.pow(0.975, dt * 60);
      for (let i = ss.length - 1; i >= 0; i--) {
        const s = ss[i];
        s.life -= dt;
        if (s.life <= 0) {
          ss.splice(i, 1);
          continue;
        }
        s.px = s.x;
        s.py = s.y;
        s.vx *= drag;
        s.vy = s.vy * drag + GRAVITY * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;

        const t = s.life / s.maxLife;
        let alpha = t * t;
        if (s.glitter) alpha *= 0.4 + 0.6 * Math.abs(Math.sin(s.life * 30));
        ctx.strokeStyle = `rgba(${s.color[0]},${s.color[1]},${s.color[2]},${alpha.toFixed(3)})`;
        ctx.lineWidth = s.width * (0.5 + t * 0.7);
        ctx.beginPath();
        // extend the segment backwards for a light-trail look
        ctx.moveTo(s.px - (s.x - s.px) * 2, s.py - (s.y - s.py) * 2);
        ctx.lineTo(s.x, s.y);
        ctx.stroke();
      }

      ctx.globalCompositeOperation = "source-over";
    },
  });

  return <canvas ref={canvasRef} aria-hidden="true" className={`pointer-events-none block ${className}`} />;
}
