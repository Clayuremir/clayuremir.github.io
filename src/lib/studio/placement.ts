import type { FurnitureItem, LayoutItem, RoomConfig, WallSide } from "@/types";
import { openingsFor } from "./room";

/** Uniform resize limits ("within reasonable limits"). */
export const SCALE_LIMITS = { min: 0.8, max: 1.25, step: 0.05 } as const;
/** Positions snap to a 5 cm grid; hold Shift while dragging for free placement. */
export const GRID = 0.05;
/** Pieces closer than this to a wall snap flush against it. */
export const WALL_MAGNET = 0.12;
/** Rotation snaps to 15° steps; hold Shift for free rotation. */
export const ROTATION_STEP = Math.PI / 12;
/** Default centre height for newly hung wall pieces. */
export const WALL_HANG_HEIGHT = 1.55;

const snap = (v: number, step: number) => Math.round(v / step) * step;

export function isWallMounted(product: FurnitureItem | undefined) {
  return product?.mount === "wall";
}

/** Footprint of a piece in metres (width along its local X, depth along local Z). */
export function footprint(product: FurnitureItem, scale = 1) {
  return {
    w: (product.dimensions.w / 100) * scale,
    d: (product.dimensions.d / 100) * scale,
    h: (product.dimensions.h / 100) * scale,
  };
}

/** Axis-aligned half extents of a rotated footprint. */
export function halfExtents(w: number, d: number, rotationY: number) {
  const c = Math.abs(Math.cos(rotationY));
  const s = Math.abs(Math.sin(rotationY));
  return { hx: (c * w + s * d) / 2, hz: (s * w + c * d) / 2 };
}

/* ───────────── Floor placement ───────────── */

/**
 * Keep a floor piece inside the room: snap to the grid, clamp so its
 * footprint stays within the walls, and pull it flush to a wall when close.
 */
export function constrainFloor(
  x: number,
  z: number,
  extents: { hx: number; hz: number },
  room: RoomConfig,
  options: { snap?: boolean } = {},
) {
  const { hx, hz } = extents;
  const maxX = Math.max(0, room.width / 2 - hx);
  const maxZ = Math.max(0, room.depth / 2 - hz);
  let nx = options.snap === false ? x : snap(x, GRID);
  let nz = options.snap === false ? z : snap(z, GRID);
  nx = Math.min(maxX, Math.max(-maxX, nx));
  nz = Math.min(maxZ, Math.max(-maxZ, nz));
  if (options.snap !== false) {
    if (maxX - Math.abs(nx) < WALL_MAGNET) nx = Math.sign(nx || 1) * maxX;
    if (maxZ - Math.abs(nz) < WALL_MAGNET) nz = Math.sign(nz || 1) * maxZ;
  }
  return { x: nx, z: nz };
}

/** Raw world position of a floor item from its wall/centre anchors. */
export function anchoredPosition(item: LayoutItem, room: RoomConfig) {
  const halfW = room.width / 2;
  const halfD = room.depth / 2;
  const x = item.x.from === "left" ? -halfW + item.x.value : item.x.from === "right" ? halfW - item.x.value : item.x.value;
  const z = item.z.from === "back" ? -halfD + item.z.value : item.z.from === "front" ? halfD - item.z.value : item.z.value;
  return { x, z };
}

/* ───────────── Wall placement ───────────── */

export function wallLength(wall: WallSide, room: RoomConfig) {
  return wall === "back" || wall === "front" ? room.width : room.depth;
}

/** Rotation that turns a piece's front (+Z) to face into the room from `wall`. */
export function wallRotation(wall: WallSide) {
  return { back: 0, front: Math.PI, left: Math.PI / 2, right: -Math.PI / 2 }[wall];
}

/** World point on the inner face of `wall`, `along` metres from its midpoint (wall-local +X). */
export function wallPoint(wall: WallSide, along: number, y: number, room: RoomConfig): [number, number, number] {
  const halfW = room.width / 2;
  const halfD = room.depth / 2;
  switch (wall) {
    case "back":
      return [along, y, -halfD];
    case "front":
      return [-along, y, halfD];
    case "left":
      return [-halfW, y, -along];
    case "right":
      return [halfW, y, along];
  }
}

/** Inverse of wallPoint: the `along` coordinate of a world point on `wall`. */
export function alongWall(wall: WallSide, x: number, z: number) {
  return { back: x, front: -x, left: -z, right: z }[wall];
}

export function constrainWall(along: number, y: number, size: { w: number; h: number }, wall: WallSide, room: RoomConfig, doSnap = true) {
  const maxAlong = Math.max(0, wallLength(wall, room) / 2 - size.w / 2 - 0.05);
  const minY = size.h / 2 + 0.25;
  const maxY = Math.max(minY, room.height - size.h / 2 - 0.08);
  const a = doSnap ? snap(along, GRID) : along;
  const h = doSnap ? snap(y, GRID) : y;
  return {
    along: Math.min(maxAlong, Math.max(-maxAlong, a)),
    y: Math.min(maxY, Math.max(minY, h)),
  };
}

/* ───────────── Resolved placement ───────────── */

export interface Placement {
  position: [number, number, number];
  rotationY: number;
}

/** Where a layout item actually sits in this room (always inside the walls). */
export function placementOf(item: LayoutItem, product: FurnitureItem, room: RoomConfig): Placement {
  const size = footprint(product, item.scale ?? 1);
  if (item.wall) {
    const { along, y } = constrainWall(item.along ?? 0, item.y ?? WALL_HANG_HEIGHT, size, item.wall, room, false);
    return { position: wallPoint(item.wall, along, y, room), rotationY: wallRotation(item.wall) };
  }
  const rotationY = item.rotationY ?? 0;
  const { x, z } = anchoredPosition(item, room);
  const c = constrainFloor(x, z, halfExtents(size.w, size.d, rotationY), room, { snap: false });
  return { position: [c.x, item.y ?? 0, c.z], rotationY };
}

/**
 * The position along `wall` where a piece of `width` overlaps windows, doors
 * and other wall pieces the least (ties go to the spot nearest the middle).
 */
export function bestAlongOnWall(
  wall: WallSide,
  width: number,
  room: RoomConfig,
  layout: LayoutItem[],
  catalog: (id: string) => FurnitureItem | undefined,
  excludeUid?: string,
) {
  const taken: [number, number][] = [
    ...layout
      .filter((item) => item.wall === wall && item.uid !== excludeUid)
      .map((item) => {
        const other = catalog(item.furnitureId);
        const half = other ? footprint(other, item.scale ?? 1).w / 2 : 0.5;
        return [(item.along ?? 0) - half, (item.along ?? 0) + half] as [number, number];
      }),
    ...openingsFor(room)[wall].map((o) => [o.offset - o.width / 2, o.offset + o.width / 2] as [number, number]),
  ];
  const limit = Math.max(0, wallLength(wall, room) / 2 - width / 2 - 0.05);
  let best = { along: 0, overlap: Infinity };
  for (let along = -limit; along <= limit + 1e-6; along += GRID) {
    const a0 = along - width / 2 - 0.1;
    const a1 = along + width / 2 + 0.1;
    const overlap = taken.reduce((sum, [t0, t1]) => sum + Math.max(0, Math.min(a1, t1) - Math.max(a0, t0)), 0);
    if (overlap < best.overlap - 1e-6 || (Math.abs(overlap - best.overlap) < 1e-6 && Math.abs(along) < Math.abs(best.along))) {
      best = { along: snap(along, GRID), overlap };
    }
  }
  return { along: best.along, overlap: best.overlap === Infinity ? 0 : best.overlap };
}

/* ───────────── Auto-placement for new pieces ───────────── */

interface Box {
  minX: number;
  maxX: number;
  minZ: number;
  maxZ: number;
}

function boxOf(x: number, z: number, hx: number, hz: number): Box {
  return { minX: x - hx, maxX: x + hx, minZ: z - hz, maxZ: z + hz };
}

const overlaps = (a: Box, b: Box, gap = 0.05) =>
  a.minX < b.maxX + gap && a.maxX > b.minX - gap && a.minZ < b.maxZ + gap && a.maxZ > b.minZ - gap;

/**
 * A sensible spot for a newly added piece: the free position closest to the
 * room centre (rugs are ignored — things go on top of them), or for wall
 * pieces the first free stretch of wall away from windows and doors.
 */
export function findFreeSpot(
  product: FurnitureItem,
  room: RoomConfig,
  layout: LayoutItem[],
  catalog: (id: string) => FurnitureItem | undefined,
): Pick<LayoutItem, "x" | "z" | "wall" | "along" | "y" | "rotationY"> {
  const size = footprint(product);

  if (isWallMounted(product)) {
    let best: { wall: WallSide; along: number; overlap: number } | null = null;
    for (const wall of ["back", "right", "left", "front"] as WallSide[]) {
      const spot = bestAlongOnWall(wall, size.w, room, layout, catalog);
      if (!best || spot.overlap < best.overlap - 1e-6) best = { wall, ...spot };
      if (spot.overlap === 0) break;
    }
    const chosen = best ?? { wall: "back" as WallSide, along: 0 };
    return { wall: chosen.wall, along: chosen.along, y: WALL_HANG_HEIGHT, x: { from: "center", value: 0 }, z: { from: "center", value: 0 } };
  }

  const isRug = product.category === "decor" && product.dimensions.h <= 2;
  const obstacles = isRug
    ? []
    : layout.flatMap((item) => {
        const other = catalog(item.furnitureId);
        if (!other || item.wall || (other.category === "decor" && other.dimensions.h <= 2)) return [];
        const s = footprint(other, item.scale ?? 1);
        const { position, rotationY } = placementOf(item, other, room);
        const e = halfExtents(s.w, s.d, rotationY);
        return [boxOf(position[0], position[2], e.hx, e.hz)];
      });

  const e = halfExtents(size.w, size.d, 0);
  const maxRing = Math.ceil(Math.max(room.width, room.depth) / 0.25);
  for (let ring = 0; ring <= maxRing; ring++) {
    for (let i = -ring; i <= ring; i++) {
      for (let j = -ring; j <= ring; j++) {
        if (Math.max(Math.abs(i), Math.abs(j)) !== ring) continue;
        const c = constrainFloor(i * 0.25, j * 0.25, e, room);
        const box = boxOf(c.x, c.z, e.hx, e.hz);
        if (obstacles.every((o) => !overlaps(box, o))) {
          return { x: { from: "center", value: c.x }, z: { from: "center", value: c.z }, rotationY: 0 };
        }
      }
    }
  }
  return { x: { from: "center", value: 0 }, z: { from: "center", value: 0 }, rotationY: 0 };
}
