import type { LayoutItem, RoomConfig, WallSide } from "@/types";

/** Studio room size limits (metres). The default living layout fits the minimum. */
export const ROOM_LIMITS = {
  width: { min: 4.4, max: 9, step: 0.1 },
  depth: { min: 4.2, max: 8, step: 0.1 },
  height: { min: 2.5, max: 3.6, step: 0.05 },
} as const;

export const WALL_THICKNESS = 0.2;

export const DEFAULT_ROOM: RoomConfig = { type: "living", width: 6, depth: 5, height: 2.8 };

export function clampRoom(room: RoomConfig): RoomConfig {
  const clamp = (v: number, { min, max }: { min: number; max: number }) => Math.min(max, Math.max(min, v));
  return {
    ...room,
    width: clamp(room.width, ROOM_LIMITS.width),
    depth: clamp(room.depth, ROOM_LIMITS.depth),
    height: clamp(room.height, ROOM_LIMITS.height),
  };
}

/* ───────────── Openings ───────────── */

export interface Opening {
  id: string;
  kind: "window" | "door";
  /** Centre along the wall, measured from the wall's midpoint in its local +x direction. */
  offset: number;
  width: number;
  /** Bottom of the opening above the floor (0 for doors). */
  sill: number;
  /** Top of the opening above the floor. */
  top: number;
}

/**
 * Window and door positions for a room. They're derived from the room size
 * so they stay sensible when the room is resized.
 *
 * Wall-local +x directions: back → +x, front → −x, left → −z, right → +z.
 */
export function openingsFor(room: RoomConfig): Record<WallSide, Opening[]> {
  const windowWidth = Math.min(2.8, room.depth - 1.6);
  const windowTop = Math.min(2.45, room.height - 0.3);
  return {
    back: [],
    front: [],
    // A tall garden window, nudged towards the back of the room.
    left: [{ id: "garden-window", kind: "window", offset: 0.2, width: windowWidth, sill: 0.32, top: windowTop }],
    // A door near the front corner.
    right: [{ id: "hall-door", kind: "door", offset: room.depth / 2 - 0.9, width: 0.9, sill: 0, top: 2.1 }],
  };
}

/* ───────────── Furniture layout ───────────── */

/** Default living-room layout: sofa wall at the back, media wall at the front. */
export const DEFAULT_LIVING_LAYOUT: LayoutItem[] = [
  { uid: "rug", furnitureId: "dune-wool-rug", x: { from: "center", value: 0.2 }, z: { from: "back", value: 1.95 } },
  { uid: "sofa", furnitureId: "sorrento-sofa", x: { from: "center", value: 0.2 }, z: { from: "back", value: 0.5 } },
  {
    uid: "art",
    furnitureId: "mira-art-pair",
    x: { from: "center", value: 0 },
    z: { from: "center", value: 0 },
    wall: "back",
    along: 0.2,
    y: 1.62,
  },
  { uid: "coffee-table", furnitureId: "travertine-drum-table", x: { from: "center", value: 0.2 }, z: { from: "back", value: 1.8 } },
  { uid: "side-table", furnitureId: "oak-pedestal-side-table", x: { from: "center", value: 1.7 }, z: { from: "back", value: 0.32 } },
  { uid: "floor-lamp", furnitureId: "column-floor-lamp", x: { from: "center", value: -1.27 }, z: { from: "back", value: 0.32 } },
  {
    uid: "lounge-chair",
    furnitureId: "nimbus-lounge-chair",
    x: { from: "right", value: 1.0 },
    z: { from: "back", value: 2.25 },
    rotationY: -1.86,
  },
  { uid: "olive-tree", furnitureId: "olive-tree", x: { from: "left", value: 0.45 }, z: { from: "back", value: 0.45 } },
  {
    uid: "media-console",
    furnitureId: "linea-media-console",
    x: { from: "center", value: 0.2 },
    z: { from: "front", value: 0.26 },
    rotationY: Math.PI,
  },
];

export function roomArea(room: RoomConfig) {
  return room.width * room.depth;
}
