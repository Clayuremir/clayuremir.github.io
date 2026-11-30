"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";

export interface HotspotAnchor {
  id: string;
  position: [number, number, number];
}

/** DOM elements keyed by hotspot id, owned by the page (not the canvas). */
export type HotspotRegistry = Map<string, HTMLElement>;

/**
 * Projects 3D anchor points to screen space every rendered frame and moves
 * the matching DOM elements. Keeping hotspots in the normal React tree (not
 * drei <Html>) means they keep router context, focus order and real links.
 */
export function HotspotProjector({ anchors, registry }: { anchors: HotspotAnchor[]; registry: HotspotRegistry }) {
  const points = useMemo(() => anchors.map((a) => ({ id: a.id, v: new THREE.Vector3(...a.position) })), [anchors]);
  const scratch = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, size }) => {
    for (const { id, v } of points) {
      const el = registry.get(id);
      if (!el) continue;
      scratch.copy(v).project(camera);
      const visible = scratch.z < 1 && Math.abs(scratch.x) < 1.05 && Math.abs(scratch.y) < 1.05;
      const x = (scratch.x * 0.5 + 0.5) * size.width;
      const y = (-scratch.y * 0.5 + 0.5) * size.height;
      el.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0)`;
      el.style.visibility = visible ? "visible" : "hidden";
    }
  });

  return null;
}
