"use client";

import { useMemo } from "react";
import * as THREE from "three";

type V3 = [number, number, number];

interface StrutProps {
  from: V3;
  to: V3;
  /** Radius at `from`. */
  radius: number;
  /** Radius at `to` (tapered legs). Defaults to `radius`. */
  radiusEnd?: number;
  material: THREE.Material;
  segments?: number;
}

const UP = new THREE.Vector3(0, 1, 0);

/** A (tapered) cylinder spanning two points — legs, posts, lamp arms. */
export function Strut({ from, to, radius, radiusEnd = radius, material, segments = 16 }: StrutProps) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const dir = b.clone().sub(a);
    return {
      length: dir.length(),
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize()),
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [...from, ...to]);

  return (
    <mesh position={position} quaternion={quaternion} material={material} castShadow receiveShadow>
      {/* CylinderGeometry runs top→bottom along +Y; `to` is the top. */}
      <cylinderGeometry args={[radiusEnd, radius, length, segments]} />
    </mesh>
  );
}
