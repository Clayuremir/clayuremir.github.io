"use client";

import { useEffect, useRef, type HTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/utils/cn";

interface TiltProps extends HTMLAttributes<HTMLDivElement> {
  children: ReactNode;
  /** Largest lean, in degrees. */
  max?: number;
}

/** Only for a real pointer that can hover, and only when motion is welcome. */
export const canTilt = () =>
  typeof window !== "undefined" &&
  window.matchMedia("(hover: hover) and (pointer: fine)").matches &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Makes its content a physical card that leans toward the cursor, lifts on
 * hover and catches the light (see `.tilt` in globals.css). It only writes CSS
 * variables, once per frame at most: no React renders while the cursor moves.
 * Keyboard focus lifts the card too. Touch screens and reduced motion get a
 * still card.
 */
export function Tilt({ children, className, max = 7, ...rest }: TiltProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el || !canTilt()) return;
    let frame = 0;
    let x = 0;
    let y = 0;
    const apply = () => {
      frame = 0;
      el.style.setProperty("--rx", `${(-y * max).toFixed(2)}deg`);
      el.style.setProperty("--ry", `${(x * max).toFixed(2)}deg`);
      el.style.setProperty("--sx", x.toFixed(3));
      el.style.setProperty("--sy", y.toFixed(3));
      el.style.setProperty("--gx", `${((x + 0.5) * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${((y + 0.5) * 100).toFixed(1)}%`);
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(apply);
    };
    const move = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      x = Math.min(0.5, Math.max(-0.5, (event.clientX - rect.left) / rect.width - 0.5));
      y = Math.min(0.5, Math.max(-0.5, (event.clientY - rect.top) / rect.height - 0.5));
      schedule();
    };
    const enter = (event: PointerEvent) => {
      el.dataset.tilting = "";
      el.style.setProperty("--hover", "1");
      move(event);
    };
    const leave = () => {
      delete el.dataset.tilting;
      el.style.setProperty("--hover", "0");
      x = 0;
      y = 0;
      schedule();
    };
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointermove", move);
    el.addEventListener("pointerleave", leave);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointermove", move);
      el.removeEventListener("pointerleave", leave);
      for (const name of ["--rx", "--ry", "--sx", "--sy", "--gx", "--gy", "--hover"]) el.style.removeProperty(name);
      delete el.dataset.tilting;
    };
  }, [max]);

  return (
    <div ref={ref} className={cn("tilt", className)} {...rest}>
      {children}
    </div>
  );
}
