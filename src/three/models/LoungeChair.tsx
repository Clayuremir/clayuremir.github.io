"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { createFabricMaterial, createWoodMaterial, useDisposable } from "../materials/materials";
import { useDampedColor } from "../utils/useDampedColor";
import { roundedDiscProfile } from "../utils/profiles";

type GroupProps = ThreeElements["group"];

interface LoungeChairProps extends GroupProps {
  color?: string;
}

// Nimbus tub chair, 84 × 80 × 72 cm. Origin: floor, centre, facing +Z.
const R_OUT = 0.42;
const R_IN = 0.3;
const PLINTH = 0.06;

export function LoungeChair({ color = "#ece5da", ...props }: LoungeChairProps) {
  // Created once; colour is eased in useFrame rather than rebuilt.
  const boucle = useDisposable(() => createFabricMaterial(color, "boucle", 9), []);
  const walnut = useDisposable(() => createWoodMaterial("walnut"), []);
  useDampedColor(boucle, color);

  const geometries = useMemo(() => {
    // Curved back + arms: an annulus sector extruded upwards with soft bevels.
    const opening = 1.95; // radians left open at the front
    const start = -Math.PI / 2 + opening / 2;
    const end = start + Math.PI * 2 - opening;
    const shape = new THREE.Shape();
    shape.absarc(0, 0, R_OUT, start, end, false);
    shape.absarc(0, 0, R_IN, end, start, true);
    shape.closePath();
    const shell = new THREE.ExtrudeGeometry(shape, {
      depth: 0.56,
      bevelEnabled: true,
      bevelThickness: 0.05,
      bevelSize: 0.045,
      bevelSegments: 6,
      curveSegments: 64,
    });
    // Stand the extrusion up: shape XY → world XZ, extrusion → +Y. Shape +Y becomes −Z (the back).
    shell.rotateX(-Math.PI / 2);

    const base = new THREE.LatheGeometry(roundedDiscProfile(R_OUT + 0.02, 0.26, 0.06), 64);
    const seat = new THREE.LatheGeometry(roundedDiscProfile(R_IN + 0.035, 0.13, 0.055), 64);
    return { shell, base, seat };
  }, []);

  useEffect(
    () => () => {
      geometries.shell.dispose();
      geometries.base.dispose();
      geometries.seat.dispose();
    },
    [geometries],
  );

  return (
    <group {...props}>
      <mesh position={[0, PLINTH / 2, 0]} material={walnut} castShadow receiveShadow>
        <cylinderGeometry args={[R_OUT - 0.08, R_OUT - 0.06, PLINTH, 48]} />
      </mesh>
      <mesh geometry={geometries.base} position={[0, PLINTH, 0]} material={boucle} castShadow receiveShadow />
      <mesh geometry={geometries.shell} position={[0, PLINTH + 0.05, 0]} material={boucle} castShadow receiveShadow />
      <mesh geometry={geometries.seat} position={[0, PLINTH + 0.25, 0.03]} material={boucle} castShadow receiveShadow />
    </group>
  );
}
