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

/**
 * Fades and lifts content into place (GSAP) as it scrolls into view.
 * Content already on screen when the page loads is left alone — no hide-and-
 * replay flash — and nothing is hidden without JS or for reduced-motion users.
 * GSAP itself loads lazily, on the first scroll (or when a reveal comes into view).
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
      target.style.transform = `translateY(${y}px)`;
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
              gsap.to(targets, { autoAlpha: 1, y: 0, duration: 1.1, delay, stagger: stagger ?? 0, ease: "expo.out", clearProps: "transform" });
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
      }
    };
  }, [delay, stagger, y]);

  return (
    <Tag ref={ref} className={cn(className)}>
      {children}
    </Tag>
  );
}
