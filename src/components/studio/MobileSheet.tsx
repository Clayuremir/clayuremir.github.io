"use client";

import type { ReactNode } from "react";
import { ChevronUp } from "lucide-react";
import { roomArea } from "@/lib/studio/room";
import { useSelection, useStudioStore, type StudioPanel } from "@/store/studioStore";
import { useBudget } from "@/lib/studio/useBudget";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/** Bottom sheet holding the studio panels on phones and small tablets. */
export function MobileSheet({ children }: { children: ReactNode }) {
  const open = useStudioStore((state) => state.sheetOpen);
  const setOpen = useStudioStore((state) => state.setSheetOpen);
  const room = useStudioStore((state) => state.room);
  const panel = useStudioStore((state) => state.panel);
  const { product } = useSelection();
  const budget = useBudget();

  const labels: Record<StudioPanel, string> = {
    room: "Room & display",
    walls: "Walls",
    floor: "Floor",
    furniture: "Furniture",
    lighting: "Lighting",
    budget: "Budget",
  };
  const label = product ? "Selected piece" : labels[panel];
  const summary = product
    ? product.name
    : `${room.width.toFixed(1)} × ${room.depth.toFixed(1)} m · ${roomArea(room).toFixed(1)} m² · ${formatPrice(budget.total)}`;

  return (
    <div
      className={cn(
        "fixed inset-x-0 bottom-0 z-30 flex flex-col rounded-t-[18px] border-t border-line bg-ivory shadow-[0_-12px_40px_-18px_rgb(29_25_21/0.35)] transition-[height] duration-500 ease-luxe",
        open ? "h-[min(64svh,560px)]" : "h-[calc(4.25rem+env(safe-area-inset-bottom))]",
      )}
    >
      <button
        type="button"
        onClick={() => setOpen(!open)}
        aria-expanded={open}
        aria-controls="studio-sheet-panels"
        className="relative flex h-[4.25rem] shrink-0 items-center justify-between gap-4 px-5 pt-2 text-left"
      >
        <span aria-hidden className="absolute left-1/2 top-2 h-1 w-10 -translate-x-1/2 rounded-full bg-oat" />
        <span className="min-w-0">
          <span className="eyebrow block text-[10px] text-stone">{label}</span>
          <span className="mt-0.5 block truncate text-[14px] font-semibold tabular-nums text-ink">{summary}</span>
        </span>
        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-sand">
          <ChevronUp
            aria-hidden
            strokeWidth={1.8}
            className={cn("size-4 transition-transform duration-500 ease-luxe", open && "rotate-180")}
          />
          <span className="sr-only">{open ? "Collapse panel" : "Expand panel"}</span>
        </span>
      </button>
      <div
        id="studio-sheet-panels"
        hidden={!open}
        className="min-h-0 flex-1 overflow-y-auto overscroll-contain pb-[env(safe-area-inset-bottom)]"
      >
        {children}
      </div>
    </div>
  );
}
