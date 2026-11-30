"use client";

import { Armchair, BrickWall, Crosshair, Grid3x3, Lightbulb, Ruler, Wallet, type LucideIcon } from "lucide-react";
import type { RoomType, WallMode } from "@/types";
import { useDialogStore } from "@/store/dialogStore";
import { getFurniture } from "@/lib/data/furniture";
import { formatPrice } from "@/lib/utils/format";
import { ROOM_LIMITS, roomArea } from "@/lib/studio/room";
import { useSelection, useStudioStore, type StudioPanel } from "@/store/studioStore";
import { cn } from "@/lib/utils/cn";
import { CatalogPanel } from "./CatalogPanel";
import { BudgetPanel } from "./BudgetPanel";
import { FloorPanel, LightingPanel, WallsPanel } from "./FinishPanels";
import { Inspector } from "./Inspector";
import { PanelSection, RangeField, Segmented, Switch } from "./controls";

const wallModes: { value: WallMode; label: string; hint: string }[] = [
  { value: "auto", label: "Cutaway", hint: "Walls between you and the room drop away as you orbit." },
  { value: "full", label: "Full", hint: "Every wall at full height — best from inside the room." },
  { value: "low", label: "Low", hint: "All walls cut low, like an architect's model." },
];

const roomTypes: { value: RoomType; label: string }[] = [
  { value: "living", label: "Living" },
  { value: "bedroom", label: "Bedroom" },
  { value: "kitchen", label: "Kitchen" },
  { value: "office", label: "Office" },
];

function RoomPanel() {
  const room = useStudioStore((state) => state.room);
  const setRoom = useStudioStore((state) => state.setRoom);
  const setRoomType = useStudioStore((state) => state.setRoomType);

  return (
    <PanelSection
      title="Room"
      aside={
        <button
          type="button"
          onClick={() => useDialogStore.getState().setDialog("new")}
          className="link-underline pb-0.5 text-[12px] font-semibold text-walnut"
        >
          Start from a template
        </button>
      }
    >
      <Segmented label="Room type" value={room.type} options={roomTypes} onChange={setRoomType} className="mb-2" />
      <p className="mb-6 text-[11.5px] leading-relaxed text-stone">Names the room in quotes and suggests pieces that suit it.</p>
      <div className="space-y-6">
        <RangeField label="Width" value={room.width} {...ROOM_LIMITS.width} onChange={(width) => setRoom({ width })} />
        <RangeField label="Depth" value={room.depth} {...ROOM_LIMITS.depth} onChange={(depth) => setRoom({ depth })} />
        <RangeField
          label="Ceiling height"
          value={room.height}
          {...ROOM_LIMITS.height}
          decimals={2}
          onChange={(height) => setRoom({ height })}
        />
      </div>
      <dl className="mt-6 grid grid-cols-2 gap-3">
        <div className="rounded-card bg-linen px-4 py-3">
          <dt className="text-[11px] text-stone">Floor area</dt>
          <dd className="mt-1 font-display text-2xl tabular-nums leading-none">
            {roomArea(room).toFixed(1)}
            <span className="ml-1 font-sans text-xs text-stone">m²</span>
          </dd>
        </div>
        <div className="rounded-card bg-linen px-4 py-3">
          <dt className="text-[11px] text-stone">Volume</dt>
          <dd className="mt-1 font-display text-2xl tabular-nums leading-none">
            {(roomArea(room) * room.height).toFixed(0)}
            <span className="ml-1 font-sans text-xs text-stone">m³</span>
          </dd>
        </div>
      </dl>
    </PanelSection>
  );
}

function DisplayPanel() {
  const wallMode = useStudioStore((state) => state.wallMode);
  const setWallMode = useStudioStore((state) => state.setWallMode);
  const showDimensions = useStudioStore((state) => state.showDimensions);
  const setShowDimensions = useStudioStore((state) => state.setShowDimensions);

  return (
    <PanelSection title="Display">
      <p className="mb-2 text-[13px] font-medium text-ink">Walls</p>
      <Segmented label="Wall display" value={wallMode} options={wallModes} onChange={setWallMode} />
      <p className="mt-2 min-h-[2.5em] text-xs leading-relaxed text-stone">
        {wallModes.find((mode) => mode.value === wallMode)?.hint}
      </p>
      <div className="mt-5">
        <Switch
          label="Room dimensions"
          description="Show width, depth and ceiling height in the scene."
          checked={showDimensions}
          onChange={setShowDimensions}
        />
      </div>
    </PanelSection>
  );
}

function ItemsPanel() {
  const layout = useStudioStore((state) => state.layout);
  const hoveredUid = useStudioStore((state) => state.hoveredUid);
  const setHovered = useStudioStore((state) => state.setHovered);
  const select = useStudioStore((state) => state.select);
  const focusItem = useStudioStore((state) => state.focusItem);

  return (
    <PanelSection title="In this room" aside={<span className="text-xs tabular-nums text-stone">{layout.length} pieces</span>}>
      {layout.length === 0 ? (
        <p className="text-[13px] leading-relaxed text-stone">The room is empty. Add a piece from the catalogue above.</p>
      ) : (
        <ul className="-mx-2">
          {layout.map((item) => {
            const product = getFurniture(item.furnitureId);
            if (!product) return null;
            return (
              <li
                key={item.uid}
                onMouseEnter={() => setHovered(item.uid)}
                onMouseLeave={() => setHovered(null)}
                className={cn(
                  "flex items-center gap-1 rounded-card transition-colors duration-200",
                  hoveredUid === item.uid ? "bg-sand/70" : "hover:bg-sand/50",
                )}
              >
                <button
                  type="button"
                  onClick={() => select(item.uid)}
                  className="min-w-0 flex-1 px-2 py-2.5 text-left"
                >
                  <span className="block truncate text-[13.5px] font-medium text-ink">{product.name}</span>
                  <span className="block text-[11.5px] tabular-nums text-stone">
                    {formatPrice(product.price)} · {product.dimensions.w} × {product.dimensions.d} cm
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => focusItem(item.uid)}
                  aria-label={`Focus the camera on ${product.name}`}
                  title="Focus"
                  className="mr-1 grid size-9 shrink-0 place-items-center rounded-full text-oak transition-colors hover:bg-ivory"
                >
                  <Crosshair aria-hidden strokeWidth={1.6} className="size-4" />
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </PanelSection>
  );
}

const tabs: { id: StudioPanel; label: string; Icon: LucideIcon }[] = [
  { id: "room", label: "Room", Icon: Ruler },
  { id: "walls", label: "Walls", Icon: BrickWall },
  { id: "floor", label: "Floor", Icon: Grid3x3 },
  { id: "furniture", label: "Furniture", Icon: Armchair },
  { id: "lighting", label: "Light", Icon: Lightbulb },
  { id: "budget", label: "Budget", Icon: Wallet },
];

/** Sidebar content (desktop aside and mobile bottom sheet): inspector when a piece is selected, else tabs. */
export function StudioPanels() {
  const { item, product } = useSelection();
  const panel = useStudioStore((state) => state.panel);
  const setPanel = useStudioStore((state) => state.setPanel);

  if (item && product) return <Inspector item={item} product={product} />;

  return (
    <>
      <div
        role="tablist"
        aria-label="Studio panels"
        className="sticky top-0 z-10 grid grid-cols-6 border-b border-line bg-ivory/95 px-1.5 pt-1.5 backdrop-blur"
      >
        {tabs.map(({ id, label, Icon }) => (
          <button
            key={id}
            type="button"
            role="tab"
            aria-selected={panel === id}
            onClick={() => setPanel(id)}
            className={cn(
              "relative flex flex-col items-center gap-1 px-1 pb-2.5 pt-2 text-[11px] font-semibold transition-colors",
              panel === id ? "text-ink" : "text-stone hover:text-ink",
            )}
          >
            <Icon aria-hidden strokeWidth={1.5} className="size-[18px]" />
            {label}
            <span
              aria-hidden
              className={cn(
                "absolute inset-x-2 bottom-0 h-0.5 rounded-full bg-ink transition-opacity",
                panel === id ? "opacity-100" : "opacity-0",
              )}
            />
          </button>
        ))}
      </div>
      {panel === "room" && (
        <>
          <RoomPanel />
          <DisplayPanel />
        </>
      )}
      {panel === "walls" && <WallsPanel />}
      {panel === "floor" && <FloorPanel />}
      {panel === "furniture" && (
        <>
          <CatalogPanel />
          <ItemsPanel />
        </>
      )}
      {panel === "lighting" && <LightingPanel />}
      {panel === "budget" && <BudgetPanel />}
    </>
  );
}
