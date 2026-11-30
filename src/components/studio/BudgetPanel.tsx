"use client";

import { useId, useState } from "react";
import { DELIVERY_MINIMUM, DELIVERY_RATE } from "@/lib/calculations/budget";
import { formatPrice } from "@/lib/utils/format";
import { useAnimatedNumber, useBudget } from "@/lib/studio/useBudget";
import { useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";
import { PanelSection } from "./controls";

const SEGMENTS = [
  { key: "furniture", label: "Furniture", color: "bg-ink" },
  { key: "floor", label: "Floor", color: "bg-walnut" },
  { key: "walls", label: "Walls", color: "bg-oak" },
  { key: "delivery", label: "Delivery", color: "bg-oat" },
] as const;

/** Live estimate: total, optional target, breakdown and line items. */
export function BudgetPanel() {
  const budget = useBudget();
  const target = useStudioStore((state) => state.budgetTarget);
  const setBudgetTarget = useStudioStore((state) => state.setBudgetTarget);
  const total = useAnimatedNumber(budget.total);
  const inputId = useId();
  const [draft, setDraft] = useState(target ? String(target) : "");

  const parts = {
    furniture: budget.furniture.subtotal,
    floor: budget.floor.amount,
    walls: budget.walls.subtotal,
    delivery: budget.delivery,
  };
  const difference = target ? target - budget.total : 0;
  const usage = target ? Math.min(1, budget.total / target) : 0;

  return (
    <>
      <PanelSection title="Estimated total">
        <p aria-live="polite" className="font-display text-[52px] leading-none tabular-nums text-ink">
          {formatPrice(total)}
        </p>
        <p className="mt-2 text-xs leading-relaxed text-stone">
          Furniture, finishes, delivery and installation. Excludes taxes. Updates as you design.
        </p>

        <div className="mt-6 flex h-2.5 overflow-hidden rounded-full bg-sand" aria-hidden>
          {SEGMENTS.map((segment) => (
            <span
              key={segment.key}
              className={cn("h-full transition-[width] duration-500 ease-luxe", segment.color)}
              style={{ width: `${budget.total ? (parts[segment.key] / budget.total) * 100 : 0}%` }}
            />
          ))}
        </div>
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-2 text-[12.5px]">
          {SEGMENTS.map((segment) => (
            <div key={segment.key} className="flex items-center justify-between gap-2">
              <dt className="flex items-center gap-2 text-stone">
                <span aria-hidden className={cn("size-2 rounded-full", segment.color)} />
                {segment.label}
              </dt>
              <dd className="tabular-nums text-ink">{formatPrice(parts[segment.key])}</dd>
            </div>
          ))}
        </dl>
      </PanelSection>

      <PanelSection title="Your budget">
        <form
          className="flex items-center gap-2"
          onSubmit={(event) => {
            event.preventDefault();
            const value = Number(draft.replace(/[^\d.]/g, ""));
            setBudgetTarget(Number.isFinite(value) && value > 0 ? Math.round(value) : null);
          }}
        >
          <label htmlFor={inputId} className="sr-only">
            Target budget in US dollars
          </label>
          <span className="relative flex-1">
            <span aria-hidden className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-sm text-stone">
              $
            </span>
            <input
              id={inputId}
              inputMode="numeric"
              placeholder="e.g. 25000"
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              className="h-10 w-full rounded-full border border-ink/15 bg-transparent pl-7 pr-3 text-sm tabular-nums text-ink outline-none transition-colors focus:border-ink"
            />
          </span>
          <button type="submit" className="h-10 rounded-full bg-ink px-4 text-[12.5px] font-semibold text-ivory transition-colors hover:bg-walnut">
            Set
          </button>
          {target && (
            <button
              type="button"
              onClick={() => {
                setDraft("");
                setBudgetTarget(null);
              }}
              className="h-10 rounded-full px-3 text-[12.5px] font-semibold text-stone hover:text-ink"
            >
              Clear
            </button>
          )}
        </form>
        {target ? (
          <div className="mt-4">
            <div className="h-1.5 overflow-hidden rounded-full bg-sand" aria-hidden>
              <span
                className={cn("block h-full rounded-full transition-[width] duration-500 ease-luxe", difference >= 0 ? "bg-[#5f7a55]" : "bg-[#8c3b2a]")}
                style={{ width: `${usage * 100}%` }}
              />
            </div>
            <p className={cn("mt-2 text-[13px] font-semibold", difference >= 0 ? "text-[#4f6a46]" : "text-[#8c3b2a]")}>
              {difference >= 0 ? `${formatPrice(difference)} under budget` : `${formatPrice(-difference)} over budget`}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-xs leading-relaxed text-stone">Set a target to see how much room you have left.</p>
        )}
      </PanelSection>

      <PanelSection title="Line items" aside={<span className="text-xs tabular-nums text-stone">{budget.furniture.pieces} pieces</span>}>
        <h3 className="text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">Furniture</h3>
        {budget.furniture.lines.length === 0 ? (
          <p className="mt-2 text-[13px] text-stone">No furniture yet.</p>
        ) : (
          <ul className="mt-2 divide-y divide-line">
            {budget.furniture.lines.map((line) => (
              <li key={line.furnitureId} className="flex items-baseline justify-between gap-3 py-2 text-[13px]">
                <span className="min-w-0 text-ink">
                  {line.name}
                  {line.qty > 1 && <span className="text-stone"> × {line.qty}</span>}
                </span>
                <span className="shrink-0 tabular-nums text-ink">{formatPrice(line.amount)}</span>
              </li>
            ))}
          </ul>
        )}

        <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">Finishes</h3>
        <ul className="mt-2 divide-y divide-line">
          {[budget.floor, ...budget.walls.lines].map((line) => (
            <li key={line.key} className="flex items-baseline justify-between gap-3 py-2 text-[13px]">
              <span className="min-w-0">
                <span className="block text-ink">{line.label}</span>
                <span className="block text-[11.5px] tabular-nums text-stone">{line.detail}</span>
              </span>
              <span className="shrink-0 tabular-nums text-ink">{formatPrice(line.amount)}</span>
            </li>
          ))}
        </ul>

        <h3 className="mt-5 text-[11px] font-semibold uppercase tracking-[0.14em] text-stone">Services</h3>
        <p className="mt-2 flex items-baseline justify-between gap-3 text-[13px]">
          <span>
            <span className="block text-ink">Delivery &amp; assembly</span>
            <span className="block text-[11.5px] text-stone">
              {Math.round(DELIVERY_RATE * 100)}% of furniture, minimum {formatPrice(DELIVERY_MINIMUM)}
            </span>
          </span>
          <span className="tabular-nums text-ink">{formatPrice(budget.delivery)}</span>
        </p>

        <p className="mt-5 flex items-baseline justify-between border-t border-ink/20 pt-4">
          <span className="text-[13px] font-semibold text-ink">Total</span>
          <span className="font-display text-2xl tabular-nums text-ink">{formatPrice(budget.total)}</span>
        </p>
        <p className="mt-3 text-[11.5px] leading-relaxed text-stone">
          Demo catalogue prices. Finishes are installed prices per m²; wall areas exclude the window and door.
        </p>
      </PanelSection>
    </>
  );
}
