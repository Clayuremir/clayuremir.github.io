"use client";

import { useEffect } from "react";
import Lenis from "lenis";

let instance: Lenis | null = null;
let onCreate: ((lenis: Lenis) => void) | null = null;

/** The active Lenis instance, or null when smooth scrolling is off. */
export function getLenis() {
  return instance;
}

/**
 * Lenis smooth scrolling for marketing pages, on its own animation frame loop.
 * GSAP's ScrollTrigger (loaded lazily, see lib/motion/gsap) subscribes to its
 * scroll events when it arrives. Skipped entirely for users who prefer reduced motion.
 */
export function SmoothScroll() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const lenis = new Lenis({ autoRaf: true, anchors: true, lerp: 0.1 });
    instance = lenis;
    onCreate?.(lenis);
    return () => {
      lenis.destroy();
      instance = null;
    };
  }, []);

  return null;
}

/** Run `fn` for the Lenis instance now, or when it's created (used to wire up ScrollTrigger). */
export function whenLenis(fn: (lenis: Lenis) => void) {
  if (instance) fn(instance);
  onCreate = fn;
}
