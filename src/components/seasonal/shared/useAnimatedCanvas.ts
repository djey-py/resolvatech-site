import { useEffect, useLayoutEffect, useRef } from "react";
import { useReducedMotion } from "framer-motion";

export interface CanvasFrame {
  ctx: CanvasRenderingContext2D;
  width: number;
  height: number;
  /** Seconds since the previous frame (clamped). 0 for static renders. */
  dt: number;
  /** Seconds since the loop started. */
  time: number;
  reducedMotion: boolean;
}

interface Options {
  render: (frame: CanvasFrame) => void;
  onResize?: (width: number, height: number) => void;
  /** Cap for devicePixelRatio — keeps fill-rate reasonable on phones. */
  maxDpr?: number;
}

/**
 * Runs a requestAnimationFrame loop on a canvas that fills its CSS box.
 * The loop pauses when the canvas is off-screen or the tab is hidden, and
 * renders a single static frame when the user prefers reduced motion.
 */
export function useAnimatedCanvas({ render, onResize, maxDpr = 1.75 }: Options) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const callbacks = useRef({ render, onResize });
  const reducedMotion = !!useReducedMotion();

  useLayoutEffect(() => {
    callbacks.current = { render, onResize };
  });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    let width = 0;
    let height = 0;
    let raf = 0;
    let last = 0;
    let onScreen = false;
    const startedAt = performance.now();

    const frame = (dt: number, now: number) => {
      ctx.clearRect(0, 0, width, height);
      callbacks.current.render({ ctx, width, height, dt, time: (now - startedAt) / 1000, reducedMotion });
    };

    const loop = (now: number) => {
      raf = requestAnimationFrame(loop);
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      frame(dt, now);
    };

    const start = () => {
      if (reducedMotion || raf || !onScreen || document.hidden || width === 0) return;
      last = performance.now();
      raf = requestAnimationFrame(loop);
    };

    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width === width && rect.height === height) return;
      width = rect.width;
      height = rect.height;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      canvas.width = Math.max(1, Math.round(width * dpr));
      canvas.height = Math.max(1, Math.round(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      callbacks.current.onResize?.(width, height);
      if (reducedMotion) frame(0, performance.now());
      else start();
    };

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(canvas);

    const intersection = new IntersectionObserver(
      ([entry]) => {
        onScreen = entry.isIntersecting;
        if (onScreen) start();
        else stop();
      },
      { rootMargin: "120px" },
    );
    intersection.observe(canvas);

    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);

    resize();

    return () => {
      stop();
      resizeObserver.disconnect();
      intersection.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [reducedMotion, maxDpr]);

  return canvasRef;
}

/** Pre-renders a soft radial glow sprite (much cheaper than shadowBlur per particle). */
export function createGlowSprite(color: string, size = 64, core = 0.18): HTMLCanvasElement {
  const sprite = document.createElement("canvas");
  sprite.width = sprite.height = size;
  const g = sprite.getContext("2d");
  if (!g) return sprite;
  const r = size / 2;
  const gradient = g.createRadialGradient(r, r, 0, r, r, r);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(core, color);
  gradient.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gradient;
  g.fillRect(0, 0, size, size);
  return sprite;
}

/** Deterministic PRNG so decorative layouts are stable between renders. */
export function seededRandom(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const isSmallScreen = () => typeof window !== "undefined" && window.innerWidth < 768;
