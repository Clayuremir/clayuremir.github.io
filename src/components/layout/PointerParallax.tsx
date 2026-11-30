"use client";

import { useEffect } from "react";
import { canTilt } from "@/components/ui/Tilt";

/**
 * Page-wide cursor parallax: every element with `data-depth="N"` drifts up to
 * N px with the pointer (negative N drifts the other way), so headings,
 * eyebrows and decorative pieces sit at different depths. One listener for
 * the whole page; the drift eases toward the cursor and stops when it
 * settles. Uses the CSS `translate` property, so it combines with any
 * `transform` an element already animates. Pointer devices only, never with
 * reduced motion.
 */
export function PointerParallax() {
  useEffect(() => {
    if (!canTilt()) return;
    let frame = 0;
    let targetX = 0;
    let targetY = 0;
    let x = 0;
    let y = 0;
    let layers: HTMLElement[] = [];

    const tick = () => {
      x += (targetX - x) * 0.08;
      y += (targetY - y) * 0.08;
      for (const el of layers) {
        const depth = Number(el.dataset.depth) || 0;
        el.style.translate = `${(x * depth).toFixed(2)}px ${(y * depth).toFixed(2)}px`;
      }
      const settled = Math.abs(targetX - x) + Math.abs(targetY - y) < 0.001;
      frame = settled ? 0 : requestAnimationFrame(tick);
    };
    const move = (event: PointerEvent) => {
      targetX = (event.clientX / window.innerWidth) * 2 - 1;
      targetY = (event.clientY / window.innerHeight) * 2 - 1;
      if (!frame) {
        // Pick up the current page's layers at the start of each burst of movement.
        layers = Array.from(document.querySelectorAll<HTMLElement>("[data-depth]"));
        frame = requestAnimationFrame(tick);
      }
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("pointermove", move);
      for (const el of document.querySelectorAll<HTMLElement>("[data-depth]")) el.style.removeProperty("translate");
    };
  }, []);

  return null;
}
