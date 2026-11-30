"use client";

import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { createCeramicMaterial, createWoodFinish, useDisposable } from "../materials/materials";
import { useDampedColor } from "../utils/useDampedColor";

type GroupProps = ThreeElements["group"];

// Linea media console, 180 × 45 × 50 cm, styled with a 55" screen on a slim stand.
const W = 1.8;
const D = 0.45;
const H = 0.42;
const LEG = 0.08;
const FLUTES = 54;

export function MediaConsole({ color = "#c49a6c", ...props }: GroupProps & { color?: string }) {
  const oak = useDisposable(() => createWoodFinish(color, 1), []);
  useDampedColor(oak, color);
  const groove = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#8a6a4c", roughness: 0.7 }), []);
  const steel = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#2a2826", roughness: 0.5, metalness: 0.7 }), []);
  const screen = useDisposable(
    () => new THREE.MeshPhysicalMaterial({ color: "#0d0d0e", roughness: 0.18, clearcoat: 1, clearcoatRoughness: 0.08 }),
    [],
  );
  const bezel = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#1b1b1c", roughness: 0.6 }), []);
  const vase = useDisposable(() => createCeramicMaterial("#d9cdbb", 0.8), []);
  const book = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#a86f4b", roughness: 0.85 }), []);

  const bodyY = LEG + H / 2;
  const top = LEG + H;

  return (
    <group {...props}>
      {/* Blackened steel legs */}
      {[-1, 1].flatMap((sx) =>
        [-1, 1].map((sz) => (
          <mesh key={`${sx}${sz}`} position={[sx * (W / 2 - 0.1), LEG / 2, sz * (D / 2 - 0.07)]} material={steel} castShadow>
            <boxGeometry args={[0.03, LEG, 0.03]} />
          </mesh>
        )),
      )}

      <RoundedBox args={[W, H, D]} radius={0.012} smoothness={2} position={[0, bodyY, 0]} material={oak} castShadow receiveShadow />

      {/* Fluted fronts: shallow grooves across the front face */}
      {Array.from({ length: FLUTES }, (_, i) => {
        const x = -W / 2 + 0.03 + ((W - 0.06) * (i + 0.5)) / FLUTES;
        return (
          <mesh key={i} position={[x, bodyY, D / 2 + 0.001]} material={groove}>
            <boxGeometry args={[0.006, H - 0.06, 0.003]} />
          </mesh>
        );
      })}
      {/* Door joints */}
      {[-W / 6, W / 6].map((x) => (
        <mesh key={x} position={[x, bodyY, D / 2 + 0.002]} material={steel}>
          <boxGeometry args={[0.004, H - 0.03, 0.003]} />
        </mesh>
      ))}

      {/* 55" screen on a pedestal stand */}
      <group position={[0, top, -0.04]}>
        <mesh position={[0, 0.01, 0]} material={steel} castShadow>
          <boxGeometry args={[0.36, 0.02, 0.22]} />
        </mesh>
        <mesh position={[0, 0.1, -0.02]} material={steel} castShadow>
          <boxGeometry args={[0.06, 0.18, 0.03]} />
        </mesh>
        <group position={[0, 0.12 + 0.36, 0]}>
          <mesh material={bezel} castShadow>
            <boxGeometry args={[1.24, 0.72, 0.03]} />
          </mesh>
          <mesh position={[0, 0.005, 0.0155]} material={screen}>
            <planeGeometry args={[1.21, 0.68]} />
          </mesh>
        </group>
      </group>

      {/* Styling: a stoneware vase and a stack of books */}
      <mesh position={[-0.68, top + 0.12, 0.02]} material={vase} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 0.24, 32]} />
      </mesh>
      <mesh position={[0.66, top + 0.02, 0.03]} rotation={[0, 0.2, 0]} material={book} castShadow>
        <boxGeometry args={[0.24, 0.04, 0.17]} />
      </mesh>
      <mesh position={[0.65, top + 0.055, 0.03]} rotation={[0, -0.1, 0]} material={vase} castShadow>
        <boxGeometry args={[0.21, 0.03, 0.15]} />
      </mesh>
    </group>
  );
}
