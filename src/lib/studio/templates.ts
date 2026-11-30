import type { LayoutItem, LightingPreset, RoomType, StudioDesign, WallFinish, WallSide } from "@/types";
import { DEFAULT_FLOOR, DEFAULT_WALL_FINISH } from "@/lib/data/materials";
import { DEFAULT_LIVING_LAYOUT, DEFAULT_ROOM } from "./room";

/**
 * Starter rooms for the studio: two furnished layouts per room type, built
 * only from catalogue pieces, so every template is fully editable and priced.
 * Opened from /rooms, the homepage room cards (`/studio?room=…`) and the
 * studio's "Start a new design".
 */

export interface DesignTemplate {
  id: string;
  room: RoomType;
  name: string;
  summary: string;
  design: StudioDesign;
}

type Anchor<F extends string> = [F, number];

/** A floor piece anchored to walls (or the centre) — see LayoutItem. */
const piece = (
  uid: string,
  furnitureId: string,
  [xFrom, x]: Anchor<"left" | "center" | "right">,
  [zFrom, z]: Anchor<"back" | "center" | "front">,
  extra: Partial<LayoutItem> = {},
): LayoutItem => ({ uid, furnitureId, x: { from: xFrom, value: x }, z: { from: zFrom, value: z }, ...extra });

/** A wall-hung piece, `along` metres from the wall's midpoint. */
const hung = (uid: string, furnitureId: string, wall: WallSide, along: number, y: number): LayoutItem => ({
  uid,
  furnitureId,
  x: { from: "center", value: 0 },
  z: { from: "center", value: 0 },
  wall,
  along,
  y,
});

const finish = (materialId: WallFinish["materialId"], textureId: string, color: string): WallFinish => ({ materialId, textureId, color });

/** The same finish on every wall, optionally with one accent wall. */
const walls = (base: WallFinish, accent?: { side: WallSide; finish: WallFinish }): Record<WallSide, WallFinish> => ({
  back: accent?.side === "back" ? accent.finish : base,
  front: accent?.side === "front" ? accent.finish : base,
  left: accent?.side === "left" ? accent.finish : base,
  right: accent?.side === "right" ? accent.finish : base,
});

const lighting = (preset: LightingPreset, brightness = 1) => ({ preset, brightness });

const HALF_PI = Math.PI / 2;

export const TEMPLATES: DesignTemplate[] = [
  /* ───────────── Living ───────────── */
  {
    id: "living-lounge",
    room: "living",
    name: "Conversation lounge",
    summary: "Linen sofa, bouclé lounge chair and a travertine table around a wool rug, with a media wall opposite.",
    design: {
      version: 1,
      projectName: "Conversation lounge",
      room: DEFAULT_ROOM,
      layout: DEFAULT_LIVING_LAYOUT,
      walls: walls(DEFAULT_WALL_FINISH),
      floor: DEFAULT_FLOOR,
      lighting: lighting("daylight"),
      budgetTarget: null,
    },
  },
  {
    id: "living-library",
    room: "living",
    name: "Library lounge",
    summary: "A cognac leather sofa between two oak bookcases, a wingback by the window and smoked oak underfoot.",
    design: {
      version: 1,
      projectName: "Library lounge",
      room: { type: "living", width: 6.4, depth: 5.2, height: 2.9 },
      layout: [
        piece("rug", "dune-wool-rug", ["center", 0], ["back", 2.0]),
        piece("sofa", "hugo-leather-sofa", ["center", 0], ["back", 0.48], { color: "#a4693f" }),
        piece("books-l", "lattice-bookcase", ["center", -1.75], ["back", 0.19], { color: "#6e5442" }),
        piece("books-r", "lattice-bookcase", ["center", 1.75], ["back", 0.19], { color: "#6e5442" }),
        piece("table", "travertine-drum-table", ["center", 0], ["back", 1.85]),
        piece("wing", "ola-armchair", ["left", 1.15], ["back", 2.7], { rotationY: 1.2, color: "#9fa88a" }),
        piece("lamp", "column-floor-lamp", ["left", 0.6], ["back", 1.95]),
        piece("side", "oak-pedestal-side-table", ["left", 0.75], ["back", 3.5]),
        piece("console", "linea-media-console", ["center", 0], ["front", 0.26], { rotationY: Math.PI }),
        piece("tree", "olive-tree", ["right", 0.5], ["front", 1.6]),
        piece("vessels", "terra-vessel-trio", ["right", 0.45], ["back", 0.6]),
      ],
      walls: walls(finish("paint", "flat", "#d8c7ad"), { side: "back", finish: finish("panelling", "slats", "#8d6b51") }),
      floor: "oak-smoked",
      lighting: lighting("warm"),
      budgetTarget: null,
    },
  },

  /* ───────────── Bedroom ───────────── */
  {
    id: "bedroom-retreat",
    room: "bedroom",
    name: "Calm retreat",
    summary: "A linen platform bed between oak bedside tables, a three-door wardrobe and a reading chair by the window.",
    design: {
      version: 1,
      projectName: "Calm retreat",
      room: { type: "bedroom", width: 5.2, depth: 4.8, height: 2.7 },
      layout: [
        piece("rug", "dune-wool-rug", ["center", 0], ["back", 1.75]),
        piece("bed", "haven-platform-bed", ["center", 0], ["back", 1.1], { color: "#d8ccb9" }),
        piece("night-l", "oak-pedestal-side-table", ["center", -1.18], ["back", 0.32]),
        piece("night-r", "oak-pedestal-side-table", ["center", 1.18], ["back", 0.32]),
        hung("art", "mira-art-pair", "back", 0, 1.68),
        piece("wardrobe", "arca-wardrobe", ["right", 0.31], ["back", 1.05], { rotationY: -HALF_PI, color: "#d9ccb8" }),
        piece("chair", "nimbus-lounge-chair", ["left", 1.05], ["front", 1.15], { rotationY: 2.2 }),
        piece("lamp", "column-floor-lamp", ["left", 0.3], ["front", 0.3]),
        piece("vessels", "terra-vessel-trio", ["left", 0.35], ["back", 0.4]),
      ],
      walls: walls(finish("limewash", "soft", "#e6dccb"), { side: "back", finish: finish("limewash", "bold", "#c9a184") }),
      floor: "oak-natural",
      lighting: lighting("warm", 0.95),
      budgetTarget: null,
    },
  },
  {
    id: "bedroom-studio",
    room: "bedroom",
    name: "Bedroom with a desk",
    summary: "Bed and writing desk share the back wall; sage walls, terracotta tile and a wardrobe by the door.",
    design: {
      version: 1,
      projectName: "Bedroom with a desk",
      room: { type: "bedroom", width: 5.6, depth: 4.8, height: 2.7 },
      layout: [
        piece("bed", "haven-platform-bed", ["center", -0.85], ["back", 1.1], { color: "#9fa88a" }),
        piece("night-l", "oak-pedestal-side-table", ["center", -2.0], ["back", 0.32]),
        piece("night-r", "oak-pedestal-side-table", ["center", 0.3], ["back", 0.32]),
        piece("desk", "forma-writing-desk", ["right", 0.9], ["back", 0.36]),
        piece("chair", "arc-desk-chair", ["right", 0.9], ["back", 1.02], { rotationY: Math.PI, color: "#cbbba3" }),
        piece("lamp", "atelier-task-lamp", ["center", 0.87], ["back", 0.36], { rotationY: -0.4 }),
        hung("art", "mira-art-pair", "back", -0.85, 1.68),
        piece("wardrobe", "arca-wardrobe", ["right", 0.31], ["back", 2.35], { rotationY: -HALF_PI, color: "#8e9a84" }),
        piece("rug", "dune-wool-rug", ["center", -0.85], ["back", 1.95]),
        piece("tree", "olive-tree", ["left", 0.5], ["front", 0.55]),
      ],
      walls: walls(finish("paint", "eggshell", "#b5bba3")),
      floor: "terracotta",
      lighting: lighting("daylight"),
      budgetTarget: null,
    },
  },

  /* ───────────── Kitchen ───────────── */
  {
    id: "kitchen-island",
    room: "kitchen",
    name: "Island kitchen",
    summary: "A three-metre sage run with marble worktop, a waterfall island and three counter stools.",
    design: {
      version: 1,
      projectName: "Island kitchen",
      room: { type: "kitchen", width: 6, depth: 5, height: 2.8 },
      layout: [
        piece("run", "fenna-kitchen-run", ["center", 0], ["back", 0.33], { color: "#8e9a84" }),
        piece("island", "isola-kitchen-island", ["center", 0], ["back", 2.35], { color: "#c8a27a" }),
        piece("stool-1", "halo-counter-stool", ["center", -0.62], ["back", 3.1]),
        piece("stool-2", "halo-counter-stool", ["center", 0], ["back", 3.1]),
        piece("stool-3", "halo-counter-stool", ["center", 0.62], ["back", 3.1]),
        piece("tree", "olive-tree", ["left", 0.5], ["back", 0.5]),
        hung("art", "mira-art-pair", "right", -0.7, 1.6),
        piece("vessels", "terra-vessel-trio", ["right", 0.4], ["back", 0.35]),
      ],
      walls: walls(finish("microcement", "fine", "#efe8dd")),
      floor: "terrazzo",
      lighting: lighting("daylight", 1.05),
      budgetTarget: null,
    },
  },
  {
    id: "kitchen-dining",
    room: "kitchen",
    name: "Kitchen & dining",
    summary: "An ink-blue run along one wall and a round oak table for four by the garden window.",
    design: {
      version: 1,
      projectName: "Kitchen & dining",
      room: { type: "kitchen", width: 6.6, depth: 5.2, height: 2.8 },
      layout: [
        piece("run", "fenna-kitchen-run", ["right", 1.6], ["back", 0.33], { color: "#2f3b48" }),
        piece("rug", "dune-wool-rug", ["left", 1.75], ["back", 2.4]),
        piece("table", "halo-dining-table", ["left", 1.75], ["back", 2.4], { color: "#c8a27a" }),
        piece("chair-n", "halo-dining-chair", ["left", 1.75], ["back", 1.62]),
        piece("chair-s", "halo-dining-chair", ["left", 1.75], ["back", 3.18], { rotationY: Math.PI }),
        piece("chair-w", "halo-dining-chair", ["left", 0.97], ["back", 2.4], { rotationY: HALF_PI }),
        piece("chair-e", "halo-dining-chair", ["left", 2.53], ["back", 2.4], { rotationY: -HALF_PI }),
        piece("lamp", "column-floor-lamp", ["left", 0.4], ["front", 0.45]),
        piece("tree", "olive-tree", ["left", 0.5], ["back", 0.5]),
        hung("art", "mira-art-pair", "right", -0.4, 1.6),
      ],
      walls: walls(finish("limewash", "soft", "#efe8dd"), { side: "back", finish: finish("brick", "running", "#e6dccb") }),
      floor: "oak-natural",
      lighting: lighting("warm"),
      budgetTarget: null,
    },
  },

  /* ───────────── Home office ───────────── */
  {
    id: "office-study",
    room: "office",
    name: "Garden study",
    summary: "A deep-green study: oak desk under the art, a bookcase, and a bouclé reading chair by the window.",
    design: {
      version: 1,
      projectName: "Garden study",
      room: { type: "office", width: 4.6, depth: 4.4, height: 2.7 },
      layout: [
        piece("rug", "dune-wool-rug", ["center", 0.1], ["back", 1.6]),
        piece("desk", "forma-writing-desk", ["center", 0.2], ["back", 0.36], { color: "#c8a27a" }),
        piece("chair", "arc-desk-chair", ["center", 0.2], ["back", 1.05], { rotationY: Math.PI, color: "#4a5c4f" }),
        piece("lamp", "atelier-task-lamp", ["center", -0.85], ["back", 0.36], { rotationY: 0.4, color: "#2f2c29" }),
        hung("art", "mira-art-pair", "back", 0.2, 1.62),
        piece("books", "lattice-bookcase", ["right", 0.18], ["back", 1.05], { rotationY: -HALF_PI, color: "#c8a27a" }),
        piece("reading", "nimbus-lounge-chair", ["left", 0.8], ["front", 1.15], { rotationY: 2.3 }),
        piece("side", "oak-pedestal-side-table", ["left", 0.32], ["front", 0.28]),
        piece("tree", "olive-tree", ["right", 0.45], ["back", 2.3]),
      ],
      walls: walls(finish("paint", "flat", "#8d8a68")),
      floor: "oak-smoked",
      lighting: lighting("daylight"),
      budgetTarget: null,
    },
  },
  {
    id: "office-studio",
    room: "office",
    name: "Studio with lounge",
    summary: "Desk and two bookcases on the back wall, with a leather sofa opposite for reading and calls.",
    design: {
      version: 1,
      projectName: "Studio with lounge",
      room: { type: "office", width: 5.6, depth: 4.8, height: 2.8 },
      layout: [
        piece("desk", "forma-writing-desk", ["left", 1.4], ["back", 0.36], { color: "#36322e" }),
        piece("chair", "arc-desk-chair", ["left", 1.4], ["back", 1.02], { rotationY: Math.PI, color: "#4a4642" }),
        piece("books-1", "lattice-bookcase", ["right", 1.65], ["back", 0.19], { color: "#36322e" }),
        piece("books-2", "lattice-bookcase", ["right", 0.62], ["back", 0.19], { color: "#36322e" }),
        piece("rug", "dune-wool-rug", ["center", 0.3], ["front", 1.45]),
        piece("sofa", "hugo-leather-sofa", ["center", 0.3], ["front", 0.48], { rotationY: Math.PI, color: "#4a3527" }),
        piece("table", "travertine-drum-table", ["center", 0.3], ["front", 1.75]),
        piece("lamp", "column-floor-lamp", ["center", -1.05], ["front", 0.35]),
        piece("tree", "olive-tree", ["left", 0.5], ["front", 0.5]),
      ],
      walls: walls(finish("microcement", "trowelled", "#d8c7ad")),
      floor: "concrete",
      lighting: lighting("cool"),
      budgetTarget: null,
    },
  },
];

export const templatesFor = (room: RoomType) => TEMPLATES.filter((template) => template.room === room);
export const getTemplate = (id: string) => TEMPLATES.find((template) => template.id === id);

/** Rendered still of a template (see /dev/template). */
export const templateImage = (id: string) => `/images/rooms/${id}.jpg`;

/** A fresh copy of a template's design (layout uids are made unique so it never aliases the template). */
export function designFromTemplate(template: DesignTemplate): StudioDesign {
  const stamp = Date.now().toString(36);
  return {
    ...template.design,
    room: { ...template.design.room },
    layout: template.design.layout.map((item) => ({ ...item, uid: `${item.uid}-${stamp}` })),
    walls: { ...template.design.walls },
    lighting: { ...template.design.lighting },
  };
}
