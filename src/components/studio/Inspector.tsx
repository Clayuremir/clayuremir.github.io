"use client";

import Image from "next/image";
import { ArrowLeft, Copy, Crosshair, RotateCcw, RotateCw, Trash2 } from "lucide-react";
import type { FurnitureItem, LayoutItem, WallSide } from "@/types";
import { formatPrice } from "@/lib/utils/format";
import { SCALE_LIMITS, WALL_HANG_HEIGHT, footprint, placementOf } from "@/lib/studio/placement";
import { useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";
import { PanelSection, RangeField, Segmented } from "./controls";
import { productRender } from "@/lib/data/catalog";

const toDegrees = (radians: number) => Math.round((((radians * 180) / Math.PI) % 360 + 360) % 360);

const walls: { value: WallSide; label: string }[] = [
  { value: "back", label: "Back" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "front", label: "Front" },
];

/** Everything about the selected piece: finish, size, rotation, placement and actions. */
export function Inspector({ item, product }: { item: LayoutItem; product: FurnitureItem }) {
  const room = useStudioStore((state) => state.room);
  const select = useStudioStore((state) => state.select);
  const setColor = useStudioStore((state) => state.setColor);
  const setScale = useStudioStore((state) => state.setScale);
  const setRotation = useStudioStore((state) => state.setRotation);
  const rotateBy = useStudioStore((state) => state.rotateBy);
  const setWall = useStudioStore((state) => state.setWall);
  const moveWallItem = useStudioStore((state) => state.moveWallItem);
  const duplicateItem = useStudioStore((state) => state.duplicateItem);
  const removeItem = useStudioStore((state) => state.removeItem);
  const focusItem = useStudioStore((state) => state.focusItem);

  const scale = item.scale ?? 1;
  const size = footprint(product, scale);
  const color = item.color ?? product.colors[0].hex;
  const { position } = placementOf(item, product, room);
  const fromLeft = position[0] + room.width / 2;
  const fromBack = position[2] + room.depth / 2;

  return (
    <div>
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-line bg-ivory/95 px-3 py-2 backdrop-blur">
        <button
          type="button"
          onClick={() => select(null)}
          className="flex h-9 items-center gap-2 rounded-full px-2.5 text-[13px] font-semibold text-ink transition-colors hover:bg-sand"
        >
          <ArrowLeft aria-hidden strokeWidth={1.6} className="size-4" />
          Done
        </button>
        <span className="eyebrow pr-2 text-[10px] text-stone">Selected</span>
      </div>

      <div className="flex gap-4 px-5 pb-5 pt-5">
        <div className="relative size-20 shrink-0 overflow-hidden rounded-card bg-[#f0eae1]">
          <Image src={productRender(product.modelId)} alt="" fill sizes="80px" className="object-cover" />
        </div>
        <div className="min-w-0">
          <p className="eyebrow text-[10px] text-oak">{product.collection} collection</p>
          <h2 className="mt-1 font-display text-[26px] leading-none text-ink">{product.name}</h2>
          <p className="mt-2 text-[13px] tabular-nums text-stone">
            <span className="font-semibold text-ink">{formatPrice(product.price)}</span> · {Math.round(size.w * 100)} ×{" "}
            {Math.round(size.d * 100)} × {Math.round(size.h * 100)} cm
          </p>
        </div>
      </div>

      {product.colors.length > 1 && (
        <PanelSection title="Finish" aside={<span className="text-xs text-stone">{product.colors.find((c) => c.hex === color)?.name}</span>}>
          <div role="radiogroup" aria-label={`${product.name} finish`} className="flex flex-wrap gap-2">
            {product.colors.map((swatch) => {
              const selected = swatch.hex === color;
              return (
                <button
                  key={swatch.hex}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={swatch.name}
                  title={swatch.name}
                  onClick={() => setColor(item.uid, swatch.hex)}
                  className="relative grid size-10 place-items-center rounded-full transition-transform duration-300 ease-luxe hover:scale-105"
                >
                  <span className={cn("absolute inset-0 rounded-full border", selected ? "border-ink" : "border-transparent")} />
                  <span className="size-8 rounded-full ring-1 ring-ink/10" style={{ backgroundColor: swatch.hex }} />
                </button>
              );
            })}
          </div>
        </PanelSection>
      )}

      <PanelSection title="Size">
        <RangeField
          label="Scale"
          value={Math.round(scale * 100)}
          min={SCALE_LIMITS.min * 100}
          max={SCALE_LIMITS.max * 100}
          step={SCALE_LIMITS.step * 100}
          unit="%"
          decimals={0}
          onChange={(percent) => setScale(item.uid, percent / 100)}
        />
      </PanelSection>

      {item.wall ? (
        <PanelSection title="Placement">
          <p className="mb-2 text-[13px] font-medium text-ink">Wall</p>
          <Segmented label="Wall" value={item.wall} options={walls} onChange={(wall) => setWall(item.uid, wall)} />
          <div className="mt-5">
            <RangeField
              label="Height (centre)"
              value={item.y ?? WALL_HANG_HEIGHT}
              min={Math.round((size.h / 2 + 0.25) * 100) / 100}
              max={Math.max(Math.round((room.height - size.h / 2 - 0.08) * 100) / 100, size.h / 2 + 0.3)}
              step={0.05}
              decimals={2}
              onChange={(y) => moveWallItem(item.uid, item.along ?? 0, y, false, `height:${item.uid}`)}
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-stone">Drag the piece along the wall to reposition it.</p>
        </PanelSection>
      ) : (
        <PanelSection title="Rotation" aside={<span className="font-display text-xl tabular-nums leading-none text-ink">{toDegrees(item.rotationY ?? 0)}°</span>}>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => rotateBy(item.uid, Math.PI / 12)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-ink/12 text-[12.5px] font-semibold transition-colors hover:border-ink"
            >
              <RotateCcw aria-hidden strokeWidth={1.6} className="size-4" /> 15°
            </button>
            <button
              type="button"
              onClick={() => rotateBy(item.uid, -Math.PI / 12)}
              className="flex h-10 items-center justify-center gap-1.5 rounded-full border border-ink/12 text-[12.5px] font-semibold transition-colors hover:border-ink"
            >
              <RotateCw aria-hidden strokeWidth={1.6} className="size-4" /> 15°
            </button>
            <button
              type="button"
              onClick={() => rotateBy(item.uid, -Math.PI / 2)}
              className="h-10 rounded-full border border-ink/12 text-[12.5px] font-semibold transition-colors hover:border-ink"
            >
              Turn 90°
            </button>
          </div>
          <div className="mt-4">
            <RangeField
              label="Angle"
              value={toDegrees(item.rotationY ?? 0)}
              min={0}
              max={355}
              step={5}
              unit="°"
              decimals={0}
              onChange={(degrees) => setRotation(item.uid, (degrees * Math.PI) / 180)}
            />
          </div>
          <p className="mt-4 text-xs leading-relaxed text-stone">
            {fromLeft.toFixed(2)} m from the left wall · {fromBack.toFixed(2)} m from the back wall. Drag the piece to move it,
            or the round handle to rotate. Hold Shift for free placement.
          </p>
        </PanelSection>
      )}

      <div className="grid grid-cols-3 gap-2 px-5 py-6">
        <button
          type="button"
          onClick={() => focusItem(item.uid)}
          className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-ink/12 text-[12.5px] font-semibold transition-colors hover:border-ink"
        >
          <Crosshair aria-hidden strokeWidth={1.6} className="size-4" /> Focus
        </button>
        <button
          type="button"
          onClick={() => duplicateItem(item.uid)}
          className="flex h-11 items-center justify-center gap-1.5 rounded-full border border-ink/12 text-[12.5px] font-semibold transition-colors hover:border-ink"
        >
          <Copy aria-hidden strokeWidth={1.6} className="size-4" /> Duplicate
        </button>
        <button
          type="button"
          onClick={() => removeItem(item.uid)}
          className="flex h-11 items-center justify-center gap-1.5 rounded-full bg-[#8c3b2a] text-[12.5px] font-semibold text-ivory transition-colors hover:bg-[#73301f]"
        >
          <Trash2 aria-hidden strokeWidth={1.6} className="size-4" /> Remove
        </button>
      </div>
      <p className="px-5 pb-6 text-[11.5px] leading-relaxed text-stone">
        Shortcuts: arrows nudge · R rotate · Delete remove · Esc deselect
      </p>
    </div>
  );
}
