"use client";

import { useEffect, useRef, type ElementType, type ReactNode } from "react";
import { loadGsap, loadGsapOnFirstScroll, prefersReducedMotion } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils/cn";

interface RevealProps {
  children: ReactNode;
  className?: string;
  as?: ElementType;
  /** Seconds before the reveal starts once in view. */
  delay?: number;
  /**
   * Reveal direct children marked with `data-reveal` one after another
   * instead of the wrapper as a whole.
   */
  stagger?: number;
  /** Vertical travel in px. */
  y?: number;
}

/** Where the reveal triggers: when the element's top passes 86% of the viewport height. */
const TRIGGER = 0.86;

/** How far back (px) and how tipped (deg) content starts before it rises into place. */
const DEPTH = 140;
const TIP = 11;

/**
 * Brings content into place in 3D (GSAP) as it scrolls into view: it starts
 * set back and tipped away, then rotates up toward the viewer — staggered for
 * groups. Content already on screen when the page loads is left alone — no
 * hide-and-replay flash — and nothing is hidden without JS or for
 * reduced-motion users. GSAP itself loads lazily, on the first scroll (or
 * when a reveal comes into view).
 */
export function Reveal({ children, className, as: Tag = "div", delay = 0, stagger, y = 28 }: RevealProps) {
  const ref = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || prefersReducedMotion()) return;
    if (el.getBoundingClientRect().top < window.innerHeight * TRIGGER) return;

    const targets = stagger ? Array.from(el.querySelectorAll<HTMLElement>("[data-reveal]")) : [el];
    if (!targets.length) return;
    for (const target of targets) {
      target.style.opacity = "0";
      target.style.visibility = "hidden";
      target.style.transformOrigin = "50% 100%";
      target.style.transform = `perspective(1200px) translate3d(0, ${y}px, -${DEPTH}px) rotateX(${TIP}deg)`;
    }

    let cancelled = false;
    let revert: (() => void) | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        loadGsap()
          .then(({ gsap }) => {
            if (cancelled) return;
            const ctx = gsap.context(() => {
              // Hand the starting pose to GSAP as separate values, then rise into place.
              gsap.set(targets, { transformPerspective: 1200, transformOrigin: "50% 100%", y, z: -DEPTH, rotationX: TIP });
              gsap.to(targets, {
                autoAlpha: 1,
                y: 0,
                z: 0,
                rotationX: 0,
                duration: 1.2,
                delay,
                stagger: stagger ?? 0,
                ease: "expo.out",
                clearProps: "transform,transformOrigin",
              });
            });
            revert = () => ctx.revert();
          })
          // If GSAP can't load, just show the content.
          .catch(() => targets.forEach((target) => target.removeAttribute("style")));
      },
      { rootMargin: `0px 0px -${Math.round((1 - TRIGGER) * 100)}% 0px` },
    );
    observer.observe(el);
    const stopWarmUp = loadGsapOnFirstScroll();

    return () => {
      cancelled = true;
      observer.disconnect();
      stopWarmUp();
      revert?.();
      for (const target of targets) {
        target.style.removeProperty("opacity");
        target.style.removeProperty("visibility");
        target.style.removeProperty("transform");
        target.style.removeProperty("transform-origin");
      }
    };
  }, [delay, stagger, y]);

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
