"use client";

import { Fragment, useEffect, useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import type { WallFinish, WallMode, WallSide } from "@/types";
import { WALL_THICKNESS, type Opening } from "@/lib/studio/room";
import { windowViewTexture } from "../materials/textures";
import { createBrassMaterial } from "../materials/materials";
import { WALL_UV_METRES, applyWallFinish } from "../materials/finishes";
import { useDampedColor } from "../utils/useDampedColor";
import { useMood } from "../components/SceneMood";
import { GhostableMaterials } from "./ghost";
import { boxWithWorldUV, runsBetweenDoors, wallPieces } from "./geometry";
import { DoorUnit, SheerCurtains, WindowUnit, type OpeningMaterials } from "./Openings";

const T = WALL_THICKNESS;
const STUB_HEIGHT = 0.12;
const PLASTER_TILE = WALL_UV_METRES;

interface WallProps {
  side: WallSide;
  /** Shared record of which walls are drawn; written every frame (art hides with its wall). */
  state: Record<WallSide, boolean>;
  /** Interior length of the wall face. */
  length: number;
  /** Extra length added at both ends so corners close (back/front walls). */
  extend: number;
  height: number;
  openings: Opening[];
  /** Midpoint of the inner face, at floor level. */
  x: number;
  z: number;
  /** Rotation so that local +Z points into the room. */
  rotationY: number;
  mode: WallMode;
  finish: WallFinish;
}

/**
 * A wall built around real openings (so light passes through windows) that
 * cuts away when it stands between the camera and the room: it drops to a
 * low stub but keeps casting shadows (see GhostableMaterials).
 */
export function Wall({ side, state, length, extend, height, openings, x, z, rotationY, mode, finish }: WallProps) {
  const mood = useMood();
  const ghost = useMemo(() => new GhostableMaterials(), []);
  const mats = useMemo(() => {
    const m: OpeningMaterials & { wall: THREE.MeshStandardMaterial; cap: THREE.Material } = {
      wall: ghost.add(new THREE.MeshStandardMaterial({ color: "#efe8dd", roughness: 0.95 })),
      cap: ghost.add(new THREE.MeshStandardMaterial({ color: "#d6cbbb", roughness: 0.9 })),
      trim: ghost.add(new THREE.MeshStandardMaterial({ color: "#f3eee6", roughness: 0.7 })),
      steel: ghost.add(new THREE.MeshStandardMaterial({ color: "#23211f", roughness: 0.45, metalness: 0.6 })),
      door: ghost.add(new THREE.MeshStandardMaterial({ color: "#f1ebe1", roughness: 0.55 })),
      brass: ghost.add(createBrassMaterial()),
      sheer: ghost.add(
        new THREE.MeshStandardMaterial({
          color: "#f7f2ea",
          roughness: 1,
          transparent: true,
          opacity: 0.92,
          side: THREE.DoubleSide,
          emissive: "#fff6ea",
          emissiveIntensity: 0.15,
        }),
      ),
      // The view is toggled by visibility instead; it never casts shadows.
      view: new THREE.MeshBasicMaterial({ map: windowViewTexture(), toneMapped: false }),
    };
    return m;
  }, [ghost]);
  const stubMaterial = useMemo(() => new THREE.MeshStandardMaterial({ color: "#d6cbbb", roughness: 0.9 }), []);

  // Texture/bump/roughness swap instantly; the colour eases (useDampedColor).
  useLayoutEffect(() => {
    applyWallFinish(mats.wall, finish);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mats, finish.materialId, finish.textureId]);
  useDampedColor(mats.wall, finish.color);

  useEffect(
    () => () => {
      ghost.dispose();
      mats.view.dispose();
      stubMaterial.dispose();
    },
    [ghost, mats, stubMaterial],
  );

  const total = length + extend * 2;
  const pieces = useMemo(
    () =>
      wallPieces(total, height, openings).map((rect) => ({
        rect,
        geometry: boxWithWorldUV(rect, T, PLASTER_TILE),
        material: [mats.wall, mats.wall, rect.y1 >= height - 1e-4 ? mats.cap : mats.wall, mats.wall, mats.wall, mats.wall],
      })),
    [total, height, openings, mats],
  );
  useEffect(() => () => pieces.forEach((p) => p.geometry.dispose()), [pieces]);

  const stubRuns = useMemo(() => runsBetweenDoors(total, openings), [total, openings]);
  const skirtingRuns = useMemo(() => runsBetweenDoors(length, openings), [length, openings]);

  const stub = useRef<THREE.Group>(null);
  const curtains = useRef<THREE.Group>(null);
  const views = useRef(new Map<string, THREE.Mesh>());
  const origin = useMemo(() => new THREE.Vector3(x, 0, z), [x, z]);
  const normal = useMemo(() => new THREE.Vector3(Math.sin(rotationY), 0, Math.cos(rotationY)), [rotationY]);
  const toCamera = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera }) => {
    const inside = toCamera.copy(camera.position).sub(origin).dot(normal) > 0;
    const shown = mode === "full" ? true : mode === "low" ? false : inside;
    state[side] = shown;
    ghost.setGhosted(!shown);
    if (stub.current) stub.current.visible = !shown;
    if (curtains.current) curtains.current.visible = shown;
    // Looking almost straight down (plan view) the backdrop would show as a sliver outside the wall.
    const p = camera.position;
    const steep = (p.y - height) / Math.max(Math.hypot(p.x, p.z), 0.001) > 2.5;
    views.current.forEach((view) => (view.visible = shown && !steep));
    (mats.view as THREE.MeshBasicMaterial).color.copy(mood.current.sky);
  });

  return (
    <group position={[x, 0, z]} rotation={[0, rotationY, 0]}>
      {pieces.map(({ rect, geometry, material }) => (
        <mesh
          key={`${rect.x0}-${rect.y0}`}
          geometry={geometry}
          material={material}
          position={[(rect.x0 + rect.x1) / 2, (rect.y0 + rect.y1) / 2, -T / 2]}
          castShadow
          receiveShadow
        />
      ))}

      {skirtingRuns.map(([a, b]) => (
        <mesh key={`skirt-${a}`} position={[(a + b) / 2, 0.045, 0.008]} material={mats.trim} receiveShadow>
          <boxGeometry args={[b - a, 0.09, 0.016]} />
        </mesh>
      ))}

      {openings.map((opening) => (
        <Fragment key={opening.id}>
          {opening.kind === "window" ? (
            <WindowUnit
              opening={opening}
              thickness={T}
              materials={mats}
              viewRef={(mesh) => {
                if (mesh) views.current.set(opening.id, mesh);
                else views.current.delete(opening.id);
              }}
            />
          ) : (
            <DoorUnit opening={opening} thickness={T} materials={mats} />
          )}
        </Fragment>
      ))}

      <group ref={curtains}>
        {openings
          .filter((o) => o.kind === "window")
          .map((o) => (
            <SheerCurtains key={o.id} opening={o} ceiling={height} materials={mats} />
          ))}
      </group>

      {/* Low stub shown when the wall is cut away, so the room outline still reads */}
      <group ref={stub} visible={false}>
        {stubRuns.map(([a, b]) => (
          <mesh key={`stub-${a}`} position={[(a + b) / 2, STUB_HEIGHT / 2, -T / 2]} material={stubMaterial} receiveShadow>
            <boxGeometry args={[b - a, STUB_HEIGHT, T]} />
          </mesh>
        ))}
      </group>
    </group>
  );
}
