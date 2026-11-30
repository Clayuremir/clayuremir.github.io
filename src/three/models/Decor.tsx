"use client";

import * as THREE from "three";
import type { ThreeElements } from "@react-three/fiber";
import { RoundedBox } from "@react-three/drei";
import { artTexture, rugTexture, weaveBumpTexture, tiled } from "../materials/textures";
import { createWoodMaterial, useDisposable } from "../materials/materials";

type GroupProps = ThreeElements["group"];

/* ───────────── Dune wool rug, 300 × 220 cm ───────────── */

export function Rug({ width = 3, depth = 2.2, ...props }: GroupProps & { width?: number; depth?: number }) {
  const wool = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        map: rugTexture(),
        bumpMap: tiled(weaveBumpTexture(), 40, 30),
        bumpScale: 1.5,
        roughness: 1,
      }),
    [],
  );
  return (
    <group {...props}>
      <RoundedBox args={[width, 0.014, depth]} radius={0.006} smoothness={2} position={[0, 0.007, 0]} material={wool} receiveShadow />
    </group>
  );
}

/* ───────────── Pair of framed prints with wide mounts ───────────── */

interface ArtProps extends GroupProps {
  width?: number;
  height?: number;
}

function FramedPrint({ variant, width = 0.62, height = 0.8, ...props }: ArtProps & { variant: "sun" | "form" }) {
  const frame = useDisposable(() => createWoodMaterial("oak"), []);
  const mount = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#f6f1e8", roughness: 0.95 }), []);
  const print = useDisposable(() => new THREE.MeshStandardMaterial({ map: artTexture(variant), roughness: 0.9 }), [variant]);
  const border = 0.025;
  const mountInset = 0.075;

  return (
    <group {...props}>
      <mesh position={[0, 0, 0.015]} material={frame} castShadow receiveShadow>
        <boxGeometry args={[width + border * 2, height + border * 2, 0.03]} />
      </mesh>
      <mesh position={[0, 0, 0.031]} material={mount} receiveShadow>
        <planeGeometry args={[width, height]} />
      </mesh>
      <mesh position={[0, 0, 0.032]} material={print} receiveShadow>
        <planeGeometry args={[width - mountInset * 2, height - mountInset * 2]} />
      </mesh>
    </group>
  );
}

/** Two prints hung as a pair, centred on the group origin (which sits on the wall). */
export function WallArtPair({ gap = 0.14, ...props }: GroupProps & { gap?: number }) {
  const w = 0.62;
  return (
    <group {...props}>
      <FramedPrint variant="sun" position={[-(w / 2 + gap / 2 + 0.025), 0, 0]} width={w} />
      <FramedPrint variant="form" position={[w / 2 + gap / 2 + 0.025, 0, 0]} width={w} />
    </group>
  );
}

/* ───────────── Stacked moving boxes, for the "before" render ───────────── */

export function MovingBoxes(props: GroupProps) {
  const cardboard = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#a9875e", roughness: 0.9 }), []);
  const tape = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#c7ab7c", roughness: 0.5 }), []);
  const boxes: { size: [number, number, number]; position: [number, number, number]; rotation: number }[] = [
    { size: [0.6, 0.45, 0.45], position: [0, 0.225, 0], rotation: 0.1 },
    { size: [0.5, 0.38, 0.4], position: [0.04, 0.45 + 0.19, 0.02], rotation: -0.18 },
    { size: [0.45, 0.35, 0.4], position: [0.66, 0.175, 0.15], rotation: 0.4 },
  ];
  return (
    <group {...props}>
      {boxes.map((box, i) => (
        <group key={i} position={box.position} rotation={[0, box.rotation, 0]}>
          <mesh material={cardboard} castShadow receiveShadow>
            <boxGeometry args={box.size} />
          </mesh>
          <mesh position={[0, box.size[1] / 2 + 0.001, 0]} rotation={[-Math.PI / 2, 0, 0]} material={tape}>
            <planeGeometry args={[0.07, box.size[2]]} />
          </mesh>
        </group>
      ))}
    </group>
  );
}
