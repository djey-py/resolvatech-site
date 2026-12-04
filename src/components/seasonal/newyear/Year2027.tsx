import { useEffect } from "react";
import { motion, useMotionValue, useReducedMotion, useSpring, useTransform } from "framer-motion";

interface Props {
  /** Dramatic entrance (live unlock) vs. regular entrance (visitor arrived later). */
  cinematic: boolean;
  /** Element whose pointer movement tilts the number. */
  trackRef: React.RefObject<HTMLElement | null>;
}

const DIGITS = ["2", "0", "2", "7"];

/** The year in big extruded 3D type, tilting with the pointer. */
export function Year2027({ cinematic, trackRef }: Props) {
  const reduced = useReducedMotion();
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const rotateY = useSpring(useTransform(mx, [-1, 1], [-14, 14]), { stiffness: 120, damping: 18 });
  const rotateX = useSpring(useTransform(my, [-1, 1], [10, -10]), { stiffness: 120, damping: 18 });

  useEffect(() => {
    const el = trackRef.current;
    if (!el || reduced) return;
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const rect = el.getBoundingClientRect();
      mx.set(((e.clientX - rect.left) / rect.width) * 2 - 1);
      my.set(((e.clientY - rect.top) / rect.height) * 2 - 1);
    };
    const onLeave = () => {
      mx.set(0);
      my.set(0);
    };
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerleave", onLeave);
    return () => {
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerleave", onLeave);
    };
  }, [trackRef, mx, my, reduced]);

  return (
    <div className="ny-year-wrap relative" style={{ perspective: 1100 }}>
      <span className="sr-only">2027</span>
      <motion.div
        className="ny-year-flare"
        aria-hidden="true"
        style={{ x: "-50%" }}
        initial={{ opacity: 0, scaleX: 0.2 }}
        animate={{ opacity: 1, scaleX: 1 }}
        transition={{ delay: cinematic ? 0.9 : 0.3, duration: 1.2, ease: [0.16, 1, 0.3, 1] }}
      />
      <motion.div
        className="relative flex items-end justify-center"
        style={{ rotateX, rotateY, transformStyle: "preserve-3d" }}
        aria-hidden="true"
      >
        {DIGITS.map((d, i) => (
          <motion.span
            key={i}
            className="ny-year-digit"
            initial={
              cinematic
                ? { opacity: 0, scale: 2.4, y: -60, filter: "blur(22px)" }
                : { opacity: 0, scale: 1.25, y: 30, filter: "blur(10px)" }
            }
            animate={{ opacity: 1, scale: 1, y: 0, filter: "blur(0px)" }}
            transition={{
              delay: (cinematic ? 0.25 : 0.15) + i * (cinematic ? 0.2 : 0.1),
              duration: cinematic ? 1.1 : 0.8,
              ease: [0.16, 1, 0.3, 1],
            }}
          >
            <span className="ny-year-back">{d}</span>
            <span className="ny-year-face">{d}</span>
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}
