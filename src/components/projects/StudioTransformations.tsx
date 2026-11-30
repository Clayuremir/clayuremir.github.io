"use client";

import { useState } from "react";
import { CompareSlider } from "@/components/homepage/CompareSlider";
import { Button } from "@/components/ui/Button";
import { ROOM_LABELS } from "@/lib/data/catalog";
import { getFurniture } from "@/lib/data/furniture";
import { computeBudget } from "@/lib/calculations/budget";
import { getTemplate, templateImage, type DesignTemplate } from "@/lib/studio/templates";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

/** One template per room type, each rendered empty and furnished from the same camera. */
const PAIRS = ["living-library", "bedroom-retreat", "kitchen-island", "office-study"].map((id) => getTemplate(id) as DesignTemplate);

/** Before/after pairs rendered by the studio engine, with what went in and what it costs. */
export function StudioTransformations() {
  const [active, setActive] = useState(PAIRS[0]);
  const budget = computeBudget(active.design);
  const lines = budget.furniture.lines;

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-14">
      <div className="lg:col-span-8">
        <div role="tablist" aria-label="Room" className="no-scrollbar -mx-5 mb-5 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
          {PAIRS.map((template) => (
            <button
              key={template.id}
              type="button"
              role="tab"
              aria-selected={template.id === active.id}
              onClick={() => setActive(template)}
              className={cn(
                "h-9 shrink-0 rounded-full border px-4 text-ui font-semibold transition-colors",
                template.id === active.id ? "border-ivory bg-ivory text-ink" : "border-ivory/20 text-ivory/75 hover:border-ivory/60 hover:text-ivory",
              )}
            >
              {ROOM_LABELS[template.room]}
            </button>
          ))}
        </div>
        {/* Keyed so the handle resets for each room. */}
        <CompareSlider
          key={active.id}
          before={{ src: `/images/rooms/${active.id}-before.jpg`, alt: `Before: the empty ${ROOM_LABELS[active.room].toLowerCase()} — bare walls and a concrete floor` }}
          after={{ src: templateImage(active.id), alt: `After: ${active.name} — ${active.summary}` }}
        />
      </div>
      <div className="lg:col-span-4 lg:pt-14">
        <p data-depth="12" className="eyebrow text-oat">{ROOM_LABELS[active.room]}</p>
        <h3 className="mt-3 font-display text-4xl leading-tight">{active.name}</h3>
        <p className="mt-3 text-body leading-relaxed text-ivory/70">{active.summary}</p>
        <ul className="mt-6 divide-y divide-ivory/10 border-y border-ivory/10 text-body-sm">
          {lines.map((line) => (
            <li key={line.furnitureId} className="flex items-baseline justify-between gap-4 py-2.5">
              <span>
                {getFurniture(line.furnitureId)?.name ?? line.name}
                {line.qty > 1 && <span className="text-ivory/60"> × {line.qty}</span>}
              </span>
              <span className="tabular-nums text-ivory/60">{formatPrice(line.amount)}</span>
            </li>
          ))}
        </ul>
        <p className="mt-2 flex justify-between text-ui text-ivory/60">
          <span>Floor, walls, delivery</span>
          <span className="tabular-nums">{formatPrice(budget.total - budget.furniture.subtotal)}</span>
        </p>
        <p className="mt-4 flex items-baseline justify-between">
          <span className="font-semibold">Estimate</span>
          <span className="font-display text-3xl tabular-nums">{formatPrice(budget.total)}</span>
        </p>
        <Button href={`/studio?template=${active.id}`} variant="light" className="mt-8 w-full" arrow>
          Open this room in 3D
        </Button>
      </div>
    </div>
  );
}
