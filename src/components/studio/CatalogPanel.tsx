"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Plus } from "lucide-react";
import type { FurnitureCategory } from "@/types";
import { furniture } from "@/lib/data/furniture";
import { CATEGORIES, ROOM_LABELS, productRender } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils/format";
import { useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";
import { PanelSection } from "./controls";

type Filter = FurnitureCategory | "all" | "suits";
const categories: { id: Filter; label: string }[] = [{ id: "all", label: "All" }, ...CATEGORIES.map(({ id, label }) => ({ id, label }))];


/** Browse the catalogue and drop pieces into the room. */
export function CatalogPanel() {
  const [category, setCategory] = useState<Filter>("all");
  const addItem = useStudioStore((state) => state.addItem);
  const roomType = useStudioStore((state) => state.room.type);
  const items = useMemo(
    () =>
      category === "all"
        ? furniture
        : category === "suits"
          ? furniture.filter((item) => item.roomTypes.includes(roomType))
          : furniture.filter((item) => item.category === category),
    [category, roomType],
  );
  const tabs = [categories[0], { id: "suits" as const, label: `For this ${ROOM_LABELS[roomType].toLowerCase()}` }, ...categories.slice(1)];

  return (
    <PanelSection title="Add furniture" aside={<span className="text-xs tabular-nums text-stone">{items.length} pieces</span>}>
      <div role="tablist" aria-label="Furniture categories" className="no-scrollbar -mx-5 mb-4 flex gap-1.5 overflow-x-auto px-5 pb-1">
        {tabs.map((c) => (
          <button
            key={c.id}
            type="button"
            role="tab"
            aria-selected={category === c.id}
            onClick={() => setCategory(c.id)}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-[12px] font-semibold transition-colors duration-300",
              category === c.id ? "border-ink bg-ink text-ivory" : "border-ink/12 text-ink/70 hover:border-ink/40 hover:text-ink",
            )}
          >
            {c.label}
          </button>
        ))}
      </div>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-5">
        {items.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              onClick={() => addItem(item.id)}
              aria-label={`Add ${item.name}, ${formatPrice(item.price)}`}
              className="group block w-full text-left"
            >
              <span className="relative block aspect-square overflow-hidden rounded-card bg-[#f0eae1]">
                <Image
                  src={productRender(item.modelId)}
                  alt=""
                  fill
                  sizes="160px"
                  className="object-cover transition-transform duration-700 ease-luxe group-hover:scale-[1.05]"
                />
                <span className="absolute bottom-2 right-2 grid size-8 place-items-center rounded-full bg-ink text-ivory shadow-soft transition-transform duration-300 ease-luxe group-hover:scale-110">
                  <Plus aria-hidden strokeWidth={2} className="size-4" />
                </span>
              </span>
              <span className="mt-2 block text-[13px] font-semibold leading-snug text-ink">{item.name}</span>
              <span className="block text-[11.5px] tabular-nums text-stone">
                {formatPrice(item.price)} · {item.dimensions.w}×{item.dimensions.d} cm
              </span>
            </button>
          </li>
        ))}
      </ul>
    </PanelSection>
  );
}
