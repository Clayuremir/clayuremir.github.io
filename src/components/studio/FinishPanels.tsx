"use client";

import { useSyncExternalStore } from "react";
import { Cloud, Moon, Sun, Sunset, type LucideIcon } from "lucide-react";
import type { FloorMaterialId, LightingPreset, WallMaterialId, WallSide } from "@/types";
import {
  FLOOR_MATERIALS,
  LIGHTING_PRESETS,
  WALL_COLORS,
  WALL_MATERIALS,
  colorName,
  getFloorMaterial,
  getWallMaterial,
} from "@/lib/data/materials";
import { wallNetArea } from "@/lib/calculations/budget";
import { formatPrice } from "@/lib/utils/format";
import { floorCanvas, previewOf, wallCanvas } from "@/three/materials/painters";
import { useStudioStore } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";
import { PanelSection, RangeField, Segmented } from "./controls";

const subscribeNever = () => () => {};

/** Swatch preview painted by the very same code as the 3D texture (client only). */
function useCanvasPreview(key: string, make: () => HTMLCanvasElement) {
  return useSyncExternalStore(
    subscribeNever,
    () => previewOf(key, make()),
    () => null,
  );
}

function FinishPreview({ previewKey, make, tint, className }: { previewKey: string; make: () => HTMLCanvasElement; tint?: string; className?: string }) {
  const src = useCanvasPreview(previewKey, make);
  return (
    <span className={cn("relative block overflow-hidden rounded-card bg-sand", className)} style={tint ? { backgroundColor: tint } : undefined}>
      {src && (
        // eslint-disable-next-line @next/next/no-img-element -- generated data URL, nothing to optimise
        <img src={src} alt="" className="absolute inset-0 size-full object-cover" style={tint ? { mixBlendMode: "multiply" } : undefined} />
      )}
    </span>
  );
}

/* ───────────── Walls ───────────── */

const targets: { value: "all" | WallSide; label: string }[] = [
  { value: "all", label: "All" },
  { value: "back", label: "Back" },
  { value: "left", label: "Left" },
  { value: "right", label: "Right" },
  { value: "front", label: "Front" },
];

export function WallsPanel() {
  const room = useStudioStore((state) => state.room);
  const walls = useStudioStore((state) => state.walls);
  const wallTarget = useStudioStore((state) => state.wallTarget);
  const setWallTarget = useStudioStore((state) => state.setWallTarget);
  const setWallFinish = useStudioStore((state) => state.setWallFinish);

  const sides: WallSide[] = wallTarget === "all" ? ["back", "left", "right", "front"] : [wallTarget];
  const finish = walls[sides[0]];
  const mixed = sides.some(
    (side) =>
      walls[side].materialId !== finish.materialId ||
      walls[side].textureId !== finish.textureId ||
      walls[side].color !== finish.color,
  );
  const material = getWallMaterial(finish.materialId);
  const area = sides.reduce((sum, side) => sum + wallNetArea(side, room), 0);

  return (
    <>
      <PanelSection title="Apply to">
        <Segmented label="Walls to edit" value={wallTarget} options={targets} onChange={setWallTarget} />
        <p className="mt-2 text-xs leading-relaxed text-stone">
          {wallTarget === "all"
            ? mixed
              ? "Walls have different finishes — changes now apply to all four."
              : "Changes apply to all four walls. Pick one wall for an accent."
            : `Editing the ${wallTarget} wall only — an accent wall.`}
        </p>
      </PanelSection>

      <PanelSection title="Material">
        <ul className="-mx-2 space-y-1">
          {WALL_MATERIALS.map((option) => {
            const selected = option.id === finish.materialId && !mixed;
            return (
              <li key={option.id}>
                <button
                  type="button"
                  aria-pressed={selected}
                  onClick={() => setWallFinish({ materialId: option.id as WallMaterialId })}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-card px-2 py-2 text-left transition-colors duration-200",
                    selected ? "bg-sand/80" : "hover:bg-sand/50",
                  )}
                >
                  <FinishPreview
                    previewKey={`wall-${option.id}-${option.textures[0].id}`}
                    make={() => wallCanvas(option.id, option.textures[0].id)}
                    tint={finish.color}
                    className={cn("size-11 shrink-0 ring-1", selected ? "ring-ink" : "ring-ink/10")}
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[13.5px] font-semibold text-ink">{option.name}</span>
                    <span className="block truncate text-[11.5px] text-stone">{option.description}</span>
                  </span>
                  <span className="shrink-0 text-[11.5px] tabular-nums text-stone">${option.pricePerSqm}/m²</span>
                </button>
              </li>
            );
          })}
        </ul>
      </PanelSection>

      <PanelSection title="Texture">
        <Segmented
          label="Surface texture"
          value={finish.textureId}
          options={material.textures.map((t) => ({ value: t.id, label: t.label }))}
          onChange={(textureId) => setWallFinish({ textureId })}
        />
      </PanelSection>

      <PanelSection title="Colour" aside={<span className="text-xs text-stone">{mixed ? "Mixed" : colorName(finish.color)}</span>}>
        <div role="radiogroup" aria-label="Wall colour" className="grid grid-cols-6 gap-2">
          {WALL_COLORS.map((swatch) => {
            const selected = !mixed && swatch.hex === finish.color;
            return (
              <button
                key={swatch.hex}
                type="button"
                role="radio"
                aria-checked={selected}
                aria-label={swatch.name}
                title={swatch.name}
                onClick={() => setWallFinish({ color: swatch.hex })}
                className="relative grid aspect-square place-items-center rounded-full transition-transform duration-300 ease-luxe hover:scale-105"
              >
                <span className={cn("absolute inset-0 rounded-full border", selected ? "border-ink" : "border-transparent")} />
                <span className="size-[calc(100%-7px)] rounded-full ring-1 ring-ink/10" style={{ backgroundColor: swatch.hex }} />
              </button>
            );
          })}
        </div>
        <p className="mt-5 flex items-baseline justify-between border-t border-line pt-4 text-[13px]">
          <span className="text-stone">
            {area.toFixed(1)} m² {wallTarget === "all" ? "of wall" : `· ${wallTarget} wall`}
          </span>
          <span className="font-semibold tabular-nums text-ink">{formatPrice(Math.round(area * material.pricePerSqm))}</span>
        </p>
      </PanelSection>
    </>
  );
}

/* ───────────── Floor ───────────── */

export function FloorPanel() {
  const room = useStudioStore((state) => state.room);
  const floor = useStudioStore((state) => state.floor);
  const setFloor = useStudioStore((state) => state.setFloor);
  const spec = getFloorMaterial(floor);
  const area = room.width * room.depth;

  return (
    <PanelSection title="Floor" aside={<span className="text-xs tabular-nums text-stone">{area.toFixed(1)} m²</span>}>
      <ul className="grid grid-cols-2 gap-x-3 gap-y-4">
        {FLOOR_MATERIALS.map((option) => {
          const selected = option.id === floor;
          return (
            <li key={option.id}>
              <button
                type="button"
                aria-pressed={selected}
                onClick={() => setFloor(option.id as FloorMaterialId)}
                className="group block w-full text-left"
              >
                <FinishPreview
                  previewKey={`floor-${option.id}`}
                  make={() => floorCanvas(option.id)}
                  className={cn(
                    "aspect-[4/3] w-full ring-2 ring-offset-2 ring-offset-ivory transition-shadow",
                    selected ? "ring-ink" : "ring-transparent group-hover:ring-oat",
                  )}
                />
                <span className="eyebrow mt-2 block text-[9.5px] text-oak">{option.family}</span>
                <span className="mt-0.5 block text-[13px] font-semibold leading-snug text-ink">{option.name}</span>
                <span className="block text-[11.5px] tabular-nums text-stone">${option.pricePerSqm} / m²</span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="mt-5 text-xs leading-relaxed text-stone">{spec.description}</p>
      <p className="mt-3 flex items-baseline justify-between border-t border-line pt-4 text-[13px]">
        <span className="text-stone">
          {area.toFixed(1)} m² × ${spec.pricePerSqm}
        </span>
        <span className="font-semibold tabular-nums text-ink">{formatPrice(Math.round(area * spec.pricePerSqm))}</span>
      </p>
    </PanelSection>
  );
}

/* ───────────── Lighting ───────────── */

const presetIcons: Record<LightingPreset, LucideIcon> = { daylight: Sun, warm: Sunset, cool: Cloud, night: Moon };

export function LightingPanel() {
  const lighting = useStudioStore((state) => state.lighting);
  const setLightingPreset = useStudioStore((state) => state.setLightingPreset);
  const setBrightness = useStudioStore((state) => state.setBrightness);

  return (
    <>
      <PanelSection title="Lighting">
        <div role="radiogroup" aria-label="Lighting preset" className="grid grid-cols-2 gap-2.5">
          {LIGHTING_PRESETS.map((preset) => {
            const Icon = presetIcons[preset.id];
            const selected = lighting.preset === preset.id;
            return (
              <button
                key={preset.id}
                type="button"
                role="radio"
                aria-checked={selected}
                onClick={() => setLightingPreset(preset.id)}
                className={cn(
                  "rounded-card border p-3.5 text-left transition-colors duration-300",
                  selected ? "border-ink bg-ink text-ivory" : "border-line bg-ivory text-ink hover:border-ink/40",
                )}
              >
                <Icon aria-hidden strokeWidth={1.5} className={cn("size-5", selected ? "text-oat" : "text-oak")} />
                <span className="mt-3 block text-[13.5px] font-semibold">{preset.name}</span>
                <span className={cn("mt-1 block text-[11.5px] leading-snug", selected ? "text-ivory/70" : "text-stone")}>
                  {preset.description}
                </span>
              </button>
            );
          })}
        </div>
      </PanelSection>
      <PanelSection title="Exposure">
        <RangeField
          label="Brightness"
          value={Math.round(lighting.brightness * 100)}
          min={60}
          max={140}
          step={5}
          unit="%"
          decimals={0}
          onChange={(percent) => setBrightness(percent / 100)}
        />
        <p className="mt-4 text-xs leading-relaxed text-stone">
          Lamps in the room turn on with the Warm and Night presets; the ceiling downlights light up at night.
        </p>
      </PanelSection>
    </>
  );
}
