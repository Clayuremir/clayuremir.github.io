"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import {
  createCeramicMaterial,
  createGrainedOakMaterial,
  createTravertineMaterial,
  useDisposable,
} from "../materials/materials";
import { roundedDiscProfile, smoothProfile } from "../utils/profiles";
import { useMood } from "../components/SceneMood";

type GroupProps = ThreeElements["group"];

/** Dispose a bag of geometries on unmount. */
function useGeometries<T extends Record<string, THREE.BufferGeometry>>(factory: () => T) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geometries = useMemo(factory, []);
  useEffect(() => () => Object.values(geometries).forEach((g) => g.dispose()), [geometries]);
  return geometries;
}

/* ───────────── Travertine drum coffee table, Ø96 × 38 cm ───────────── */

export function CoffeeTable(props: GroupProps) {
  const stone = useDisposable(() => createTravertineMaterial(1.2), []);
  const bookA = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#34403a", roughness: 0.8 }), []);
  const bookB = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#d6c9b3", roughness: 0.85 }), []);
  const glaze = useDisposable(() => createCeramicMaterial("#3a3531", 0.45), []);

  const g = useGeometries(() => ({
    top: new THREE.LatheGeometry(roundedDiscProfile(0.48, 0.07, 0.02), 72),
    drum: new THREE.LatheGeometry(roundedDiscProfile(0.34, 0.31, 0.012), 64),
    bowl: new THREE.LatheGeometry(
      smoothProfile([
        [0.001, 0],
        [0.05, 0.004],
        [0.095, 0.03],
        [0.11, 0.065],
        [0.104, 0.068],
        [0.085, 0.036],
        [0.001, 0.012],
      ]),
      48,
    ),
  }));

  return (
    <group {...props}>
      <mesh geometry={g.drum} material={stone} castShadow receiveShadow />
      <mesh geometry={g.top} position={[0, 0.305, 0]} material={stone} castShadow receiveShadow />
      {/* Books */}
      <mesh position={[-0.12, 0.375 + 0.018, 0.08]} rotation={[0, 0.35, 0]} material={bookA} castShadow receiveShadow>
        <boxGeometry args={[0.26, 0.036, 0.19]} />
      </mesh>
      <mesh position={[-0.11, 0.375 + 0.036 + 0.014, 0.08]} rotation={[0, 0.18, 0]} material={bookB} castShadow receiveShadow>
        <boxGeometry args={[0.22, 0.028, 0.16]} />
      </mesh>
      {/* Bowl */}
      <mesh geometry={g.bowl} position={[0.18, 0.375, -0.1]} material={glaze} castShadow receiveShadow />
    </group>
  );
}

/* ───────────── Oak pedestal side table with a ceramic mushroom lamp ───────────── */

export function SideTable(props: GroupProps) {
  const mood = useMood();
  const oak = useDisposable(() => createGrainedOakMaterial(0.6), []);
  const ceramic = useDisposable(() => createCeramicMaterial("#e6ddcf", 0.6), []);
  const shadeMaterial = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#efe7da",
        roughness: 0.7,
        emissive: "#ffc98a",
        emissiveIntensity: 0,
        side: THREE.DoubleSide,
      }),
    [],
  );
  const light = useRef<THREE.PointLight>(null);

  const g = useGeometries(() => ({
    top: new THREE.LatheGeometry(roundedDiscProfile(0.24, 0.03, 0.01), 64),
    column: new THREE.LatheGeometry(
      smoothProfile([
        [0.001, 0],
        [0.17, 0],
        [0.17, 0.022],
        [0.07, 0.04],
        [0.045, 0.2],
        [0.05, 0.42],
        [0.075, 0.52],
        [0.001, 0.52],
      ]),
      48,
    ),
    lampBase: new THREE.LatheGeometry(
      smoothProfile([
        [0.001, 0],
        [0.06, 0],
        [0.075, 0.04],
        [0.03, 0.12],
        [0.022, 0.2],
        [0.001, 0.2],
      ]),
      40,
    ),
    lampShade: new THREE.LatheGeometry(
      smoothProfile([
        [0.001, 0.14],
        [0.07, 0.125],
        [0.13, 0.07],
        [0.155, 0.0],
        [0.145, -0.004],
      ]),
      48,
    ),
  }));

  useFrame(() => {
    const t = mood.current.evening;
    shadeMaterial.emissiveIntensity = t * 1.4;
    if (light.current) light.current.intensity = t * 1.6;
  });

  return (
    <group {...props}>
      <mesh geometry={g.column} material={oak} castShadow receiveShadow />
      <mesh geometry={g.top} position={[0, 0.52, 0]} material={oak} castShadow receiveShadow />
      <group position={[0.02, 0.55, -0.02]}>
        <mesh geometry={g.lampBase} material={ceramic} castShadow />
        <mesh geometry={g.lampShade} position={[0, 0.18, 0]} material={shadeMaterial} castShadow />
        <pointLight ref={light} position={[0, 0.16, 0]} color="#ffb877" intensity={0} distance={3.2} decay={2} />
      </group>
    </group>
  );
}
