"use client";

import { useEffect, useMemo, type DependencyList } from "react";
import * as THREE from "three";
import {
  boucleBumpTexture,
  oakPlanksTexture,
  tiled,
  travertineTexture,
  weaveBumpTexture,
  woodGrainTexture,
} from "./textures";

/**
 * Memoise a material (or any disposable) and dispose it when its deps change
 * or the component unmounts. R3F only auto-disposes objects declared in JSX,
 * so shared materials created in code need this.
 */
export function useDisposable<T extends { dispose: () => void }>(factory: () => T, deps: DependencyList) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const value = useMemo(factory, deps);
  useEffect(() => () => value.dispose(), [value]);
  return value;
}

export type FabricKind = "linen" | "boucle";

/** Upholstery: physical material with sheen for the soft fabric falloff. */
export function createFabricMaterial(hex: string, kind: FabricKind = "linen", tiling = 14) {
  const bump = tiled(kind === "boucle" ? boucleBumpTexture() : weaveBumpTexture(), tiling);
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: kind === "boucle" ? 0.98 : 0.9,
    sheen: kind === "boucle" ? 1 : 0.7,
    sheenRoughness: 0.7,
    sheenColor: new THREE.Color("#ffffff").multiplyScalar(kind === "boucle" ? 0.35 : 0.22),
    bumpMap: bump,
    bumpScale: kind === "boucle" ? 2.2 : 1.1,
  });
}

export type WoodTone = "walnut" | "oak";

const woodTones: Record<WoodTone, string> = {
  walnut: "#5a3d2b",
  oak: "#c39d73",
};

/** Solid timber for legs, frames and small parts (grain is too small to read). */
export function createWoodMaterial(tone: WoodTone) {
  return new THREE.MeshStandardMaterial({ color: woodTones[tone], roughness: 0.55, metalness: 0 });
}

/** Oak with visible grain for table tops and large surfaces. */
export function createGrainedOakMaterial(tiling = 1) {
  return new THREE.MeshStandardMaterial({
    map: tiled(oakPlanksTexture(), tiling * 0.4, tiling),
    color: "#e6d2bb",
    roughness: 0.5,
  });
}

/** A wood or painted-wood finish in any colour: neutral grain × colour. */
export function createWoodFinish(hex: string, tiling = 1) {
  return new THREE.MeshStandardMaterial({ map: tiled(woodGrainTexture(), tiling), color: hex, roughness: 0.55 });
}

/** Aniline leather: smooth, slightly glossy, with a faint grain. */
export function createLeatherMaterial(hex: string) {
  return new THREE.MeshPhysicalMaterial({
    color: hex,
    roughness: 0.48,
    clearcoat: 0.25,
    clearcoatRoughness: 0.55,
    bumpMap: tiled(weaveBumpTexture(), 40),
    bumpScale: 0.25,
  });
}

export function createBrassMaterial() {
  return new THREE.MeshStandardMaterial({ color: "#b8925a", metalness: 1, roughness: 0.32 });
}

export function createTravertineMaterial(tiling = 1) {
  return new THREE.MeshPhysicalMaterial({
    map: tiled(travertineTexture(), tiling),
    roughness: 0.55,
    clearcoat: 0.18,
    clearcoatRoughness: 0.5,
  });
}

/** Matte glazed stoneware for planters, vases and bowls. */
export function createCeramicMaterial(hex: string, roughness = 0.75) {
  return new THREE.MeshStandardMaterial({ color: hex, roughness });
}
