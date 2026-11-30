"use client";

import { useEffect, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Search, SlidersHorizontal, X } from "lucide-react";
import type { FurnitureCategory } from "@/types";
import { furniture } from "@/lib/data/furniture";
import {
  CATEGORIES,
  EMPTY_FILTERS,
  MATERIAL_FAMILIES,
  PRICE_RANGES,
  ROOM_LABELS,
  SORTS,
  filterCatalog,
  filtersFromParams,
  filtersToQuery,
  type CatalogFilters,
} from "@/lib/data/catalog";
import { cn } from "@/lib/utils/cn";
import { ProductCard } from "./ProductCard";

const select =
  "h-10 cursor-pointer appearance-none rounded-full border border-ink/12 bg-ivory bg-[length:14px] bg-[right_0.8rem_center] bg-no-repeat pl-4 pr-9 text-[13px] font-medium text-ink outline-none transition-colors hover:border-ink/40 focus-visible:border-ink";
const chevron = {
  backgroundImage:
    "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%237a7067' stroke-width='1.8'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
};

/**
 * Catalogue browser. Filters start from the URL (`/furniture?room=bedroom&material=wood`)
 * and are mirrored back to it with history.replaceState, so filtered views can
 * be linked to and survive a reload without a server round trip.
 */
export function FurnitureCatalog() {
  // Next.js keeps this page alive between visits. A fresh link to it (e.g.
  // /furniture?room=kitchen from the Rooms page) gets a new bfcacheId, so the
  // filters restart from that URL; back/forward and our own URL updates keep them.
  const { bfcacheId } = useRouter();
  return <Catalog key={bfcacheId} />;
}

function Catalog() {
  const pathname = usePathname();
  // The page is prerendered with the full catalogue and hydrated as is; filters
  // in the URL are applied right after. (Reading them during render would make
  // React discard the server HTML and render all cards again on the client.)
  const [filters, setFilters] = useState<CatalogFilters>(EMPTY_FILTERS);
  useEffect(() => {
    const fromUrl = filtersFromParams(new URLSearchParams(window.location.search));
    // Syncing from an external source (the URL) once, after hydration.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    if (filtersToQuery(fromUrl)) setFilters(fromUrl);
  }, []);
  const items = useMemo(() => filterCatalog(filters), [filters]);

  const update = (patch: Partial<CatalogFilters>) => {
    const next = { ...filters, ...patch };
    setFilters(next);
    // `null` state lets Next.js keep its router in sync with the new URL.
    window.history.replaceState(null, "", `${pathname}${filtersToQuery(next)}`);
  };
  const active = filters.category || filters.room || filters.material || filters.price || filters.query.trim();

  // Category counts respect every other filter, so a tab never promises results it can't show.
  const counts = useMemo(() => {
    const base = filterCatalog({ ...filters, category: null });
    const map = new Map<FurnitureCategory | "all", number>([["all", base.length]]);
    for (const item of base) map.set(item.category, (map.get(item.category) ?? 0) + 1);
    return map;
  }, [filters]);

  return (
    <div>
      {/* Search + filters */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <label className="relative block w-full lg:max-w-sm">
          <span className="sr-only">Search furniture</span>
          <Search aria-hidden strokeWidth={1.7} className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-stone" />
          <input
            type="search"
            value={filters.query}
            onChange={(event) => update({ query: event.target.value })}
            placeholder="Search oak, linen, desk…"
            className="h-11 w-full rounded-full border border-ink/12 bg-ivory pl-11 pr-4 text-[14px] text-ink outline-none transition-colors placeholder:text-stone/70 hover:border-ink/40 focus:border-ink"
          />
        </label>
        <div className="flex flex-wrap items-center gap-2">
          <SlidersHorizontal aria-hidden strokeWidth={1.6} className="mr-1 hidden size-4 text-stone sm:block" />
          <select aria-label="Room" value={filters.room ?? ""} onChange={(e) => update({ room: (e.target.value || null) as CatalogFilters["room"] })} className={select} style={chevron}>
            <option value="">Any room</option>
            {Object.entries(ROOM_LABELS).map(([id, label]) => (
              <option key={id} value={id}>
                {label}
              </option>
            ))}
          </select>
          <select aria-label="Material" value={filters.material ?? ""} onChange={(e) => update({ material: (e.target.value || null) as CatalogFilters["material"] })} className={select} style={chevron}>
            <option value="">Any material</option>
            {MATERIAL_FAMILIES.map((m) => (
              <option key={m.id} value={m.id}>
                {m.label}
              </option>
            ))}
          </select>
          <select aria-label="Price" value={filters.price ?? ""} onChange={(e) => update({ price: (e.target.value || null) as CatalogFilters["price"] })} className={select} style={chevron}>
            <option value="">Any price</option>
            {PRICE_RANGES.map((p) => (
              <option key={p.id} value={p.id}>
                {p.label}
              </option>
            ))}
          </select>
          <select aria-label="Sort" value={filters.sort} onChange={(e) => update({ sort: e.target.value as CatalogFilters["sort"] })} className={select} style={chevron}>
            {SORTS.map((s) => (
              <option key={s.id} value={s.id}>
                {s.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Category tabs */}
      <div role="tablist" aria-label="Categories" className="no-scrollbar -mx-5 mt-6 flex gap-2 overflow-x-auto px-5 pb-1 md:mx-0 md:flex-wrap md:px-0">
        {[{ id: "all" as const, label: "All" }, ...CATEGORIES].map((c) => {
          const selected = (filters.category ?? "all") === c.id;
          const count = counts.get(c.id) ?? 0;
          return (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={selected}
              disabled={!selected && count === 0}
              onClick={() => update({ category: c.id === "all" ? null : c.id })}
              className={cn(
                "flex h-9 shrink-0 items-center gap-2 rounded-full border px-4 text-[13px] font-semibold transition-colors duration-300 disabled:opacity-35",
                selected ? "border-ink bg-ink text-ivory" : "border-ink/12 text-ink/75 hover:border-ink/40 hover:text-ink",
              )}
            >
              {c.label}
              <span className={cn("text-[11px] tabular-nums", selected ? "text-ivory/70" : "text-stone")}>{count}</span>
            </button>
          );
        })}
      </div>

      <div className="mt-8 flex items-center justify-between gap-4 border-t border-line pt-5">
        <p role="status" className="text-[13px] tabular-nums text-stone">
          {items.length} of {furniture.length} pieces
        </p>
        {active && (
          <button type="button" onClick={() => update({ ...EMPTY_FILTERS, sort: filters.sort })} className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
            <X aria-hidden strokeWidth={1.8} className="size-3.5" />
            Clear filters
          </button>
        )}
      </div>

      <h2 className="sr-only">Pieces</h2>
      {items.length > 0 ? (
        <ul className="mt-8 grid grid-cols-2 gap-x-4 gap-y-12 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4">
          {items.map((item) => (
            <li key={item.id}>
              <ProductCard item={item} sizes="(min-width: 1280px) 320px, (min-width: 768px) 30vw, 46vw" />
            </li>
          ))}
        </ul>
      ) : (
        <div className="mt-10 rounded-card bg-linen px-6 py-16 text-center">
          <p className="font-display text-3xl text-ink">Nothing matches that combination</p>
          <p className="mx-auto mt-2 max-w-md text-[14px] leading-relaxed text-stone">
            Try a different material or price range — or ask a designer to source something specific.
          </p>
          <button
            type="button"
            onClick={() => update({ ...EMPTY_FILTERS, sort: filters.sort })}
            className="link-underline mt-6 pb-0.5 text-[14px] font-semibold text-ink"
          >
            Clear filters
          </button>
        </div>
      )}
    </div>
  );
}
