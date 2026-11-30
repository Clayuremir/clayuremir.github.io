import type { FloorMaterialId, LayoutItem, RoomConfig, WallFinish, WallSide } from "@/types";
import { getFurniture } from "@/lib/data/furniture";
import { getFloorMaterial, getWallMaterial } from "@/lib/data/materials";
import { openingsFor } from "@/lib/studio/room";

/** Delivery, assembly and installation of furniture: a share of its price, with a minimum. */
export const DELIVERY_RATE = 0.06;
export const DELIVERY_MINIMUM = 150;

const SIDE_LABEL: Record<WallSide, string> = { back: "Back", left: "Left", right: "Right", front: "Front" };
const SIDES: WallSide[] = ["back", "left", "right", "front"];

export interface FurnitureLine {
  furnitureId: string;
  name: string;
  qty: number;
  unit: number;
  amount: number;
}

export interface SurfaceLine {
  key: string;
  label: string;
  detail: string;
  area: number;
  rate: number;
  amount: number;
}

export interface Budget {
  furniture: { lines: FurnitureLine[]; subtotal: number; pieces: number };
  floor: SurfaceLine;
  walls: { lines: SurfaceLine[]; subtotal: number; area: number };
  delivery: number;
  total: number;
}

const round = (value: number) => Math.round(value);

/** Paintable area of one wall: its face minus windows and doors, in m². */
export function wallNetArea(side: WallSide, room: RoomConfig) {
  const length = side === "back" || side === "front" ? room.width : room.depth;
  const openings = openingsFor(room)[side].reduce((sum, o) => sum + o.width * (Math.min(o.top, room.height) - o.sill), 0);
  return Math.max(0, length * room.height - openings);
}

/**
 * Live estimate for the current design: furniture at catalogue price (grouped
 * by product), floor and wall finishes by area × installed rate, plus
 * delivery and assembly. Pure — the same inputs always give the same total.
 */
export function computeBudget(input: {
  room: RoomConfig;
  layout: LayoutItem[];
  walls: Record<WallSide, WallFinish>;
  floor: FloorMaterialId;
}): Budget {
  const { room, layout, walls, floor } = input;

  // Furniture, grouped by product.
  const byProduct = new Map<string, FurnitureLine>();
  for (const item of layout) {
    const product = getFurniture(item.furnitureId);
    if (!product) continue;
    const line = byProduct.get(product.id) ?? { furnitureId: product.id, name: product.name, qty: 0, unit: product.price, amount: 0 };
    line.qty += 1;
    line.amount = line.qty * line.unit;
    byProduct.set(product.id, line);
  }
  const furnitureLines = [...byProduct.values()].sort((a, b) => b.amount - a.amount);
  const furnitureSubtotal = furnitureLines.reduce((sum, line) => sum + line.amount, 0);

  // Floor.
  const floorSpec = getFloorMaterial(floor);
  const floorArea = room.width * room.depth;
  const floorLine: SurfaceLine = {
    key: `floor-${floorSpec.id}`,
    label: floorSpec.name,
    detail: `${floorArea.toFixed(1)} m² × $${floorSpec.pricePerSqm}`,
    area: floorArea,
    rate: floorSpec.pricePerSqm,
    amount: round(floorArea * floorSpec.pricePerSqm),
  };

  // Walls, grouped by finish material + texture (colour doesn't change the price).
  const groups = new Map<string, { sides: WallSide[]; area: number; finish: WallFinish }>();
  for (const side of SIDES) {
    const finish = walls[side];
    const key = `${finish.materialId}:${finish.textureId}`;
    const group = groups.get(key) ?? { sides: [], area: 0, finish };
    group.sides.push(side);
    group.area += wallNetArea(side, room);
    groups.set(key, group);
  }
  const wallLines: SurfaceLine[] = [...groups.entries()].map(([key, group]) => {
    const spec = getWallMaterial(group.finish.materialId);
    const texture = spec.textures.find((t) => t.id === group.finish.textureId)?.label;
    const which = group.sides.length === 4 ? "All walls" : group.sides.map((s) => SIDE_LABEL[s]).join(", ");
    return {
      key: `wall-${key}`,
      label: `${spec.name}${texture ? ` · ${texture}` : ""}`,
      detail: `${which} · ${group.area.toFixed(1)} m² × $${spec.pricePerSqm}`,
      area: group.area,
      rate: spec.pricePerSqm,
      amount: round(group.area * spec.pricePerSqm),
    };
  });
  const wallsSubtotal = wallLines.reduce((sum, line) => sum + line.amount, 0);
  const wallArea = wallLines.reduce((sum, line) => sum + line.area, 0);

  const delivery = furnitureSubtotal > 0 ? round(Math.max(DELIVERY_MINIMUM, furnitureSubtotal * DELIVERY_RATE)) : 0;

  return {
    furniture: { lines: furnitureLines, subtotal: furnitureSubtotal, pieces: layout.length },
    floor: floorLine,
    walls: { lines: wallLines, subtotal: wallsSubtotal, area: wallArea },
    delivery,
    total: furnitureSubtotal + floorLine.amount + wallsSubtotal + delivery,
  };
}
