import type { FloorMaterialId, LightingPreset, Swatch, WallFinish, WallMaterialId } from "@/types";

/**
 * Finishes catalogue. Prices are installed prices per m² (supply + labour),
 * typical of a premium European fit-out, in USD. `tile` is the real-world size
 * one texture repeat covers, in metres.
 */

export interface FloorMaterial {
  id: FloorMaterialId;
  name: string;
  family: "Wood" | "Stone" | "Tile" | "Poured";
  description: string;
  pricePerSqm: number;
  tile: number;
  roughness: number;
  clearcoat: number;
}

export const FLOOR_MATERIALS: FloorMaterial[] = [
  { id: "oak-natural", name: "Natural oak planks", family: "Wood", description: "20 cm engineered oak, matte oil.", pricePerSqm: 95, tile: 2, roughness: 0.5, clearcoat: 0 },
  { id: "oak-smoked", name: "Smoked oak planks", family: "Wood", description: "Fumed oak with a deep, even tone.", pricePerSqm: 110, tile: 2, roughness: 0.48, clearcoat: 0 },
  { id: "oak-chevron", name: "Oak chevron", family: "Wood", description: "45° chevron in light oak — classic Parisian.", pricePerSqm: 150, tile: 1.2, roughness: 0.46, clearcoat: 0.05 },
  { id: "marble-carrara", name: "Carrara marble", family: "Stone", description: "Honed white marble with soft grey veining.", pricePerSqm: 230, tile: 1.2, roughness: 0.22, clearcoat: 0.35 },
  { id: "marble-nero", name: "Nero Marquina", family: "Stone", description: "Black marble with bold white veins.", pricePerSqm: 260, tile: 1.2, roughness: 0.2, clearcoat: 0.4 },
  { id: "porcelain", name: "Porcelain stone tile", family: "Tile", description: "60 × 60 cm warm-grey porcelain, narrow joints.", pricePerSqm: 78, tile: 1.2, roughness: 0.55, clearcoat: 0 },
  { id: "terracotta", name: "Terracotta tile", family: "Tile", description: "Handmade 20 cm clay squares, sealed.", pricePerSqm: 88, tile: 1.2, roughness: 0.75, clearcoat: 0 },
  { id: "terrazzo", name: "Terrazzo", family: "Poured", description: "Poured terrazzo with earthy stone chips.", pricePerSqm: 165, tile: 1, roughness: 0.3, clearcoat: 0.25 },
  { id: "concrete", name: "Polished concrete", family: "Poured", description: "Ground and sealed for a soft sheen.", pricePerSqm: 95, tile: 2.2, roughness: 0.35, clearcoat: 0.2 },
];

export interface WallTextureOption {
  id: string;
  label: string;
}

export interface WallMaterial {
  id: WallMaterialId;
  name: string;
  description: string;
  pricePerSqm: number;
  textures: WallTextureOption[];
  /** Base roughness; texture variants may adjust it. */
  roughness: number;
}

export const WALL_MATERIALS: WallMaterial[] = [
  {
    id: "paint",
    name: "Paint",
    description: "Washable mineral paint.",
    pricePerSqm: 28,
    roughness: 0.92,
    textures: [
      { id: "flat", label: "Flat matte" },
      { id: "eggshell", label: "Eggshell" },
    ],
  },
  {
    id: "limewash",
    name: "Limewash",
    description: "Hand-brushed lime with a soft, cloudy depth.",
    pricePerSqm: 62,
    roughness: 0.96,
    textures: [
      { id: "soft", label: "Soft cloud" },
      { id: "bold", label: "Bold cloud" },
    ],
  },
  {
    id: "microcement",
    name: "Microcement",
    description: "Seamless trowelled cement, sealed.",
    pricePerSqm: 120,
    roughness: 0.7,
    textures: [
      { id: "fine", label: "Fine" },
      { id: "trowelled", label: "Trowelled" },
    ],
  },
  {
    id: "panelling",
    name: "Timber panelling",
    description: "Solid slats on an acoustic backing.",
    pricePerSqm: 185,
    roughness: 0.6,
    textures: [
      { id: "slats", label: "Slim slats" },
      { id: "boards", label: "Wide boards" },
    ],
  },
  {
    id: "brick",
    name: "Brick slips",
    description: "Reclaimed brick slips, limewashed.",
    pricePerSqm: 140,
    roughness: 0.9,
    textures: [
      { id: "running", label: "Running bond" },
      { id: "stack", label: "Stack bond" },
    ],
  },
];

/** Curated palette — works for paint, lime, cement, painted panelling and brick. */
export const WALL_COLORS: Swatch[] = [
  { name: "Swiss coffee", hex: "#efe8dd" },
  { name: "Bone", hex: "#e6dccb" },
  { name: "Oat", hex: "#d8c7ad" },
  { name: "Sage", hex: "#b5bba3" },
  { name: "Clay", hex: "#c9a184" },
  { name: "Terracotta", hex: "#b77558" },
  { name: "Dusk blue", hex: "#9fadb5" },
  { name: "Olive", hex: "#8d8a68" },
  { name: "Natural oak", hex: "#d6b48c" },
  { name: "Smoked oak", hex: "#8d6b51" },
  { name: "Charcoal", hex: "#55514c" },
];

export const DEFAULT_WALL_FINISH: WallFinish = { materialId: "limewash", textureId: "soft", color: "#efe8dd" };
export const DEFAULT_FLOOR: FloorMaterialId = "oak-natural";

export interface LightingOption {
  id: LightingPreset;
  name: string;
  description: string;
}

export const LIGHTING_PRESETS: LightingOption[] = [
  { id: "daylight", name: "Daylight", description: "Clear midday sun through the garden window." },
  { id: "warm", name: "Warm", description: "Golden-hour sun with the lamps just on." },
  { id: "cool", name: "Cool", description: "Soft, even north light on an overcast day." },
  { id: "night", name: "Night", description: "Downlights, lamps and a dark sky outside." },
];

export const getFloorMaterial = (id: FloorMaterialId) => FLOOR_MATERIALS.find((m) => m.id === id) ?? FLOOR_MATERIALS[0];
export const getWallMaterial = (id: WallMaterialId) => WALL_MATERIALS.find((m) => m.id === id) ?? WALL_MATERIALS[0];
export const colorName = (hex: string) => WALL_COLORS.find((c) => c.hex.toLowerCase() === hex.toLowerCase())?.name ?? hex;
