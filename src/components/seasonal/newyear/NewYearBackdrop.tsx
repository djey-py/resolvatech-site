import { memo } from "react";

interface Props {
  variant: "locked" | "celebration";
  /** Brighten everything (during the unlock sequence). */
  intense?: boolean;
}

/** Deep black stage with green/gold light, a moving tech grid and HUD details. */
export const NewYearBackdrop = memo(function NewYearBackdrop({ variant, intense = false }: Props) {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className={`ny-stage absolute inset-0 ${intense ? "ny-stage--intense" : ""} ${variant === "celebration" ? "ny-stage--celebration" : ""}`} />

      {/* perspective grid floor */}
      <div className="ny-floor">
        <div className="ny-floor-grid" />
      </div>

      {/* cinematic light beams */}
      {variant === "celebration" && (
        <>
          <span className="ny-beam" style={{ left: "12%", ["--a" as string]: "-18deg", ["--d" as string]: "0s" }} />
          <span className="ny-beam ny-beam--gold" style={{ left: "32%", ["--a" as string]: "-6deg", ["--d" as string]: "-2s" }} />
          <span className="ny-beam ny-beam--gold" style={{ left: "68%", ["--a" as string]: "6deg", ["--d" as string]: "-4s" }} />
          <span className="ny-beam" style={{ left: "88%", ["--a" as string]: "18deg", ["--d" as string]: "-1s" }} />
        </>
      )}

      {/* scan line */}
      {variant === "locked" && <div className="ny-scanline" />}

      {/* HUD corners */}
      <div className="absolute inset-4 hidden sm:block md:inset-8">
        <span className="ny-hud-corner left-0 top-0" />
        <span className="ny-hud-corner right-0 top-0 rotate-90" />
        <span className="ny-hud-corner bottom-0 right-0 rotate-180" />
        <span className="ny-hud-corner bottom-0 left-0 -rotate-90" />
        <span className="absolute left-6 top-1 font-mono text-[10px] tracking-[0.3em] text-accent/40">
          {variant === "locked" ? "SYS.LOCK // 2027" : "SYS.UNLOCKED // 2027"}
        </span>
        <span className="absolute bottom-1 right-6 font-mono text-[10px] tracking-[0.3em] text-[#facc15]/35">
          AFRICA/LUANDA · UTC+1
        </span>
      </div>

      {/* blend into the neighbouring sections */}
      <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-background to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-background to-transparent" />
    </div>
  );
});
