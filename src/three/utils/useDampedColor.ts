"use client";

import { useEffect, useMemo } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";

/**
 * Ease a material colour toward `hex` over ~0.6s. Works with
 * `frameloop="demand"`: it requests frames only while the colour is moving.
 */
export function useDampedColor(material: { color: THREE.Color }, hex: string, speed = 6) {
  const invalidate = useThree((state) => state.invalidate);
  const target = useMemo(() => new THREE.Color(hex), [hex]);

  useEffect(() => {
    invalidate();
  }, [target, invalidate]);

  useFrame((_, delta) => {
    const c = material.color;
    const distance = Math.abs(c.r - target.r) + Math.abs(c.g - target.g) + Math.abs(c.b - target.b);
    if (distance < 0.002) {
      if (distance > 0) c.copy(target);
      return;
    }
    c.lerp(target, 1 - Math.exp(-speed * Math.min(delta, 0.1)));
    invalidate();
  });
}
