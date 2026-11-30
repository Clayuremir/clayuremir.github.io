"use client";

import * as THREE from "three";
import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";
import { createBrassMaterial, createCeramicMaterial, createFabricMaterial, createWoodFinish, useDisposable } from "../materials/materials";
import { floorTexture, tiled } from "../materials/textures";
import { useDampedColor } from "../utils/useDampedColor";
import { Strut } from "../utils/Strut";

type GroupProps = ThreeElements["group"];
type ColorProps = GroupProps & { color: string };

/**
 * Honed Carrara for worktops. The floor texture is laid out as 60 cm slabs,
 * so only the inside of one slab is mapped — a worktop shows no joints.
 */
function createWorktopMaterial() {
  const map = tiled(floorTexture("marble-carrara"), 0.46);
  map.offset.set(0.02, 0.02);
  return new THREE.MeshPhysicalMaterial({ map, roughness: 0.28, clearcoat: 0.3, clearcoatRoughness: 0.35 });
}

const shadowGap = () => new THREE.MeshStandardMaterial({ color: "#2e2823", roughness: 0.9 });

/** A run of cabinet fronts with hairline gaps and brass bar pulls. */
function Fronts({
  widths,
  height,
  y,
  z,
  material,
  pull,
  drawers = [],
}: {
  widths: number[];
  height: number;
  y: number;
  z: number;
  material: THREE.Material;
  pull: THREE.Material;
  /** Indexes of fronts split into three drawers. */
  drawers?: number[];
}) {
  const total = widths.reduce((a, b) => a + b, 0);
  let x = -total / 2;
  return (
    <>
      {widths.map((w, i) => {
        const cx = x + w / 2;
        x += w;
        const rows = drawers.includes(i) ? [0.28, 0.34, 0.38] : [1];
        let top = y + height / 2;
        return rows.map((share, r) => {
          const h = height * share;
          const cy = top - h / 2;
          top -= h;
          return (
            <group key={`${i}-${r}`} position={[cx, cy, z]}>
              <mesh material={material} castShadow receiveShadow>
                <boxGeometry args={[w - 0.004, h - 0.004, 0.02]} />
              </mesh>
              <mesh position={[0, h / 2 - 0.05, 0.016]} material={pull}>
                <boxGeometry args={[Math.min(0.22, w * 0.5), 0.01, 0.012]} />
              </mesh>
            </group>
          );
        });
      })}
    </>
  );
}

/* ───────────── Fenna kitchen run, 300 × 65 × 92 cm + oak wall shelf ───────────── */

export function KitchenRun({ color, ...props }: ColorProps) {
  const fronts = useDisposable(() => createWoodFinish(color, 0.6), []);
  const carcass = useDisposable(() => shadowGap(), []);
  const top = useDisposable(() => createWorktopMaterial(), []);
  const brass = useDisposable(() => createBrassMaterial(), []);
  const steel = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#b9b9b6", roughness: 0.25, metalness: 0.9 }), []);
  const glass = useDisposable(() => new THREE.MeshPhysicalMaterial({ color: "#151515", roughness: 0.12, clearcoat: 1 }), []);
  const ring = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#5a5a5a", roughness: 0.6 }), []);
  const oak = useDisposable(() => createWoodFinish("#c8a27a", 1), []);
  const stoneware = useDisposable(() => createCeramicMaterial("#e8e1d5", 0.55), []);
  const clay = useDisposable(() => createCeramicMaterial("#b9845f", 0.8), []);
  useDampedColor(fronts, color);

  const W = 3.0;
  const D = 0.65;
  const PLINTH = 0.1;
  const BASE_H = 0.78;
  const TOP_Y = PLINTH + BASE_H;
  const back = -D / 2;
  const frontZ = back + 0.6;

  return (
    <group {...props}>
      <mesh position={[0, PLINTH / 2, back + 0.27]} material={carcass} receiveShadow>
        <boxGeometry args={[W - 0.02, PLINTH, 0.54]} />
      </mesh>
      <mesh position={[0, PLINTH + BASE_H / 2, back + 0.29]} material={carcass} castShadow receiveShadow>
        <boxGeometry args={[W, BASE_H, 0.58]} />
      </mesh>
      <Fronts widths={[0.6, 0.6, 0.6, 0.6, 0.6]} height={BASE_H - 0.01} y={PLINTH + BASE_H / 2} z={frontZ - 0.01} material={fronts} pull={brass} drawers={[1, 3]} />

      {/* Worktop with a low upstand */}
      <mesh position={[0, TOP_Y + 0.02, back + D / 2]} material={top} castShadow receiveShadow>
        <boxGeometry args={[W, 0.04, D]} />
      </mesh>
      <mesh position={[0, TOP_Y + 0.1, back + 0.01]} material={top} receiveShadow>
        <boxGeometry args={[W, 0.12, 0.02]} />
      </mesh>

      {/* Undermount sink + arched tap (left) */}
      <mesh position={[-0.9, TOP_Y + 0.036, back + 0.33]} material={steel}>
        <boxGeometry args={[0.5, 0.012, 0.38]} />
      </mesh>
      <mesh position={[-0.9, TOP_Y + 0.043, back + 0.33]} material={carcass}>
        <boxGeometry args={[0.46, 0.004, 0.34]} />
      </mesh>
      <Strut from={[-0.9, TOP_Y + 0.04, back + 0.08]} to={[-0.9, TOP_Y + 0.34, back + 0.08]} radius={0.014} material={brass} />
      <Strut from={[-0.9, TOP_Y + 0.34, back + 0.08]} to={[-0.9, TOP_Y + 0.3, back + 0.3]} radius={0.012} material={brass} />

      {/* Induction hob (right) */}
      <mesh position={[0.9, TOP_Y + 0.042, back + 0.33]} material={glass}>
        <boxGeometry args={[0.6, 0.006, 0.5]} />
      </mesh>
      {[
        [-0.15, -0.11, 0.09],
        [0.15, -0.11, 0.075],
        [-0.15, 0.12, 0.075],
        [0.15, 0.12, 0.09],
      ].map(([x, z, r], i) => (
        <mesh key={i} position={[0.9 + x, TOP_Y + 0.0455, back + 0.33 + z]} rotation={[-Math.PI / 2, 0, 0]} material={ring}>
          <ringGeometry args={[r - 0.004, r, 48]} />
        </mesh>
      ))}

      {/* Styling on the worktop */}
      <RoundedBox args={[0.42, 0.025, 0.28]} radius={0.01} smoothness={2} position={[0.1, TOP_Y + 0.053, back + 0.3]} rotation={[0, 0.12, 0]} material={oak} castShadow />
      <mesh position={[0.32, TOP_Y + 0.1, back + 0.14]} material={stoneware} castShadow>
        <cylinderGeometry args={[0.06, 0.05, 0.16, 28]} />
      </mesh>

      {/* Oak wall shelf with stoneware */}
      <mesh position={[0, 1.58, back + 0.13]} material={oak} castShadow receiveShadow>
        <boxGeometry args={[2.0, 0.035, 0.26]} />
      </mesh>
      {[-0.7, -0.55, -0.4].map((x, i) => (
        <mesh key={i} position={[x, 1.6 + 0.06, back + 0.13]} material={stoneware} castShadow>
          <cylinderGeometry args={[0.055, 0.055, 0.12, 24]} />
        </mesh>
      ))}
      <mesh position={[0.15, 1.6 + 0.04, back + 0.13]} material={clay} castShadow>
        <sphereGeometry args={[0.12, 32, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2]} />
      </mesh>
      <mesh position={[0.62, 1.6 + 0.11, back + 0.13]} material={stoneware} castShadow>
        <cylinderGeometry args={[0.05, 0.08, 0.22, 28]} />
      </mesh>
    </group>
  );
}

/* ───────────── Isola island, 220 × 100 × 92 cm, waterfall marble ───────────── */

export function KitchenIsland({ color, ...props }: ColorProps) {
  const fronts = useDisposable(() => createWoodFinish(color, 0.6), []);
  const carcass = useDisposable(() => shadowGap(), []);
  const top = useDisposable(() => createWorktopMaterial(), []);
  const brass = useDisposable(() => createBrassMaterial(), []);
  const bowl = useDisposable(() => createCeramicMaterial("#efe9df", 0.5), []);
  const fruit = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#d9a43c", roughness: 0.5 }), []);
  useDampedColor(fronts, color);

  const W = 2.2;
  const D = 1.0;
  const H = 0.92;
  const SLAB = 0.04;
  const baseW = W - 2 * SLAB;
  const baseD = 0.62;
  // Cabinets face the working side (−z); the +z side overhangs for stools.
  const baseZ = -D / 2 + 0.03 + baseD / 2;
  return (
    <group {...props}>
      <mesh position={[0, 0.05, baseZ]} material={carcass} receiveShadow>
        <boxGeometry args={[baseW - 0.04, 0.1, baseD - 0.06]} />
      </mesh>
      <mesh position={[0, 0.1 + (H - SLAB - 0.1) / 2, baseZ]} material={fronts} castShadow receiveShadow>
        <boxGeometry args={[baseW, H - SLAB - 0.1, baseD]} />
      </mesh>
      <group rotation={[0, Math.PI, 0]}>
        <Fronts widths={[0.53, 0.53, 0.53, 0.53]} height={H - SLAB - 0.11} y={0.1 + (H - SLAB - 0.1) / 2} z={-baseZ + baseD / 2 + 0.005} material={fronts} pull={brass} drawers={[0, 3]} />
      </group>
      {/* Top and waterfall ends */}
      <mesh position={[0, H - SLAB / 2, 0]} material={top} castShadow receiveShadow>
        <boxGeometry args={[W, SLAB, D]} />
      </mesh>
      {[-1, 1].map((side) => (
        <mesh key={side} position={[side * (W / 2 - SLAB / 2), (H - SLAB) / 2, 0]} material={top} castShadow receiveShadow>
          <boxGeometry args={[SLAB, H - SLAB, D]} />
        </mesh>
      ))}
      {/* Fruit bowl */}
      <group position={[0.45, H, 0.05]}>
        <mesh position={[0, 0.07, 0]} rotation={[Math.PI, 0, 0]} material={bowl} castShadow>
          <sphereGeometry args={[0.16, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2.6]} />
        </mesh>
        {[
          [0, 0.06, 0],
          [0.07, 0.07, 0.04],
          [-0.06, 0.07, 0.05],
        ].map((p, i) => (
          <mesh key={i} position={p as [number, number, number]} material={fruit} castShadow>
            <sphereGeometry args={[0.04, 20, 14]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}

/* ───────────── Halo counter stool, 44 × 44 × 76 cm ───────────── */

export function CounterStool({ color, ...props }: ColorProps) {
  const seat = useDisposable(() => createFabricMaterial(color, "linen", 4), []);
  const oak = useDisposable(() => createWoodFinish("#c8a27a", 1), []);
  useDampedColor(seat, color);

  const SEAT = 0.72;
  return (
    <group {...props}>
      {[0, 1, 2, 3].map((i) => {
        const a = Math.PI / 4 + (i * Math.PI) / 2;
        return (
          <Strut
            key={i}
            from={[Math.cos(a) * 0.21, 0, Math.sin(a) * 0.21]}
            to={[Math.cos(a) * 0.14, SEAT - 0.03, Math.sin(a) * 0.14]}
            radius={0.016}
            radiusEnd={0.02}
            material={oak}
          />
        );
      })}
      <mesh position={[0, 0.27, 0]} rotation={[Math.PI / 2, 0, 0]} material={oak} castShadow>
        <torusGeometry args={[0.188, 0.011, 10, 48]} />
      </mesh>
      <mesh position={[0, SEAT - 0.02, 0]} material={oak} castShadow>
        <cylinderGeometry args={[0.17, 0.16, 0.025, 40]} />
      </mesh>
      <RoundedBox args={[0.38, 0.06, 0.38]} radius={0.028} smoothness={4} position={[0, SEAT + 0.02, 0]} material={seat} castShadow receiveShadow />
    </group>
  );
}
