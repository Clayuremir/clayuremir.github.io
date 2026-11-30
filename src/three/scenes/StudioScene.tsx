"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import type { WallSide } from "@/types";
import { useStudioStore } from "@/store/studioStore";
import { registerSnapshot } from "@/lib/studio/snapshot";
import { MoodProvider } from "../components/SceneMood";
import { StudioLighting } from "../components/StudioLighting";
import { FurnitureLayer } from "../components/FurnitureLayer";
import { HoverLabel } from "../components/HoverLabel";
import { DimensionGuides } from "../components/DimensionGuides";
import { ReadySignal } from "../components/ReadySignal";
import { AdaptiveResolution } from "../components/AdaptiveResolution";
import { StudioCamera } from "../controls/StudioCamera";
import { Room } from "../room/Room";

export interface StudioSceneProps {
  tier: "low" | "high";
  onReady: () => void;
  onContextLost: () => void;
}

/**
 * The 3D Studio viewport. Everything it draws comes from the studio store,
 * so any UI control that changes the store updates the scene immediately.
 */
export default function StudioScene({ tier, onReady, onContextLost }: StudioSceneProps) {
  const room = useStudioStore((state) => state.room);
  const layout = useStudioStore((state) => state.layout);
  const wallMode = useStudioStore((state) => state.wallMode);
  const showDimensions = useStudioStore((state) => state.showDimensions);
  const walls = useStudioStore((state) => state.walls);
  const floor = useStudioStore((state) => state.floor);
  const lighting = useStudioStore((state) => state.lighting);
  const setHovered = useStudioStore((state) => state.setHovered);
  const selectedUid = useStudioStore((state) => state.selectedUid);
  const select = useStudioStore((state) => state.select);
  // Root objects of placed pieces, keyed by layout uid (camera focus, labels, dragging).
  const objects = useMemo(() => new Map<string, THREE.Object3D>(), []);
  // Which walls are drawn this frame (written by the walls, read by wall-hung pieces).
  const wallState = useMemo<Record<WallSide, boolean>>(() => ({ back: true, front: true, left: true, right: true }), []);

  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={tier === "high" ? [1, 1.75] : 1}
      camera={{ fov: 42, near: 0.05, far: 120, position: [10, 8, 12] }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
        gl.domElement.addEventListener("webglcontextlost", onContextLost);
      }}
      onPointerMissed={() => {
        setHovered(null);
        select(null);
      }}
    >
      <color attach="background" args={["#ebe4d9"]} />
      <MoodProvider>
        <StudioLighting room={room} lighting={lighting} shadowMapSize={tier === "high" ? 2048 : 1024} />
        <Room room={room} wallMode={wallMode} wallState={wallState} walls={walls} floor={floor} />
        <FurnitureLayer room={room} layout={layout} objects={objects} wallState={wallState} />
        {showDimensions && <DimensionGuides room={room} />}
        <HoverLabel objects={objects} />
        <StudioCamera room={room} objects={objects} />
        <SnapshotBridge />
        <AdaptiveResolution max={tier === "high" ? 1.75 : 1} min={tier === "high" ? 1 : 0.8} />
        {process.env.NODE_ENV === "development" && <DevProbe objects={objects} />}
        <ReadySignal onReady={onReady} />
        <InvalidateOn deps={[room, layout, wallMode, showDimensions, selectedUid, walls, floor, lighting]} />
      </MoodProvider>
    </Canvas>
  );
}

/**
 * Development-only test hook: `window.__studio.project(uid, [dx, dy, dz])`
 * returns the viewport position of a point on a placed piece (local offset),
 * so browser tests can click and drag real 3D objects.
 */
function DevProbe({ objects }: { objects: Map<string, THREE.Object3D> }) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  useEffect(() => {
    const target = window as unknown as { __studio?: unknown };
    target.__studio = {
      project(uid: string, local: [number, number, number] = [0, 0, 0]) {
        const object = objects.get(uid);
        if (!object) return null;
        const v = object.localToWorld(new THREE.Vector3(...local)).project(camera);
        const rect = gl.domElement.getBoundingClientRect();
        return { x: rect.left + ((v.x + 1) / 2) * rect.width, y: rect.top + ((1 - v.y) / 2) * rect.height };
      },
      position(uid: string) {
        const object = objects.get(uid);
        return object ? { x: object.position.x, y: object.position.y, z: object.position.z, ry: object.rotation.y } : null;
      },
    };
    return () => {
      delete target.__studio;
    };
  }, [objects, camera, gl]);
  return null;
}

/** Registers a one-frame renderer so the toolbar can export the current view as a PNG. */
function SnapshotBridge() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const camera = useThree((state) => state.camera);
  useEffect(
    () =>
      registerSnapshot(() => {
        gl.render(scene, camera);
        return gl.domElement.toDataURL("image/png");
      }),
    [gl, scene, camera],
  );
  return null;
}

/** With frameloop="demand", request a frame whenever store-driven props change. */
function InvalidateOn({ deps }: { deps: unknown[] }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    invalidate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [invalidate, ...deps]);
  return null;
}
