import * as THREE from "three";

/**
 * "Ghosting" hides a surface from the camera while keeping it in the shadow
 * map. A cut-away wall must still block the sun, or the room would flood
 * with light whenever the camera orbits behind it.
 *
 * It works because the shadow pass copies a material's `visible` flag but not
 * `colorWrite`/`depthWrite`, so turning those off removes the surface from the
 * main render only.
 */
export class GhostableMaterials {
  private readonly entries: { material: THREE.Material; depthWrite: boolean }[] = [];
  private ghosted = false;

  add<T extends THREE.Material>(material: T): T {
    this.entries.push({ material, depthWrite: material.depthWrite });
    return material;
  }

  /** Returns true when the state actually changed. */
  setGhosted(ghosted: boolean) {
    if (ghosted === this.ghosted) return false;
    this.ghosted = ghosted;
    for (const { material, depthWrite } of this.entries) {
      material.colorWrite = !ghosted;
      material.depthWrite = ghosted ? false : depthWrite;
    }
    return true;
  }

  dispose() {
    for (const { material } of this.entries) material.dispose();
    this.entries.length = 0;
  }
}
