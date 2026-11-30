import Link from "next/link";
import type { FurnitureItem } from "@/types";
import { categoryLabel, productHref } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils/format";
import { Tilt } from "@/components/ui/Tilt";
import { cn } from "@/lib/utils/cn";
import { ProductMedia } from "./ProductMedia";

/**
 * Catalogue card as a physical object: it leans toward the cursor and its
 * name and price lift off it, while the live 3D model inside turns to follow
 * (see ProductMedia). The whole card is one link.
 */
export function ProductCard({ item, sizes, className }: { item: FurnitureItem; sizes: string; className?: string }) {
  const href = productHref(item.id);
  return (
    <Tilt data-shelf-card max={6} className={cn("group", className)}>
      <article className="preserve-3d relative">
        <ProductMedia item={item} sizes={sizes} />
        <div className="lift mt-4 sm:flex sm:items-start sm:justify-between sm:gap-3">
          <div className="min-w-0">
            {/* Above the name rather than on the picture, where the live model is drawn over the page. */}
            <p className="eyebrow mb-1.5 text-micro text-oak">{categoryLabel(item.category)}</p>
            <h3 className="font-display text-title-xs leading-tight text-ink sm:text-title-sm">
              <Link href={href} className="focus-visible:outline-none">
                {item.name}
              </Link>
            </h3>
            <p className="mt-1 text-note tabular-nums text-stone">
              {item.dimensions.w} × {item.dimensions.d} × {item.dimensions.h} cm
            </p>
          </div>
          <p className="mt-1.5 shrink-0 text-body-sm font-semibold tabular-nums text-ink sm:mt-0 sm:pt-1">{formatPrice(item.price)}</p>
        </div>
        <div className="lift mt-3 flex items-center gap-1.5" aria-label={`${item.colors.length} ${item.colors.length === 1 ? "finish" : "finishes"}`}>
          {item.colors.map((color) => (
            <span key={color.name} title={color.name} className="size-3 rounded-full ring-1 ring-ink/10" style={{ backgroundColor: color.hex }} />
          ))}
        </div>
        {/* The whole card is clickable. The lifted layers carry transforms, so a stretched link
            inside them would only cover its own block: this pointer-only target covers the card
            and is lifted furthest, in front of everything. Keyboard users get the name's link. */}
        <Link href={href} tabIndex={-1} aria-hidden className="lift-lg absolute inset-0 z-[4]" />
        {/* Visible focus for the name's link, around the whole card. */}
        <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-card ring-oak ring-offset-2 group-has-[:focus-visible]:ring-2" />
      </article>
    </Tilt>
  );
}
