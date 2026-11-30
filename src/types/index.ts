/* Shared domain types for DreamRoom 3D. */

export type RoomType = "living" | "bedroom" | "kitchen" | "office";

export interface RoomCategory {
  id: RoomType;
  name: string;
  tagline: string;
  description: string;
  image: string;
  /** Typical full-room budget, USD. */
  typicalBudget: [number, number];
}

export type FurnitureCategory =
  | "sofas"
  | "chairs"
  | "tables"
  | "storage"
  | "beds"
  | "lighting"
  | "kitchen"
  | "decor";

export interface Swatch {
  name: string;
  hex: string;
}

export interface FurnitureItem {
  id: string;
  name: string;
  collection: string;
  category: FurnitureCategory;
  /** Retail price, USD. */
  price: number;
  /** Centimetres. */
  dimensions: { w: number; d: number; h: number };
  materials: string[];
  colors: Swatch[];
  description: string;
  roomTypes: RoomType[];
  /** Key into the 3D model registry (procedural component or GLB). */
  modelId: string;
  /** Product photo; items without one show their 3D preview instead. */
  image?: string;
  featured?: boolean;
  /** Floor-standing (default) or hung on a wall. */
  mount?: "floor" | "wall";
}

export interface Project {
  id: string;
  title: string;
  location: string;
  roomType: RoomType;
  style: string;
  year: number;
  areaSqm: number;
  image: string;
  summary: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  name: string;
  project: string;
  location: string;
}

export interface NavLink {
  label: string;
  href: string;
}

/** Fabric + light options exposed by the homepage hero scene. */
export type HeroLightMode = "day" | "evening";

/* ───────────── 3D Studio ───────────── */

/** Interior room size in metres. Origin is the centre of the floor. */
export interface RoomConfig {
  type: RoomType;
  width: number;
  depth: number;
  height: number;
}

export type WallSide = "back" | "front" | "left" | "right";

/**
 * A furniture placement in the studio layout. Positions are expressed
 * relative to a wall or the room centre, so pieces stay against their wall
 * when the room is resized.
 */
export interface LayoutItem {
  uid: string;
  furnitureId: string;
  /** Floor items: horizontal position, from a wall or the room centre. */
  x: { from: "left" | "center" | "right"; value: number };
  z: { from: "back" | "center" | "front"; value: number };
  /** Wall items: which wall, the offset along it from its midpoint, and the centre height. */
  wall?: WallSide;
  along?: number;
  /** Height above the floor (wall items: centre of the piece). */
  y?: number;
  rotationY?: number;
  /** Chosen finish; defaults to the product's first colour. */
  color?: string;
  /** Uniform size factor, 0.8–1.25. */
  scale?: number;
}

export type CameraPresetId = "3d" | "front" | "side" | "top" | "eye";

export type FloorMaterialId =
  | "oak-natural"
  | "oak-smoked"
  | "oak-chevron"
  | "marble-carrara"
  | "marble-nero"
  | "porcelain"
  | "terracotta"
  | "terrazzo"
  | "concrete";

export type WallMaterialId = "paint" | "limewash" | "microcement" | "panelling" | "brick";

/** Finish of one wall: material, its surface texture variant, and colour. */
export interface WallFinish {
  materialId: WallMaterialId;
  textureId: string;
  color: string;
}

export type LightingPreset = "daylight" | "warm" | "cool" | "night";

export interface LightingSettings {
  preset: LightingPreset;
  /** Overall exposure multiplier, 0.6–1.4. */
  brightness: number;
}

/**
 * Everything that defines a design — what undo/redo restores, what autosave
 * stores and what a design file contains.
 * View state (camera, selection, panels) is deliberately not part of it.
 */
export interface StudioDesign {
  version: 1;
  projectName: string;
  room: RoomConfig;
  layout: LayoutItem[];
  walls: Record<WallSide, WallFinish>;
  floor: FloorMaterialId;
  lighting: LightingSettings;
  budgetTarget: number | null;
}

/** How walls facing the camera are drawn. */
export type WallMode = "auto" | "full" | "low";
