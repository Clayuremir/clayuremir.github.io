import Image from "next/image";
import Link from "next/link";
import type { FurnitureItem } from "@/types";
import { categoryLabel, productHref, productRender } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/**
 * Catalogue card: the studio render of the piece (from its 3D model), and on
 * hover its styled photo where there is one.
 */
export function ProductCard({ item, sizes, className }: { item: FurnitureItem; sizes: string; className?: string }) {
  return (
    <article className={cn("group relative", className)}>
      <div className="relative aspect-square overflow-hidden rounded-card bg-[#f0eae1]">
        <Image
          src={productRender(item.modelId)}
          alt=""
          fill
          sizes={sizes}
          className="object-cover transition-transform duration-[1200ms] ease-luxe group-hover:scale-[1.04]"
        />
        {item.image && (
          <Image
            src={item.image}
            alt=""
            fill
            sizes={sizes}
            className="object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100"
          />
        )}
        <span className="eyebrow absolute left-3 top-3 rounded-full bg-ivory/85 px-2.5 py-1 text-[9.5px] text-ink backdrop-blur-sm">
          {categoryLabel(item.category)}
        </span>
      </div>
      <div className="mt-4 sm:flex sm:items-start sm:justify-between sm:gap-3">
        <div className="min-w-0">
          <h3 className="font-display text-[19px] leading-tight text-ink sm:text-[22px]">
            {/* The whole card is the link (stretched), so the heading carries its name. */}
            <Link href={productHref(item.id)} className="after:absolute after:inset-0 focus-visible:outline-none">
              {item.name}
            </Link>
          </h3>
          <p className="mt-1 text-[12.5px] tabular-nums text-stone">
            {item.dimensions.w} × {item.dimensions.d} × {item.dimensions.h} cm
          </p>
        </div>
        <p className="mt-1.5 shrink-0 text-[14px] font-semibold tabular-nums text-ink sm:mt-0 sm:pt-1">{formatPrice(item.price)}</p>
      </div>
      <div className="mt-3 flex items-center gap-1.5" aria-label={`${item.colors.length} ${item.colors.length === 1 ? "finish" : "finishes"}`}>
        {item.colors.map((color) => (
          <span key={color.name} title={color.name} className="size-3 rounded-full ring-1 ring-ink/10" style={{ backgroundColor: color.hex }} />
        ))}
      </div>
      {/* Visible focus for the stretched link. */}
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-card ring-oak ring-offset-2 group-has-[:focus-visible]:ring-2" />
    </article>
  );
}
