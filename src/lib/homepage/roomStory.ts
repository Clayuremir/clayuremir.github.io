import { getFurniture } from "@/lib/data/furniture";

/**
 * The homepage "How it works" story, as one scroll from 0 to 1: the bare room
 * is fitted out, furnished piece by piece (each priced as it lands), then lit
 * for the evening. The 3D scene and the text beside it both read this
 * timeline, so they always agree.
 */
export const STORY = {
  /** Moving boxes are cleared away. */
  boxes: [0.02, 0.1],
  /** The bare shell becomes the finished room: floor laid, walls painted. */
  room: [0.04, 0.24],
  /** How long one piece takes to land, in progress units. */
  drop: 0.06,
  /** Evening lighting from here on. */
  lights: 0.8,
} as const;

/** Where each step of the copy begins. */
export const STEP_STARTS = [0, 0.25, 0.64, 0.8] as const;

export type PieceMotion = "drop" | "unroll" | "grow" | "hang";

/** The pieces of the hero living room, in the order they arrive (`key` matches HERO_LAYOUT). */
export const PIECES = [
  { key: "rug", furnitureId: "dune-wool-rug", at: 0.26, motion: "unroll" },
  { key: "sofa", furnitureId: "sorrento-sofa", at: 0.3, motion: "drop" },
  { key: "coffeeTable", furnitureId: "travertine-drum-table", at: 0.35, motion: "drop" },
  { key: "chair", furnitureId: "nimbus-lounge-chair", at: 0.4, motion: "drop" },
  { key: "sideTable", furnitureId: "oak-pedestal-side-table", at: 0.45, motion: "drop" },
  { key: "floorLamp", furnitureId: "column-floor-lamp", at: 0.49, motion: "drop" },
  { key: "olive", furnitureId: "olive-tree", at: 0.53, motion: "grow" },
  { key: "art", furnitureId: "mira-art-pair", at: 0.58, motion: "hang" },
] as const satisfies readonly { key: string; furnitureId: string; at: number; motion: PieceMotion }[];

export const PIECE_DETAILS = PIECES.map((piece) => {
  const item = getFurniture(piece.furnitureId);
  return { name: item?.name ?? piece.furnitureId, price: item?.price ?? 0 };
});

export const ROOM_TOTAL = PIECE_DETAILS.reduce((sum, piece) => sum + piece.price, 0);

export const clamp01 = (value: number) => Math.min(1, Math.max(0, value));

/** How far along (0–1) a stretch of the timeline is at `progress`. */
export const phase = (progress: number, [start, end]: readonly [number, number]) => clamp01((progress - start) / (end - start));

/** Pieces that have landed at `progress`. */
export const landedCount = (progress: number) => PIECES.filter((piece) => progress >= piece.at + STORY.drop).length;

/** The step (0–3) the copy shows at `progress`. */
export const stepAt = (progress: number) => STEP_STARTS.reduce<number>((step, start, index) => (progress >= start ? index : step), 0);

/** Scroll progress shared between the page and the 3D scene, without React renders. */
export interface StoryProgress {
  value: number;
  listeners: Set<() => void>;
}

export function createStoryProgress(): StoryProgress {
  return { value: 0, listeners: new Set() };
}
