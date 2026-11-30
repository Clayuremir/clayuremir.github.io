import * as THREE from "three";
import type { FloorMaterialId, WallFinish } from "@/types";
import { getFloorMaterial, getWallMaterial } from "@/lib/data/materials";
import { WALL_TILE } from "./painters";
import { floorTexture, tiled, wallTexture } from "./textures";

/** Wall geometry UVs are in units of this many metres (see room/Wall.tsx). */
export const WALL_UV_METRES = 1.6;

const WALL_BUMP: Record<WallFinish["materialId"], number> = {
  paint: 0.25,
  limewash: 0.9,
  microcement: 1.2,
  panelling: 3,
  brick: 4,
};

/**
 * Point an existing wall material at a finish (texture, bump, roughness).
 * The colour is eased separately, so switching finishes never flashes.
 * The material is mutated in place because walls register it for ghosting.
 */
export function applyWallFinish(material: THREE.MeshStandardMaterial, finish: WallFinish) {
  const spec = getWallMaterial(finish.materialId);
  const previous = material.map;
  const map = tiled(wallTexture(finish.materialId, finish.textureId), WALL_UV_METRES / WALL_TILE[finish.materialId]);
  material.map = map;
  material.bumpMap = map;
  material.bumpScale = WALL_BUMP[finish.materialId];
  material.roughness = finish.materialId === "paint" && finish.textureId === "eggshell" ? 0.6 : spec.roughness;
  material.needsUpdate = true;
  // The clone owns no image of its own; disposing it frees only its GPU binding.
  if (previous && previous !== map) previous.dispose();
}

/** A floor material for a room of `width` × `depth` metres. */
export function createFloorMaterial(id: FloorMaterialId, width: number, depth: number) {
  const spec = getFloorMaterial(id);
  const map = tiled(floorTexture(id), width / spec.tile, depth / spec.tile);
  const material = new THREE.MeshPhysicalMaterial({
    map,
    // The natural oak is tinted a touch lighter, matching the homepage room.
    color: id === "oak-natural" ? "#f2ebe3" : "#ffffff",
    roughness: spec.roughness,
    clearcoat: spec.clearcoat,
    clearcoatRoughness: 0.35,
  });
  material.addEventListener("dispose", () => map.dispose());
  return material;
}
