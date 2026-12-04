/**
 * Date simulation for development & tests ONLY.
 *
 * Usage (only works with `npm run dev`):
 *   ?ny-sim=T-10                       → 10 s before the official unlock
 *   ?ny-sim=T+30                       → 30 s after the unlock
 *   ?ny-sim=2026-12-25T12:00:00+01:00  → any absolute ISO date
 *
 * In production builds `import.meta.env.DEV` is statically `false`, so
 * `getDevSimulatedSnapshot()` always returns null and this logic is removed
 * from the bundle by dead-code elimination.
 */
import type { ClockSnapshot } from "./trustedClock";

export const SIMULATION_PARAM = "ny-sim";

/** Pure parser — exported for unit tests. */
export function parseSimulation(raw: string, unlockAt: number): number | null {
  // "+" in a query string is decoded as a space.
  const value = raw.trim().replace(/ /g, "+");

  const relative = /^T([+-])(\d+(?:\.\d+)?)$/i.exec(value);
  if (relative) {
    const seconds = Number(relative[2]);
    return unlockAt + (relative[1] === "-" ? -seconds : seconds) * 1000;
  }

  const absolute = Date.parse(value);
  return Number.isFinite(absolute) ? absolute : null;
}

export function getDevSimulatedSnapshot(unlockAt: number): ClockSnapshot | null {
  if (!import.meta.env.DEV) return null;
  if (typeof window === "undefined") return null;

  const raw = new URLSearchParams(window.location.search).get(SIMULATION_PARAM);
  if (!raw) return null;

  const epochMs = parseSimulation(raw, unlockAt);
  if (epochMs === null) {
    console.warn(`[ny-sim] Valor inválido: "${raw}". Use T-10, T+30 ou uma data ISO.`);
    return null;
  }

  const perfMs = performance.now();
  return { epochMs, perfMs, deviceMs: Date.now(), source: "simulated" };
}
