"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { FloorMaterialId, RoomConfig, WallFinish, WallMode, WallSide } from "@/types";
import { WALL_THICKNESS, openingsFor } from "@/lib/studio/room";
import { useDisposable } from "../materials/materials";
import { createFloorMaterial } from "../materials/finishes";
import { useMood } from "../components/SceneMood";
import { GhostableMaterials } from "./ghost";
import { Wall } from "./Wall";

const T = WALL_THICKNESS;

interface RoomProps {
  room: RoomConfig;
  wallMode: WallMode;
  wallState: Record<WallSide, boolean>;
  walls: Record<WallSide, WallFinish>;
  floor: FloorMaterialId;
}

/**
 * Parametric room shell for the studio: floor, slab, four walls with real
 * openings, and a ceiling with downlights. Origin = centre of the floor.
 */
export function Room({ room, wallMode, wallState, walls, floor }: RoomProps) {
  const { width: W, depth: D, height: H } = room;
  // Re-derive openings only when the dimensions change.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const openings = useMemo(() => openingsFor(room), [W, D, H]);

  const floorMaterial = useDisposable(() => createFloorMaterial(floor, W, D), [floor, W, D]);
  const slab = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#e2d8ca", roughness: 0.9 }), []);

  const shared = { state: wallState, height: H, mode: wallMode };
  return (
    <group>
      <mesh rotation={[-Math.PI / 2, 0, 0]} material={floorMaterial} receiveShadow>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh position={[0, -0.072, 0]} material={slab} receiveShadow>
        <boxGeometry args={[W + T * 2, 0.14, D + T * 2]} />
      </mesh>

      <Wall side="back" {...shared} finish={walls.back} length={W} extend={T} openings={openings.back} x={0} z={-D / 2} rotationY={0} />
      <Wall side="front" {...shared} finish={walls.front} length={W} extend={T} openings={openings.front} x={0} z={D / 2} rotationY={Math.PI} />
      <Wall side="left" {...shared} finish={walls.left} length={D} extend={0} openings={openings.left} x={-W / 2} z={0} rotationY={Math.PI / 2} />
      <Wall side="right" {...shared} finish={walls.right} length={D} extend={0} openings={openings.right} x={W / 2} z={0} rotationY={-Math.PI / 2} />

      <Ceiling width={W} depth={D} height={H} />
    </group>
  );
}

/**
 * Ceiling with recessed downlights. The plaster is visible only when the
 * camera is inside the room; four of the downlights are real spotlights that
 * the lighting presets fade in (night, warm evening).
 */
function Ceiling({ width, depth, height }: { width: number; depth: number; height: number }) {
  const mood = useMood();
  const ghost = useMemo(() => new GhostableMaterials(), []);
  const plaster = useMemo(
    () =>
      ghost.add(
        new THREE.MeshStandardMaterial({ color: "#f4f0e9", roughness: 1, emissive: "#efe6d9", emissiveIntensity: 0.38 }),
      ),
    [ghost],
  );
  const lamp = useMemo(
    () => ghost.add(new THREE.MeshStandardMaterial({ color: "#fffaf0", emissive: "#fff1d6", emissiveIntensity: 0.3 })),
    [ghost],
  );
  useEffect(() => () => ghost.dispose(), [ghost]);

  const fixtures = useMemo(() => {
    const nx = Math.max(2, Math.round(width / 1.9));
    const nz = Math.max(2, Math.round(depth / 1.9));
    const spots: [number, number][] = [];
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        spots.push([((i + 0.5) / nx - 0.5) * width * 0.86, ((j + 0.5) / nz - 0.5) * depth * 0.86]);
      }
    }
    return spots;
  }, [width, depth]);

  // Four real lights, one per quadrant — enough for pools of light without a heavy shader.
  const lit: [number, number][] = useMemo(
    () => [
      [-width / 4, -depth / 4],
      [width / 4, -depth / 4],
      [-width / 4, depth / 4],
      [width / 4, depth / 4],
    ],
    [width, depth],
  );
  const [targets] = useState(() => Array.from({ length: 4 }, () => new THREE.Object3D()));
  const lights = useRef<(THREE.SpotLight | null)[]>([]);

  const lastInside = useRef<boolean | null>(null);
  useFrame(({ camera }) => {
    const p = camera.position;
    const inside = Math.abs(p.x) < width / 2 && Math.abs(p.z) < depth / 2 && p.y < height;
    if (inside !== lastInside.current) {
      lastInside.current = inside;
      ghost.setGhosted(!inside);
    }
    const m = mood.current;
    plaster.emissiveIntensity = m.bounce;
    lamp.emissiveIntensity = 0.3 + m.downlights * 2.4;
    for (const light of lights.current) if (light) light.intensity = m.downlights * 12;
  });

  return (
    <group>
      <mesh position={[0, height + T / 2, 0]} material={plaster} castShadow receiveShadow>
        <boxGeometry args={[width + T * 2, T, depth + T * 2]} />
      </mesh>
      {fixtures.map(([x, z]) => (
        <mesh key={`${x}-${z}`} position={[x, height - 0.002, z]} rotation={[Math.PI / 2, 0, 0]} material={lamp}>
          <circleGeometry args={[0.045, 24]} />
        </mesh>
      ))}
      {lit.map(([x, z], i) => (
        <group key={i}>
          <primitive object={targets[i]} position={[x, 0, z]} />
          <spotLight
            ref={(light) => {
              lights.current[i] = light;
            }}
            position={[x, height - 0.05, z]}
            target={targets[i]}
            angle={0.85}
            penumbra={0.9}
            distance={height * 2.6}
            decay={2}
            color="#ffe2bd"
            intensity={0}
          />
        </group>
      ))}
    </group>
  );
}
