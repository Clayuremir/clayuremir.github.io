"use client";

import type { gsap as GsapType } from "gsap";
import type { ScrollTrigger as ScrollTriggerType } from "gsap/ScrollTrigger";
import { whenLenis } from "@/components/layout/SmoothScroll";

export interface Gsap {
  gsap: typeof GsapType;
  ScrollTrigger: typeof ScrollTriggerType;
}

let loading: Promise<Gsap> | null = null;

/**
 * GSAP + ScrollTrigger, loaded on first use rather than in every page's
 * startup bundle (~45 KB gzipped). Scroll animations call this when their
 * element approaches the viewport; Lenis is hooked up to ScrollTrigger once
 * it's here.
 */
export function loadGsap(): Promise<Gsap> {
  loading ??= Promise.all([import("gsap"), import("gsap/ScrollTrigger")]).then(([core, plugin]) => {
    const gsap = core.gsap;
    const { ScrollTrigger } = plugin;
    gsap.registerPlugin(ScrollTrigger);
    // Keep ScrollTrigger in step with Lenis, now and if the page creates a new instance later.
    whenLenis((lenis) => lenis.on("scroll", ScrollTrigger.update));
    return { gsap, ScrollTrigger };
  });
  return loading;
}

/** Start fetching GSAP on the visitor's first scroll (wheel, touch, keys), so reveals below are ready in time. */
export function loadGsapOnFirstScroll() {
  if (loading) return () => {};
  const events = ["scroll", "wheel", "touchmove", "keydown"] as const;
  const go = () => {
    stop();
    void loadGsap();
  };
  function stop() {
    events.forEach((type) => window.removeEventListener(type, go));
  }
  events.forEach((type) => window.addEventListener(type, go, { passive: true, once: true }));
  return stop;
}

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
