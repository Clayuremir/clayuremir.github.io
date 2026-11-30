"use client";

import { useEffect, useRef } from "react";
import { shelf } from "@/lib/shelf";
import { canTilt } from "@/components/ui/Tilt";
import { cn } from "@/lib/utils/cn";

interface ModelViewProps {
  modelId: string;
  color: string;
  wall?: boolean;
  /** Called once the live model is on screen (so the card can hide its still render). */
  onLive?: () => void;
  className?: string;
}

/**
 * Marks the box (its parent's size, by default) where a card's live 3D model
 * is drawn by the shared shelf canvas. It registers when the card comes
 * within a screen of the viewport, and reports the cursor over the nearest
 * `[data-shelf-card]` so the model can turn toward it.
 */
export function ModelView({ modelId, color, wall = false, onLive, className }: ModelViewProps) {
  const ref = useRef<HTMLDivElement>(null);
  // The latest callback, without re-registering the model when it changes.
  const live = useRef(onLive);
  useEffect(() => {
    live.current = onLive;
  }, [onLive]);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let id: number | null = null;
    const pointer = { x: 0, y: 0, hover: 0 };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || id !== null) return;
        observer.disconnect();
        id = shelf.add({ el, modelId, color, wall, pointer, onLive: () => live.current?.() });
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(el);

    const card = el.closest<HTMLElement>("[data-shelf-card]");
    const follow = card && canTilt();
    const move = (event: PointerEvent) => {
      if (!card) return;
      const rect = card.getBoundingClientRect();
      pointer.x = (event.clientX - rect.left) / rect.width - 0.5;
      pointer.y = (event.clientY - rect.top) / rect.height - 0.5;
      shelf.redraw();
    };
    const enter = (event: PointerEvent) => {
      pointer.hover = 1;
      move(event);
    };
    const leave = () => {
      pointer.x = 0;
      pointer.y = 0;
      pointer.hover = 0;
      shelf.redraw();
    };
    if (follow) {
      card.addEventListener("pointerenter", enter);
      card.addEventListener("pointermove", move);
      card.addEventListener("pointerleave", leave);
    }

    return () => {
      observer.disconnect();
      if (id !== null) shelf.remove(id);
      if (follow) {
        card.removeEventListener("pointerenter", enter);
        card.removeEventListener("pointermove", move);
        card.removeEventListener("pointerleave", leave);
      }
    };
  }, [modelId, color, wall]);

  return <div ref={ref} aria-hidden className={cn("pointer-events-none absolute inset-0", className)} />;
}
