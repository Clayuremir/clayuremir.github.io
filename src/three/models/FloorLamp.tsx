"use client";

import { useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import { createBrassMaterial, useDisposable } from "../materials/materials";
import { useMood } from "../components/SceneMood";

type GroupProps = ThreeElements["group"];

// Column floor lamp, H 162 cm: marble foot, brass stem, pleated linen drum.
const SHADE_Y = 1.45;
const SHADE_R = 0.21;
const SHADE_H = 0.32;

export function FloorLamp(props: GroupProps) {
  const mood = useMood();
  const brass = useDisposable(() => createBrassMaterial(), []);
  const marble = useDisposable(() => new THREE.MeshPhysicalMaterial({ color: "#ebe6de", roughness: 0.3, clearcoat: 0.3 }), []);
  const linen = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f0e8da",
        roughness: 1,
        side: THREE.DoubleSide,
        emissive: "#ffcf96",
        emissiveIntensity: 0,
      }),
    [],
  );
  const light = useRef<THREE.PointLight>(null);

  useFrame(() => {
    const t = mood.current.evening;
    linen.emissiveIntensity = 0.04 + t * 1.25;
    if (light.current) light.current.intensity = t * 5.5;
  });

  return (
    <group {...props}>
      <mesh position={[0, 0.015, 0]} material={marble} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.155, 0.03, 48]} />
      </mesh>
      <mesh position={[0, 0.03 + 0.71, 0]} material={brass} castShadow>
        <cylinderGeometry args={[0.011, 0.011, 1.42, 16]} />
      </mesh>
      <mesh position={[0, SHADE_Y, 0]} material={linen} castShadow>
        <cylinderGeometry args={[SHADE_R * 0.94, SHADE_R, SHADE_H, 64, 1, true]} />
      </mesh>
      {[SHADE_Y + SHADE_H / 2, SHADE_Y - SHADE_H / 2].map((y, i) => (
        <mesh key={y} position={[0, y, 0]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
          <torusGeometry args={[i === 0 ? SHADE_R * 0.94 : SHADE_R, 0.004, 8, 64]} />
        </mesh>
      ))}
      <pointLight ref={light} position={[0, SHADE_Y - 0.02, 0]} color="#ffb36b" intensity={0} distance={7} decay={2} />
    </group>
  );
}
