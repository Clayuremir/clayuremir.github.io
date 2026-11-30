"use client";

import { useEffect } from "react";
import { canTilt } from "@/components/ui/Tilt";

/**
 * Page-wide cursor parallax: every element with `data-depth="N"` drifts up to
 * N px with the pointer (negative N drifts the other way), so headings,
 * eyebrows and decorative pieces sit at different depths. This only writes two
 * CSS variables on <html> (--mx, --my, −1…1), eased toward the cursor and
 * stopped once settled; the rules in globals.css move the layers. Touching
 * only <html> means a pointer move during page load can never collide with
 * React hydrating a section. Pointer devices only, never with reduced motion.
 * Depth values need a matching `[data-depth="N"]` rule in globals.css.
 */
export function PointerParallax() {
  useEffect(() => {
    if (!canTilt()) return;
    const root = document.documentElement;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;

    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      root.style.setProperty("--mx", x.toFixed(4));
      root.style.setProperty("--my", y.toFixed(4));
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) frame = requestAnimationFrame(tick);
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      root.style.removeProperty("--mx");
      root.style.removeProperty("--my");
    };
  }, []);

  return null;
}
