"use client";

import { Copy, RotateCcw, RotateCw, SlidersHorizontal, Trash2, X } from "lucide-react";
import { formatPrice } from "@/lib/utils/format";
import { useSelection, useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";

/** Floating quick actions for the selected piece. */
export function SelectionBar({ className, compact = false }: { className?: string; compact?: boolean }) {
  const { item, product } = useSelection();
  const rotateBy = useStudioStore((state) => state.rotateBy);
  const duplicateItem = useStudioStore((state) => state.duplicateItem);
  const removeItem = useStudioStore((state) => state.removeItem);
  const select = useStudioStore((state) => state.select);
  const setSheetOpen = useStudioStore((state) => state.setSheetOpen);
  const dragging = useStudioStore((state) => state.dragging);
  if (!item || !product) return null;

  const button = cn(
    "grid place-items-center rounded-full text-ink transition-colors hover:bg-sand",
    compact ? "size-8" : "size-9",
  );
  return (
    <div
      role="toolbar"
      aria-label={`${product.name} actions`}
      className={cn(
        "flex max-w-[calc(100vw-1.5rem)] items-center rounded-full border border-white/70 bg-ivory/90 py-1 pr-1 shadow-soft backdrop-blur-xl transition-opacity duration-300",
        compact ? "gap-0.5 pl-3" : "gap-1 pl-4",
        dragging && "opacity-40",
        className,
      )}
    >
      <span className={cn("min-w-0", compact ? "mr-1" : "mr-2")}>
        <span
          className={cn(
            "block truncate font-semibold leading-tight text-ink",
            compact ? "max-w-[96px] text-[12px]" : "max-w-[220px] text-[13px]",
          )}
        >
          {product.name}
        </span>
        {!compact && <span className="block text-[11px] tabular-nums leading-tight text-stone">{formatPrice(product.price)}</span>}
      </span>
      {!item.wall && (
        <>
          <button type="button" className={button} onClick={() => rotateBy(item.uid, Math.PI / 12)} aria-label="Rotate left 15°" title="Rotate left (Shift+R)">
            <RotateCcw aria-hidden strokeWidth={1.6} className="size-4" />
          </button>
          <button type="button" className={button} onClick={() => rotateBy(item.uid, -Math.PI / 12)} aria-label="Rotate right 15°" title="Rotate right (R)">
            <RotateCw aria-hidden strokeWidth={1.6} className="size-4" />
          </button>
        </>
      )}
      <button type="button" className={button} onClick={() => duplicateItem(item.uid)} aria-label="Duplicate" title="Duplicate (Ctrl+D)">
        <Copy aria-hidden strokeWidth={1.6} className="size-4" />
      </button>
      <button type="button" className={cn(button, "text-[#8c3b2a]")} onClick={() => removeItem(item.uid)} aria-label="Remove" title="Remove (Delete)">
        <Trash2 aria-hidden strokeWidth={1.6} className="size-4" />
      </button>
      {compact && (
        <button type="button" className={button} onClick={() => setSheetOpen(true)} aria-label="Edit finish, size and rotation" title="Edit">
          <SlidersHorizontal aria-hidden strokeWidth={1.6} className="size-4" />
        </button>
      )}
      <span aria-hidden className="mx-0.5 h-5 w-px bg-line" />
      <button type="button" className={button} onClick={() => select(null)} aria-label="Deselect" title="Deselect (Esc)">
        <X aria-hidden strokeWidth={1.6} className="size-4" />
      </button>
    </div>
  );
}
