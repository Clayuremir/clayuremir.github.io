"use client";

import { useEffect, useRef } from "react";
import { loadGsap, prefersReducedMotion } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils/cn";

/**
 * A hairline that fills in as its parent list scrolls through the viewport
 * (GSAP ScrollTrigger scrub, loaded lazily). Without motion it's simply full.
 */
export function ScrollProgressLine({ className }: { className?: string }) {
  const track = useRef<HTMLSpanElement>(null);
  const fill = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    const parent = track.current?.parentElement;
    const bar = fill.current;
    if (!parent || !bar || prefersReducedMotion()) return;
    bar.style.transform = "scaleY(0)";
    let cancelled = false;
    let revert: (() => void) | null = null;
    void loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const ctx = gsap.context(() => {
        gsap.fromTo(
          bar,
          { scaleY: 0 },
          { scaleY: 1, ease: "none", scrollTrigger: { trigger: parent, start: "top 70%", end: "bottom 60%", scrub: 0.6 } },
        );
      });
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
      bar.style.removeProperty("transform");
    };
  }, []);

  return (
    <span ref={track} aria-hidden className={cn("block bg-ink/10", className)}>
      <span ref={fill} className="block h-full w-full origin-top bg-oak" />
    </span>
  );
}
