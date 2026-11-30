"use client";

import { useState, type Ref } from "react";
import type { FurnitureItem } from "@/types";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

interface HotspotProps {
  item: FurnitureItem;
  ref: Ref<HTMLDivElement>;
  className?: string;
}

/**
 * A pulsing marker pinned to a piece of furniture. Its position is written
 * every frame by <HotspotProjector>; hover, focus or tap reveals the product.
 */
export function Hotspot({ item, ref, className }: HotspotProps) {
  const [open, setOpen] = useState(false);

  return (
    <div ref={ref} className={cn("absolute left-0 top-0", className)} style={{ visibility: "hidden" }}>
      <div
        className="pointer-events-auto relative -translate-x-1/2 -translate-y-1/2"
        onMouseEnter={() => setOpen(true)}
        onMouseLeave={() => setOpen(false)}
      >
        <button
          type="button"
          aria-label={`${item.name}, ${formatPrice(item.price)}`}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          onFocus={() => setOpen(true)}
          onBlur={() => setOpen(false)}
          className="relative grid size-7 place-items-center"
        >
          <span aria-hidden className="absolute inset-0 animate-pulse-ring rounded-full bg-ivory/70" />
          <span aria-hidden className="relative grid size-7 place-items-center rounded-full border border-white/80 bg-ivory/40 backdrop-blur-md">
            <span className="size-2 rounded-full bg-ivory shadow-[0_0_0_1px_rgb(29_25_21/0.12)]" />
          </span>
        </button>
        <div
          role="tooltip"
          className={cn(
            "absolute left-10 top-1/2 w-max max-w-[220px] -translate-y-1/2 rounded-card border border-white/60 bg-ivory/90 px-4 py-3 shadow-soft backdrop-blur-xl transition-[opacity,transform] duration-300 ease-luxe",
            open ? "translate-x-0 opacity-100" : "pointer-events-none -translate-x-1 opacity-0",
          )}
        >
          <p className="eyebrow text-oak">{item.collection}</p>
          <p className="mt-1 font-display text-xl leading-tight text-ink">{item.name}</p>
          <p className="mt-1 text-[13px] text-stone">
            <span className="font-semibold text-ink">{formatPrice(item.price)}</span> · {item.materials[0]}
          </p>
        </div>
      </div>
    </div>
  );
}
