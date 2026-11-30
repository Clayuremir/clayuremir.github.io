"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { concreteTexture, oakPlanksTexture, plasterTexture, tiled, windowViewTexture } from "../materials/textures";
import { createBrassMaterial, useDisposable } from "../materials/materials";
import { useMood } from "./SceneMood";

/**
 * Interior shell for the hero room: oak floor, plaster walls, ceiling,
 * skirting, and a tall steel-framed window in the left wall that the sun
 * actually shines through (the wall is built around a real opening).
 *
 * Interior extents (metres): x −3.6 → 4.4, z −2.8 → 5.2, height 2.85.
 */
export const ROOM = {
  xMin: -3.6,
  xMax: 4.4,
  zBack: -2.8,
  zFront: 5.2,
  height: 2.85,
  wall: 0.2,
  window: { z0: -2.25, z1: 0.55, y0: 0.32, y1: 2.45 },
} as const;

export type RoomFinish = "styled" | "bare";

/**
 * Fit-out progress for a room that changes as you watch: 0 is the bare shell,
 * 1 the finished room. Read every frame, so it can be driven by scroll.
 */
export interface RoomBuild {
  readonly value: number;
}

const W = ROOM.xMax - ROOM.xMin;
const D = ROOM.zFront - ROOM.zBack;
const CX = (ROOM.xMin + ROOM.xMax) / 2;
const CZ = (ROOM.zBack + ROOM.zFront) / 2;

/** Bare-room colours, used as the starting point while a room is being built. */
const BARE = {
  // Multiplies the finished plaster (#efe8dd) down to the bare grey (#d8d6d1); sRGB ratios, converted.
  wallTint: new THREE.Color().setRGB(0.904, 0.922, 0.946, THREE.SRGBColorSpace),
  ceiling: new THREE.Color("#dddcd8"),
  ceilingGlow: new THREE.Color("#c9c8c4"),
  trim: new THREE.Color("#cfccc6"),
};
const FINISHED = {
  wallTint: new THREE.Color(1, 1, 1),
  ceiling: new THREE.Color("#f4f0e9"),
  ceilingGlow: new THREE.Color("#efe6d9"),
  trim: new THREE.Color("#f3eee6"),
};

const smooth = (t: number) => t * t * (3 - 2 * t);
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

export function RoomShell({ finish = "styled", build }: { finish?: RoomFinish; build?: RoomBuild }) {
  const mood = useMood();
  // A room being built uses the finished materials, tinted back to bare until it gets there.
  const bare = finish === "bare" && !build;
  const curtains = useRef<THREE.Group>(null);
  const bulb = useRef<THREE.Group>(null);

  const floor = useDisposable(
    () =>
      bare
        ? new THREE.MeshStandardMaterial({ map: tiled(concreteTexture(), W / 2.2, D / 2.2), roughness: 0.85 })
        : new THREE.MeshStandardMaterial({ map: tiled(oakPlanksTexture(), W / 2, D / 2), roughness: 0.5, color: "#f2ebe3" }),
    [bare],
  );
  const wall = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        map: tiled(plasterTexture(bare ? "#d8d6d1" : "#efe8dd"), 3, 1.4),
        roughness: 0.95,
      }),
    [bare],
  );
  // A touch of emissive stands in for light bounced up off the floor.
  const ceiling = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: bare ? "#dddcd8" : "#f4f0e9",
        roughness: 1,
        emissive: bare ? "#c9c8c4" : "#efe6d9",
        emissiveIntensity: 0.42,
      }),
    [bare],
  );
  const trim = useDisposable(() => new THREE.MeshStandardMaterial({ color: bare ? "#cfccc6" : "#f3eee6", roughness: 0.7 }), [bare]);
  const steel = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#23211f", roughness: 0.45, metalness: 0.6 }), []);
  const view = useDisposable(
    () => new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false, color: "#ffffff" }),
    [],
  );

  const dayView = useMemo(() => new THREE.Color("#ffffff"), []);
  const duskView = useMemo(() => new THREE.Color("#33415e"), []);
  useFrame(() => {
    const t = mood.current.evening;
    view.color.lerpColors(dayView, duskView, t);
    // The fake floor bounce fades out with the daylight.
    ceiling.emissiveIntensity = 0.42 * (1 - t) + 0.03 * t;

    if (!build) return;
    // The walls take their paint in the second half of the fit-out.
    const paint = smooth(clamp01((build.value - 0.35) / 0.65));
    wall.color.lerpColors(BARE.wallTint, FINISHED.wallTint, paint);
    ceiling.color.lerpColors(BARE.ceiling, FINISHED.ceiling, paint);
    ceiling.emissive.lerpColors(BARE.ceilingGlow, FINISHED.ceilingGlow, paint);
    trim.color.lerpColors(BARE.trim, FINISHED.trim, paint);
    if (curtains.current) curtains.current.visible = build.value > 0.85;
    if (bulb.current) bulb.current.visible = build.value < 0.5;
  });

  const { z0, z1, y0, y1 } = ROOM.window;
  const T = ROOM.wall;
  const H = ROOM.height;
  const wallX = ROOM.xMin - T / 2;

  return (
    <group>
      {/* Floor */}
      {build ? (
        <LaidFloor build={build} oak={floor} />
      ) : (
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0, CZ]} material={floor} receiveShadow>
          <planeGeometry args={[W, D]} />
        </mesh>
      )}

      {/* Ceiling */}
      <mesh position={[CX, H + T / 2, CZ]} material={ceiling} receiveShadow>
        <boxGeometry args={[W + T * 2, T, D + T * 2]} />
      </mesh>

      {/* Back + right walls */}
      <mesh position={[CX, H / 2, ROOM.zBack - T / 2]} material={wall} receiveShadow castShadow>
        <boxGeometry args={[W + T * 2, H, T]} />
      </mesh>
      <mesh position={[ROOM.xMax + T / 2, H / 2, CZ]} material={wall} receiveShadow castShadow>
        <boxGeometry args={[T, H, D]} />
      </mesh>

      {/* Left wall, built around the window opening */}
      <WallPiece x={wallX} z0={ROOM.zBack - T} z1={z0} y0={0} y1={H} material={wall} />
      <WallPiece x={wallX} z0={z1} z1={ROOM.zFront} y0={0} y1={H} material={wall} />
      <WallPiece x={wallX} z0={z0} z1={z1} y0={0} y1={y0} material={wall} />
      <WallPiece x={wallX} z0={z0} z1={z1} y0={y1} y1={H} material={wall} />

      {/* Steel window frame: perimeter, two mullions and a transom */}
      <group position={[wallX + 0.03, 0, 0]}>
        <FrameBar from={[z0, y0]} to={[z1, y0]} material={steel} />
        <FrameBar from={[z0, y1]} to={[z1, y1]} material={steel} />
        <FrameBar from={[z0, y0]} to={[z0, y1]} material={steel} />
        <FrameBar from={[z1, y0]} to={[z1, y1]} material={steel} />
        {[1, 2].map((i) => {
          const z = z0 + ((z1 - z0) * i) / 3;
          return <FrameBar key={i} from={[z, y0]} to={[z, y1]} material={steel} thin />;
        })}
        <FrameBar from={[z0, y1 - 0.5]} to={[z1, y1 - 0.5]} material={steel} thin />
      </group>

      {/* Inner sill */}
      <mesh position={[ROOM.xMin - T / 2 + 0.02, y0 - 0.015, (z0 + z1) / 2]} material={trim} receiveShadow castShadow>
        <boxGeometry args={[T + 0.06, 0.03, z1 - z0 + 0.04]} />
      </mesh>

      {/* The view outside */}
      <mesh position={[ROOM.xMin - 3.2, 1.5, (z0 + z1) / 2]} rotation={[0, Math.PI / 2, 0]} material={view}>
        <planeGeometry args={[9, 4.5]} />
      </mesh>

      {/* Skirting */}
      <mesh position={[CX, 0.045, ROOM.zBack + 0.008]} material={trim} receiveShadow>
        <boxGeometry args={[W, 0.09, 0.016]} />
      </mesh>
      <mesh position={[ROOM.xMin + 0.008, 0.045, CZ]} material={trim} receiveShadow>
        <boxGeometry args={[0.016, 0.09, D]} />
      </mesh>

      {build ? (
        <>
          <group ref={curtains} visible={false}>
            <Curtains />
          </group>
          <group ref={bulb}>
            <BareBulb />
          </group>
        </>
      ) : (
        <>
          {!bare && <Curtains />}
          {bare && <BareBulb />}
        </>
      )}
    </group>
  );
}

/**
 * The oak floor going down over the concrete, plank rows advancing from the
 * back wall towards the viewer. Two clipping planes share the edge, so the
 * floors never overlap (no z-fighting) and the plank texture never stretches.
 * Needs `gl.localClippingEnabled`.
 */
function LaidFloor({ build, oak }: { build: RoomBuild; oak: THREE.MeshStandardMaterial }) {
  const concrete = useDisposable(
    () => new THREE.MeshStandardMaterial({ map: tiled(concreteTexture(), W / 2.2, D / 2.2), roughness: 0.85 }),
    [],
  );
  // Oak keeps z ≤ edge, concrete keeps z ≥ edge.
  const planes = useMemo(() => ({ oak: new THREE.Plane(new THREE.Vector3(0, 0, -1), 0), concrete: new THREE.Plane(new THREE.Vector3(0, 0, 1), 0) }), []);
  useEffect(() => {
    oak.clippingPlanes = [planes.oak];
    concrete.clippingPlanes = [planes.concrete];
    return () => {
      oak.clippingPlanes = null;
    };
  }, [oak, concrete, planes]);

  useFrame(() => {
    const laid = smooth(clamp01(build.value / 0.7));
    const edge = ROOM.zBack + D * laid;
    planes.oak.constant = edge;
    planes.concrete.constant = -edge;
  });

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0, CZ]} material={concrete} receiveShadow>
        <planeGeometry args={[W, D]} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[CX, 0, CZ]} material={oak} receiveShadow>
        <planeGeometry args={[W, D]} />
      </mesh>
    </>
  );
}

function WallPiece({
  x,
  z0,
  z1,
  y0,
  y1,
  material,
}: {
  x: number;
  z0: number;
  z1: number;
  y0: number;
  y1: number;
  material: THREE.Material;
}) {
  return (
    <mesh position={[x, (y0 + y1) / 2, (z0 + z1) / 2]} material={material} castShadow receiveShadow>
      <boxGeometry args={[ROOM.wall, y1 - y0, z1 - z0]} />
    </mesh>
  );
}

/** A square steel section between two (z, y) points in the window plane. */
function FrameBar({
  from,
  to,
  material,
  thin = false,
}: {
  from: [number, number];
  to: [number, number];
  material: THREE.Material;
  thin?: boolean;
}) {
  const s = thin ? 0.028 : 0.045;
  const horizontal = from[1] === to[1];
  const length = horizontal ? Math.abs(to[0] - from[0]) + s : Math.abs(to[1] - from[1]) + s;
  return (
    <mesh position={[0, (from[1] + to[1]) / 2, (from[0] + to[0]) / 2]} material={material} castShadow>
      <boxGeometry args={[0.05, horizontal ? s : length, horizontal ? length : s]} />
    </mesh>
  );
}

/** Two sheer linen panels hung from a brass rod, gathered at each side of the window. */
function Curtains() {
  const mood = useMood();
  const sheer = useDisposable(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f7f2ea",
        roughness: 1,
        transparent: true,
        opacity: 0.93,
        side: THREE.DoubleSide,
        emissive: "#fff6ea",
        emissiveIntensity: 0.18,
      }),
    [],
  );
  const brass = useDisposable(() => createBrassMaterial(), []);

  const panel = useMemo(() => {
    const width = 0.5;
    const height = ROOM.height - 0.1;
    const geometry = new THREE.PlaneGeometry(width, height, 72, 1);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + width / 2) / width;
      pos.setZ(i, Math.sin(u * Math.PI * 2 * 6) * 0.045 + Math.sin(u * Math.PI * 2 * 2.3) * 0.02);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, []);
  useEffect(() => () => panel.dispose(), [panel]);
  useFrame(() => {
    sheer.emissiveIntensity = 0.18 * (1 - mood.current.evening);
  });

  const { z0, z1 } = ROOM.window;
  const x = ROOM.xMin + 0.12;
  const y = (ROOM.height - 0.1) / 2 + 0.02;

  return (
    <group>
      <mesh geometry={panel} position={[x, y, z0 - 0.05]} rotation={[0, Math.PI / 2, 0]} material={sheer} />
      <mesh geometry={panel} position={[x, y, z1 + 0.05]} rotation={[0, Math.PI / 2, 0]} material={sheer} />
      <mesh position={[x, ROOM.height - 0.08, (z0 + z1) / 2]} rotation={[Math.PI / 2, 0, 0]} material={brass}>
        <cylinderGeometry args={[0.01, 0.01, z1 - z0 + 0.9, 12]} />
      </mesh>
    </group>
  );
}

/** A bare bulb on a flex — the unrenovated room's only fitting. */
function BareBulb() {
  const cord = useDisposable(() => new THREE.MeshStandardMaterial({ color: "#1d1c1b", roughness: 0.6 }), []);
  const glass = useDisposable(
    () => new THREE.MeshStandardMaterial({ color: "#f6efe2", emissive: "#fff2d6", emissiveIntensity: 0.6, roughness: 0.2 }),
    [],
  );
  return (
    <group position={[0.4, ROOM.height, -0.6]}>
      <mesh position={[0, -0.45, 0]} material={cord}>
        <cylinderGeometry args={[0.004, 0.004, 0.9, 6]} />
      </mesh>
      <mesh position={[0, -0.93, 0]} material={glass}>
        <sphereGeometry args={[0.045, 24, 16]} />
      </mesh>
    </group>
  );
}
