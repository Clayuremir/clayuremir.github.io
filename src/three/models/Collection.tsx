"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import { useFrame, type ThreeElements } from "@react-three/fiber";
import {
  createBrassMaterial,
  createCeramicMaterial,
  createFabricMaterial,
  createWoodFinish,
  createWoodMaterial,
  useDisposable,
} from "../materials/materials";
import { roundedDiscProfile, smoothProfile } from "../utils/profiles";
import { useDampedColor } from "../utils/useDampedColor";
import { Strut } from "../utils/Strut";
import { useMood } from "../components/SceneMood";

type GroupProps = ThreeElements["group"];
type ColorProps = GroupProps & { color: string };

function useLathe(points: () => THREE.Vector2[], segments = 64) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const geometry = useMemo(() => new THREE.LatheGeometry(points(), segments), []);
  useEffect(() => () => geometry.dispose(), [geometry]);
  return geometry;
}

/* ───────────── Halo dining table, Ø120 × 75 cm ───────────── */

export function DiningTable({ color, ...props }: ColorProps) {
  const top = useDisposable(() => createWoodFinish(color, 1.4), []);
  const oak = useDisposable(() => createWoodFinish("#d2ad85"), []);
  useDampedColor(top, color);
  const topGeometry = useLathe(() => roundedDiscProfile(0.6, 0.036, 0.014), 96);

  return (
    <group {...props}>
      <mesh geometry={topGeometry} position={[0, 0.714, 0]} material={top} castShadow receiveShadow />
      {/* Under-ring tying the legs together */}
      <mesh position={[0, 0.69, 0]} rotation={[Math.PI / 2, 0, 0]} material={oak} castShadow>
        <torusGeometry args={[0.3, 0.018, 12, 64]} />
      </mesh>
      {[0, 1, 2, 3].map((i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        return (
          <Strut
            key={i}
            from={[Math.cos(a) * 0.43, 0, Math.sin(a) * 0.43]}
            to={[Math.cos(a) * 0.3, 0.712, Math.sin(a) * 0.3]}
            radius={0.018}
            radiusEnd={0.028}
            material={oak}
          />
        );
      })}
    </group>
  );
}

/* ───────────── Atelier reading lamp, 150 cm ───────────── */

export function ReadingLamp({ color, ...props }: ColorProps) {
  const mood = useMood();
  const metal = useDisposable(() => new THREE.MeshStandardMaterial({ color, roughness: 0.5, metalness: 0.35 }), []);
  const inner = useDisposable(
    () => new THREE.MeshStandardMaterial({ color: "#f6efe2", emissive: "#ffd9a6", emissiveIntensity: 0, side: THREE.BackSide }),
    [],
  );
  const brass = useDisposable(() => createBrassMaterial(), []);
  const light = useRef<THREE.PointLight>(null);
  useDampedColor(metal, color);

  useFrame(() => {
    const t = mood.current.evening;
    inner.emissiveIntensity = 0.05 + t * 1.6;
    if (light.current) light.current.intensity = t * 3;
  });

  const elbow: [number, number, number] = [0, 1.36, -0.05];
  const head: [number, number, number] = [0, 1.42, 0.3];
  return (
    <group {...props}>
      <mesh position={[0, 0.014, 0]} material={metal} castShadow receiveShadow>
        <cylinderGeometry args={[0.15, 0.16, 0.028, 48]} />
      </mesh>
      <Strut from={[0, 0.02, -0.05]} to={elbow} radius={0.012} material={metal} />
      <mesh position={elbow} material={brass}>
        <sphereGeometry args={[0.022, 16, 12]} />
      </mesh>
      <Strut from={elbow} to={head} radius={0.01} material={metal} />
      {/* Deep dome shade, tipped down */}
      <group position={head} rotation={[0.55, 0, 0]}>
        <mesh position={[0, -0.08, 0]} material={metal} castShadow>
          <cylinderGeometry args={[0.045, 0.13, 0.17, 40, 1, true]} />
        </mesh>
        <mesh position={[0, -0.08, 0]} material={inner}>
          <cylinderGeometry args={[0.044, 0.128, 0.168, 40, 1, true]} />
        </mesh>
        <mesh position={[0, 0.005, 0]} material={metal}>
          <sphereGeometry args={[0.046, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2]} />
        </mesh>
        <pointLight ref={light} position={[0, -0.1, 0]} color="#ffbf80" intensity={0} distance={4} decay={2} />
      </group>
    </group>
  );
}

/* ───────────── Haven platform bed, queen, 176 × 218 × 110 cm ───────────── */

export function Bed({ color, ...props }: ColorProps) {
  const upholstery = useDisposable(() => createFabricMaterial(color, "linen", 14), []);
  const oak = useDisposable(() => createWoodFinish("#d2ad85", 1.5), []);
  const plinth = useDisposable(() => createWoodMaterial("walnut"), []);
  const linen = useDisposable(() => createFabricMaterial("#f5f1ea", "linen", 18), []);
  const throwBlanket = useDisposable(() => createFabricMaterial("#b9987a", "boucle", 10), []);
  useDampedColor(upholstery, color);

  const D = 2.18;
  const back = -D / 2;
  const frameZ = back + 0.12 + 1.03;
  return (
    <group {...props}>
      <mesh position={[0, 0.05, frameZ]} material={plinth} receiveShadow>
        <boxGeometry args={[1.52, 0.1, 1.9]} />
      </mesh>
      <RoundedBox args={[1.76, 0.18, 2.06]} radius={0.02} smoothness={3} position={[0, 0.19, frameZ]} material={oak} castShadow receiveShadow />
      {/* Mattress */}
      <RoundedBox args={[1.6, 0.22, 2.0]} radius={0.06} smoothness={4} position={[0, 0.39, frameZ]} material={linen} castShadow receiveShadow />
      {/* Duvet, folded back at the head */}
      <RoundedBox args={[1.68, 0.1, 1.42]} radius={0.05} smoothness={4} position={[0, 0.49, frameZ + 0.3]} material={linen} castShadow receiveShadow />
      <RoundedBox args={[1.68, 0.06, 0.28]} radius={0.03} smoothness={3} position={[0, 0.555, frameZ - 0.38]} material={linen} castShadow />
      {/* Throw at the foot */}
      <RoundedBox args={[1.74, 0.035, 0.46]} radius={0.017} smoothness={3} position={[0, 0.555, frameZ + 0.72]} material={throwBlanket} castShadow />
      {/* Pillows */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <RoundedBox
            args={[0.66, 0.16, 0.42]}
            radius={0.07}
            smoothness={5}
            position={[side * 0.38, 0.6, back + 0.38]}
            rotation={[-0.5, 0, 0]}
            material={linen}
            castShadow
          />
          <RoundedBox
            args={[0.5, 0.14, 0.32]}
            radius={0.06}
            smoothness={5}
            position={[side * 0.3, 0.6, back + 0.6]}
            rotation={[-0.45, side * 0.08, 0]}
            material={upholstery}
            castShadow
          />
        </group>
      ))}
      {/* Channel-stitched headboard */}
      <RoundedBox args={[1.76, 1.0, 0.12]} radius={0.05} smoothness={5} position={[0, 0.6, back + 0.06]} material={upholstery} castShadow receiveShadow />
      {Array.from({ length: 7 }, (_, i) => (
        <mesh key={i} position={[-0.66 + i * 0.22, 0.62, back + 0.121]} material={plinth}>
          <boxGeometry args={[0.006, 0.84, 0.004]} />
        </mesh>
      ))}
    </group>
  );
}

/* ───────────── Arca three-door wardrobe, 150 × 60 × 220 cm ───────────── */

export function Wardrobe({ color, ...props }: ColorProps) {
  const finish = useDisposable(() => createWoodFinish(color, 1), []);
  const shadow = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#3a3029", roughness: 0.9 }), []);
  const brass = useDisposable(() => createBrassMaterial(), []);
  useDampedColor(finish, color);

  const W = 1.5;
  const H = 2.2;
  const D = 0.6;
  const PLINTH = 0.08;
  const doorW = (W - 0.016) / 3;
  return (
    <group {...props}>
      <mesh position={[0, PLINTH / 2, 0.01]} material={shadow} receiveShadow>
        <boxGeometry args={[W - 0.06, PLINTH, D - 0.06]} />
      </mesh>
      {/* Carcass with a dark reveal behind the doors */}
      <mesh position={[0, PLINTH + (H - PLINTH) / 2, -0.01]} material={finish} castShadow receiveShadow>
        <boxGeometry args={[W, H - PLINTH, D - 0.02]} />
      </mesh>
      <mesh position={[0, PLINTH + (H - PLINTH) / 2, D / 2 - 0.021]} material={shadow}>
        <boxGeometry args={[W - 0.006, H - PLINTH - 0.006, 0.004]} />
      </mesh>
      {Array.from({ length: 3 }, (_, i) => {
        const x = -W / 2 + 0.004 + doorW / 2 + i * (doorW + 0.004);
        // Doors 1+2 pair up (pulls at the shared edge); door 3 opens from its left edge.
        const pullX = i === 0 ? doorW / 2 - 0.05 : i === 1 ? -doorW / 2 + 0.05 : -doorW / 2 + 0.05;
        return (
          <group key={i} position={[x, PLINTH + (H - PLINTH) / 2, D / 2 - 0.01]}>
            <RoundedBox args={[doorW, H - PLINTH - 0.008, 0.02]} radius={0.004} smoothness={2} material={finish} castShadow receiveShadow />
            <mesh position={[pullX, 0, 0.03]} material={brass} castShadow>
              <cylinderGeometry args={[0.008, 0.008, 0.34, 16]} />
            </mesh>
            {[-0.14, 0.14].map((dy) => (
              <mesh key={dy} position={[pullX, dy, 0.018]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
                <cylinderGeometry args={[0.006, 0.006, 0.026, 12]} />
              </mesh>
            ))}
          </group>
        );
      })}
    </group>
  );
}

/* ───────────── Terra vessel trio ───────────── */

export function VesselTrio(props: GroupProps) {
  const sand = useDisposable(() => createCeramicMaterial("#d8c5a6", 0.8), []);
  const clay = useDisposable(() => createCeramicMaterial("#b98663", 0.75), []);
  const bone = useDisposable(() => createCeramicMaterial("#ece6da", 0.7), []);
  const stem = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#8a7457", roughness: 0.9 }), []);

  const tall = useLathe(() =>
    smoothProfile([
      [0.001, 0],
      [0.11, 0],
      [0.15, 0.18],
      [0.13, 0.44],
      [0.055, 0.62],
      [0.06, 0.68],
      [0.05, 0.68],
    ]),
  );
  const round = useLathe(() =>
    smoothProfile([
      [0.001, 0],
      [0.1, 0],
      [0.17, 0.16],
      [0.15, 0.34],
      [0.07, 0.46],
      [0.075, 0.5],
      [0.065, 0.5],
    ]),
  );
  const low = useLathe(() =>
    smoothProfile([
      [0.001, 0],
      [0.09, 0],
      [0.12, 0.12],
      [0.1, 0.26],
      [0.085, 0.32],
      [0.075, 0.32],
    ]),
  );

  return (
    <group {...props}>
      <mesh geometry={tall} position={[-0.15, 0, -0.06]} material={sand} castShadow receiveShadow />
      <mesh geometry={round} position={[0.12, 0, -0.02]} material={clay} castShadow receiveShadow />
      <mesh geometry={low} position={[-0.02, 0, 0.13]} material={bone} castShadow receiveShadow />
      {/* Dried branches in the tall vessel */}
      {[
        [-0.18, 1.08, -0.1],
        [-0.08, 1.02, -0.02],
        [-0.22, 0.98, 0.02],
      ].map((tip, i) => (
        <Strut key={i} from={[-0.15, 0.62, -0.06]} to={tip as [number, number, number]} radius={0.004} radiusEnd={0.002} material={stem} segments={6} />
      ))}
    </group>
  );
}
