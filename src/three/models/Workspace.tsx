"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { createBrassMaterial, createCeramicMaterial, createFabricMaterial, createWoodFinish, useDisposable } from "../materials/materials";
import { useDampedColor } from "../utils/useDampedColor";
import { Strut } from "../utils/Strut";

type GroupProps = ThreeElements["group"];
type ColorProps = GroupProps & { color: string };

/* ───────────── Forma writing desk, 140 × 70 × 75 cm ───────────── */

export function Desk({ color, ...props }: ColorProps) {
  const wood = useDisposable(() => createWoodFinish(color, 1.4), []);
  const felt = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#3a3631", roughness: 0.95 }), []);
  const laptop = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#b9b7b3", roughness: 0.35, metalness: 0.7 }), []);
  const cover = useDisposable(() => createFabricMaterial("#9a6b4c", "linen", 3), []);
  const pages = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#efe7d8", roughness: 0.9 }), []);
  const cup = useDisposable(() => createCeramicMaterial("#e9e3d9", 0.5), []);
  const brass = useDisposable(() => createBrassMaterial(), []);
  useDampedColor(wood, color);

  const W = 1.4;
  const D = 0.7;
  const TOP = 0.75;
  return (
    <group {...props}>
      <RoundedBox args={[W, 0.03, D]} radius={0.008} smoothness={3} position={[0, TOP - 0.015, 0]} material={wood} castShadow receiveShadow />
      {/* Slim apron drawer, centred */}
      <RoundedBox args={[0.6, 0.07, D - 0.12]} radius={0.006} smoothness={2} position={[0, TOP - 0.065, -0.02]} material={wood} castShadow />
      <mesh position={[0, TOP - 0.065, D / 2 - 0.079]} material={brass}>
        <boxGeometry args={[0.12, 0.008, 0.01]} />
      </mesh>
      {/* Splayed, tapered legs */}
      {[
        [-1, -1],
        [1, -1],
        [-1, 1],
        [1, 1],
      ].map(([sx, sz]) => (
        <Strut
          key={`${sx}${sz}`}
          from={[sx * (W / 2 - 0.05), 0, sz * (D / 2 - 0.04)]}
          to={[sx * (W / 2 - 0.09), TOP - 0.03, sz * (D / 2 - 0.08)]}
          radius={0.014}
          radiusEnd={0.022}
          material={wood}
        />
      ))}
      {/* Felt desk pad, closed laptop, two books and a cup */}
      <mesh position={[-0.08, TOP + 0.002, 0.06]} material={felt} receiveShadow>
        <boxGeometry args={[0.7, 0.004, 0.36]} />
      </mesh>
      <RoundedBox args={[0.31, 0.016, 0.22]} radius={0.006} smoothness={2} position={[-0.1, TOP + 0.012, 0.07]} rotation={[0, 0.08, 0]} material={laptop} castShadow />
      <group position={[0.48, TOP, -0.12]} rotation={[0, -0.25, 0]}>
        <mesh position={[0, 0.014, 0]} material={cover} castShadow>
          <boxGeometry args={[0.17, 0.028, 0.24]} />
        </mesh>
        <mesh position={[0.004, 0.014, 0]} material={pages}>
          <boxGeometry args={[0.163, 0.024, 0.236]} />
        </mesh>
        <mesh position={[0.01, 0.044, 0.01]} rotation={[0, 0.2, 0]} material={wood} castShadow>
          <boxGeometry args={[0.15, 0.032, 0.21]} />
        </mesh>
      </group>
      <mesh position={[0.42, TOP + 0.045, 0.16]} material={cup} castShadow>
        <cylinderGeometry args={[0.04, 0.035, 0.09, 24]} />
      </mesh>
    </group>
  );
}

/* ───────────── Arc desk chair, 62 × 60 × 86 cm ───────────── */

export function DeskChair({ color, ...props }: ColorProps) {
  const fabric = useDisposable(() => createFabricMaterial(color, "linen", 6), []);
  const metal = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#c9c7c2", roughness: 0.3, metalness: 0.85 }), []);
  const dark = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#2b2826", roughness: 0.6 }), []);
  useDampedColor(fabric, color);

  const SEAT = 0.47;
  return (
    <group {...props}>
      {/* Five-star base on casters */}
      {Array.from({ length: 5 }, (_, i) => {
        const a = (i / 5) * Math.PI * 2 + Math.PI / 2;
        const x = Math.cos(a) * 0.3;
        const z = Math.sin(a) * 0.3;
        return (
          <group key={i}>
            <Strut from={[0, 0.09, 0]} to={[x, 0.06, z]} radius={0.022} radiusEnd={0.014} material={metal} />
            <mesh position={[x, 0.03, z]} material={dark} castShadow>
              <sphereGeometry args={[0.028, 14, 10]} />
            </mesh>
          </group>
        );
      })}
      <mesh position={[0, 0.25, 0]} material={metal} castShadow>
        <cylinderGeometry args={[0.024, 0.03, 0.34, 20]} />
      </mesh>
      <mesh position={[0, SEAT - 0.05, 0]} material={dark}>
        <boxGeometry args={[0.24, 0.03, 0.24]} />
      </mesh>
      {/* Seat and a gently reclined, curved back */}
      <RoundedBox args={[0.5, 0.08, 0.48]} radius={0.035} smoothness={4} position={[0, SEAT, 0.02]} material={fabric} castShadow receiveShadow />
      <Strut from={[0, SEAT - 0.03, -0.2]} to={[0, SEAT + 0.2, -0.26]} radius={0.016} material={metal} />
      <group position={[0, SEAT + 0.27, -0.25]} rotation={[-0.12, 0, 0]}>
        {[-1, 0, 1].map((i) => (
          <RoundedBox
            key={i}
            args={[0.18, 0.4, 0.06]}
            radius={0.025}
            smoothness={4}
            position={[i * 0.155, 0, Math.abs(i) * 0.03]}
            rotation={[0, -i * 0.32, 0]}
            material={fabric}
            castShadow
          />
        ))}
      </group>
      {/* Armrests */}
      {[-1, 1].map((side) => (
        <group key={side}>
          <Strut from={[side * 0.24, SEAT - 0.02, -0.04]} to={[side * 0.27, SEAT + 0.2, -0.02]} radius={0.012} material={metal} />
          <RoundedBox args={[0.06, 0.025, 0.26]} radius={0.01} smoothness={2} position={[side * 0.27, SEAT + 0.21, 0.02]} material={dark} castShadow />
        </group>
      ))}
    </group>
  );
}

/* ───────────── Lattice bookcase, 100 × 35 × 200 cm ───────────── */

const BOOK_TONES = ["#8c5a43", "#d9cbb5", "#4d5a4c", "#b8925a", "#2f3b48", "#e9e1d2", "#a4693f", "#6b6259"];

/** Deterministic pseudo-random numbers, so the shelves look the same on every render. */
function seeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

export function Bookcase({ color, ...props }: ColorProps) {
  const wood = useDisposable(() => createWoodFinish(color, 1.2), []);
  const back = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#3b322b", roughness: 0.85 }), []);
  const bookMaterials = useDisposable(
    () => {
      const list = BOOK_TONES.map((hex) => new THREE.MeshStandardMaterial({ color: hex, roughness: 0.8 }));
      return Object.assign(list, { dispose: () => list.forEach((m) => m.dispose()) });
    },
    [],
  );
  const vase = useDisposable(() => createCeramicMaterial("#c8b49a", 0.7), []);
  useDampedColor(wood, color);

  const W = 1.0;
  const D = 0.35;
  const H = 2.0;
  const T = 0.022;
  const shelves = [0.08, 0.46, 0.84, 1.22, 1.6];

  // Books per shelf: [x, width, height, depth, tone]
  const books = useMemo(() => {
    const random = seeded(7);
    return shelves.slice(0, 4).map((_, shelf) => {
      const row: [number, number, number, number, number][] = [];
      let x = -W / 2 + T + 0.02 + (shelf % 2) * 0.32;
      const end = shelf % 2 ? W / 2 - T - 0.02 : W / 2 - T - 0.34;
      while (x < end - 0.03) {
        const w = 0.022 + random() * 0.03;
        const h = 0.2 + random() * 0.1;
        row.push([x + w / 2, w, h, 0.17 + random() * 0.07, Math.floor(random() * BOOK_TONES.length)]);
        x += w + 0.002;
      }
      return row;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <group {...props}>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (W / 2 - T / 2), H / 2, 0]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[T, H, D]} />
        </mesh>
      ))}
      {[...shelves, H - T / 2].map((y, i) => (
        <mesh key={i} position={[0, y, 0]} material={wood} castShadow receiveShadow>
          <boxGeometry args={[W - 2 * T, T, D]} />
        </mesh>
      ))}
      <mesh position={[0, H / 2, -D / 2 + 0.006]} material={back} receiveShadow>
        <boxGeometry args={[W - 2 * T, H, 0.012]} />
      </mesh>
      {books.map((row, shelf) =>
        row.map(([x, w, h, d, tone], i) => (
          <mesh
            key={`${shelf}-${i}`}
            position={[x, shelves[shelf] + T / 2 + h / 2, -D / 2 + 0.02 + d / 2]}
            material={bookMaterials[tone]}
            castShadow
          >
            <boxGeometry args={[w, h, d]} />
          </mesh>
        )),
      )}
      {/* A vase and a bowl on the shelves left clear */}
      <mesh position={[W / 2 - 0.2, shelves[0] + T / 2 + 0.13, 0]} material={vase} castShadow>
        <cylinderGeometry args={[0.055, 0.075, 0.26, 32]} />
      </mesh>
      <mesh position={[-W / 2 + 0.2, shelves[1] + T / 2 + 0.035, 0.02]} material={vase} castShadow>
        <sphereGeometry args={[0.1, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh position={[W / 2 - 0.22, shelves[4] + T / 2 + 0.09, 0]} material={vase} castShadow>
        <sphereGeometry args={[0.09, 32, 20]} />
      </mesh>
    </group>
  );
}
