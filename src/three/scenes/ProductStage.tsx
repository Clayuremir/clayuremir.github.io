"use client";

import { useLayoutEffect, useRef } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import { Environment, Lightformer, OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { MoodProvider } from "../components/SceneMood";
import { ReadySignal } from "../components/ReadySignal";
import { AdaptiveResolution } from "../components/AdaptiveResolution";
import { MODEL_REGISTRY } from "../models/registry";

interface ProductStageProps {
  modelId: string;
  color: string;
  /** Wall pieces are shot straight on; floor pieces from a three-quarter angle. */
  wall?: boolean;
  /** Orbit + zoom with the mouse or touch (product pages). Off for the thumbnail rig. */
  interactive?: boolean;
  /** Change to fly back to the starting view. */
  resetKey?: number;
  onReady?: () => void;
}

/**
 * Frames the camera on the model's bounding box — the same framing the
 * catalogue thumbnails were rendered with, so a poster can sit underneath.
 */
function FitCamera({ target, wall, resetKey }: { target: React.RefObject<THREE.Group | null>; wall: boolean; resetKey: number }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
  const invalidate = useThree((state) => state.invalidate);
  useLayoutEffect(() => {
    const object = target.current;
    if (!object) return;
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const radius = size.length() / 2;
    const direction = wall ? new THREE.Vector3(0.18, 0.05, 1) : new THREE.Vector3(0.85, 0.62, 1.15);
    const distance = (radius / Math.sin(THREE.MathUtils.degToRad(camera.fov / 2))) * 1.02;
    camera.position.copy(center).add(direction.normalize().multiplyScalar(distance));
    camera.near = distance / 50;
    camera.far = distance * 10;
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    if (controls) {
      controls.target.copy(center);
      controls.minDistance = distance * 0.45;
      controls.maxDistance = distance * 1.6;
      controls.update();
    }
    invalidate();
  }, [camera, controls, target, wall, invalidate, resetKey]);
  return null;
}

/** Soft "photo studio" render of a single catalogue model: thumbnails and the product-page viewer. */
export default function ProductStage({ modelId, color, wall = false, interactive = false, resetKey = 0, onReady }: ProductStageProps) {
  const Model = MODEL_REGISTRY[modelId];
  const group = useRef<THREE.Group>(null);

  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={interactive ? [1, 2] : 1}
      camera={{ fov: 30, position: [3, 2, 4] }}
      gl={{ antialias: true, preserveDrawingBuffer: !interactive }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
      }}
      style={interactive ? { touchAction: "pan-y" } : undefined}
    >
      <color attach="background" args={["#f0eae1"]} />
      <MoodProvider>
        <directionalLight
          position={[2.5, 5, 3.5]}
          intensity={2.4}
          castShadow
          shadow-mapSize={[2048, 2048]}
          shadow-radius={8}
          shadow-bias={-0.0003}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <hemisphereLight args={["#ffffff", "#d9cbb6", 0.6]} />
        <Environment resolution={256} frames={1} environmentIntensity={0.9}>
          <color attach="background" args={["#d8cfc2"]} />
          <Lightformer form="rect" intensity={2.4} position={[-3, 3, 2]} rotation-y={Math.PI / 3} scale={[4, 4, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[3, 2, 3]} rotation-y={-Math.PI / 4} scale={[3, 3, 1]} />
          <Lightformer form="rect" intensity={0.8} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        </Environment>

        {/* Floor (or wall) that only shows the soft shadow */}
        <mesh rotation={wall ? [0, 0, 0] : [-Math.PI / 2, 0, 0]} position={[0, 0, wall ? -0.001 : 0]} receiveShadow>
          <planeGeometry args={[20, 20]} />
          <shadowMaterial opacity={0.16} />
        </mesh>

        <group ref={group}>{Model && <Model color={color} />}</group>
        {interactive && (
          <OrbitControls
            makeDefault
            enableDamping
            dampingFactor={0.08}
            enablePan={false}
            rotateSpeed={0.7}
            zoomSpeed={0.8}
            // Never below the floor; wall pieces only turn so far either side.
            maxPolarAngle={wall ? Math.PI * 0.62 : Math.PI / 2 - 0.04}
            minPolarAngle={wall ? Math.PI * 0.32 : 0.15}
            minAzimuthAngle={wall ? -0.9 : -Infinity}
            maxAzimuthAngle={wall ? 0.9 : Infinity}
          />
        )}
        <FitCamera target={group} wall={wall} resetKey={resetKey} />
        {interactive && <AdaptiveResolution max={2} />}
        {onReady && <ReadySignal onReady={onReady} />}
      </MoodProvider>
    </Canvas>
  );
}
