"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { computeBudget } from "@/lib/calculations/budget";
import { useStudioStore } from "@/store/studioStore";

/** The live estimate for the current studio design (recomputed only when its inputs change). */
export function useBudget() {
  const room = useStudioStore((state) => state.room);
  const layout = useStudioStore((state) => state.layout);
  const walls = useStudioStore((state) => state.walls);
  const floor = useStudioStore((state) => state.floor);
  return useMemo(() => computeBudget({ room, layout, walls, floor }), [room, layout, walls, floor]);
}

/**
 * Ease a displayed number towards `value` (≈450 ms), so totals visibly count
 * up or down when something changes. Jumps instantly for reduced-motion users.
 */
export function useAnimatedNumber(value: number) {
  const [display, setDisplay] = useState(value);
  const from = useRef(value);
  const current = useRef(value);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      current.current = value;
      const id = requestAnimationFrame(() => setDisplay(value));
      return () => cancelAnimationFrame(id);
    }
    from.current = current.current;
    const start = performance.now();
    let frame = 0;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / 450);
      const eased = 1 - Math.pow(1 - t, 3);
      current.current = from.current + (value - from.current) * eased;
      setDisplay(current.current);
      if (t < 1) frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return Math.round(display);
}
