import { z } from "zod";
import type { StudioDesign } from "@/types";
import { furniture } from "@/lib/data/furniture";
import { FLOOR_MATERIALS, WALL_MATERIALS } from "@/lib/data/materials";
import { clampRoom } from "@/lib/studio/room";

/**
 * Design persistence on this device: validated autosave to localStorage and
 * portable design files. Everything that comes back from storage or a file is
 * parsed with Zod — unknown furniture, materials or malformed values are
 * rejected or dropped rather than crashing the scene.
 */

export const AUTOSAVE_KEY = "dreamroom:studio:design:v1";
const FILE_APP = "dreamroom-3d";

const furnitureIds = new Set(furniture.map((item) => item.id));
const wallSide = z.enum(["back", "front", "left", "right"]);

const wallFinish = z.object({
  materialId: z.enum(WALL_MATERIALS.map((m) => m.id) as [string, ...string[]]),
  textureId: z.string().min(1).max(40),
  color: z.string().regex(/^#[0-9a-f]{6}$/i),
});

const layoutItem = z.object({
  uid: z.string().min(1).max(120),
  furnitureId: z.string(),
  x: z.object({ from: z.enum(["left", "center", "right"]), value: z.number().finite() }),
  z: z.object({ from: z.enum(["back", "center", "front"]), value: z.number().finite() }),
  wall: wallSide.optional(),
  along: z.number().finite().optional(),
  y: z.number().finite().optional(),
  rotationY: z.number().finite().optional(),
  color: z.string().regex(/^#[0-9a-f]{6}$/i).optional(),
  scale: z.number().min(0.5).max(2).optional(),
});

export const designSchema = z.object({
  version: z.literal(1),
  projectName: z.string().trim().min(1).max(80),
  room: z.object({
    type: z.enum(["living", "bedroom", "kitchen", "office"]),
    width: z.number().finite(),
    depth: z.number().finite(),
    height: z.number().finite(),
  }),
  layout: z.array(layoutItem).max(200),
  walls: z.object({ back: wallFinish, front: wallFinish, left: wallFinish, right: wallFinish }),
  floor: z.enum(FLOOR_MATERIALS.map((m) => m.id) as [string, ...string[]]),
  lighting: z.object({
    preset: z.enum(["daylight", "warm", "cool", "night"]),
    brightness: z.number().min(0.6).max(1.4),
  }),
  budgetTarget: z.number().positive().nullable(),
});

/** Validate unknown data as a design. Drops pieces that aren't in the catalogue and clamps the room. */
export function parseDesign(data: unknown): StudioDesign | null {
  const result = designSchema.safeParse(data);
  if (!result.success) return null;
  const design = result.data as StudioDesign;
  // Texture ids must belong to their material, or fall back to its first texture.
  const walls = Object.fromEntries(
    Object.entries(design.walls).map(([side, finish]) => {
      const material = WALL_MATERIALS.find((m) => m.id === finish.materialId)!;
      const textureId = material.textures.some((t) => t.id === finish.textureId) ? finish.textureId : material.textures[0].id;
      return [side, { ...finish, textureId }];
    }),
  ) as StudioDesign["walls"];
  return {
    ...design,
    room: clampRoom(design.room),
    layout: design.layout.filter((item) => furnitureIds.has(item.furnitureId)),
    walls,
  };
}

/* ───────────── autosave ───────────── */

export function loadAutosave(): StudioDesign | null {
  try {
    const raw = window.localStorage.getItem(AUTOSAVE_KEY);
    if (!raw) return null;
    return parseDesign(JSON.parse(raw));
  } catch {
    return null;
  }
}

/** Returns false when storage is unavailable (private mode, quota, blocked). */
export function writeAutosave(design: StudioDesign) {
  try {
    window.localStorage.setItem(AUTOSAVE_KEY, JSON.stringify(design));
    return true;
  } catch {
    return false;
  }
}

/* ───────────── design files ───────────── */

export function designFileName(design: StudioDesign) {
  const slug = design.projectName
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
  return `${slug || "dreamroom-design"}.dreamroom.json`;
}

export function downloadDesignFile(design: StudioDesign) {
  const payload = { app: FILE_APP, savedAt: new Date().toISOString(), design };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = designFileName(design);
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Read a design file chosen by the user. Throws a readable message if it isn't a valid design. */
export async function readDesignFile(file: File): Promise<StudioDesign> {
  if (file.size > 1_000_000) throw new Error("That file is too large to be a DreamRoom design.");
  let data: unknown;
  try {
    data = JSON.parse(await file.text());
  } catch {
    throw new Error("That file isn't a DreamRoom design (it isn't valid JSON).");
  }
  const candidate = data && typeof data === "object" && "design" in data ? (data as { design: unknown }).design : data;
  const design = parseDesign(candidate);
  if (!design) throw new Error("That file isn't a DreamRoom design, or it's from a newer version.");
  return design;
}
