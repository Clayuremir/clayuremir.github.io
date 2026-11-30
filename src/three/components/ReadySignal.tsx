"use client";

import { useEffect } from "react";
import { useThree } from "@react-three/fiber";

/** Fires `onReady` once the first few frames have been drawn (works with frameloop="demand"). */
export function ReadySignal({ onReady }: { onReady: () => void }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    let raf = 0;
    let count = 0;
    const tick = () => {
      invalidate();
      if (++count >= 3) onReady();
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [invalidate, onReady]);
  return null;
}
