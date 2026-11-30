"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { HeroLightMode } from "@/types";
import { useMood } from "./SceneMood";
import { ROOM } from "./RoomShell";

interface LightingRigProps {
  mode: HeroLightMode;
  /** "bare" = flat overcast light for the unrenovated room. */
  finish?: "styled" | "bare";
  shadowMapSize?: number;
}

const lerp = THREE.MathUtils.lerp;

/**
 * Daylight ↔ evening lighting.
 *  - Sun: a warm directional light outside the window, casting the window
 *    grid onto the floor. Fades to a weak blue dusk light in the evening.
 *  - Fill: an environment built from Lightformers (no HDR download), which
 *    also gives brass and stone their soft reflections.
 *  - Evening: a picture light over the art; lamps read the shared mood value.
 */
export function LightingRig({ mode, finish = "styled", shadowMapSize = 2048 }: LightingRigProps) {
  const mood = useMood();
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const picture = useRef<THREE.SpotLight>(null);
  const [sunTarget] = useState(() => new THREE.Object3D());
  const [pictureTarget] = useState(() => new THREE.Object3D());

  const bare = finish === "bare";
  const target = mode === "evening" ? 1 : 0;
  const colors = useMemo(
    () => ({
      sunDay: new THREE.Color(bare ? "#eef2f7" : "#fff0da"),
      sunDusk: new THREE.Color("#8ea2c9"),
    }),
    [bare],
  );

  useEffect(() => {
    invalidate();
  }, [target, invalidate]);

  useFrame((_, delta) => {
    const m = mood.current;
    const diff = target - m.evening;
    if (Math.abs(diff) > 0.001) {
      m.evening += diff * (1 - Math.exp(-3 * Math.min(delta, 0.1)));
      invalidate();
    } else {
      m.evening = target;
    }
    const t = m.evening;

    if (sun.current) {
      sun.current.intensity = bare ? 1.6 : lerp(4.2, 0.3, t);
      sun.current.color.lerpColors(colors.sunDay, colors.sunDusk, t);
    }
    if (hemi.current) hemi.current.intensity = bare ? 0.9 : lerp(0.36, 0.05, t);
    if (picture.current) picture.current.intensity = t * 10;
    scene.environmentIntensity = bare ? 0.55 : lerp(0.62, 0.09, t);
  });

  return (
    <>
      <primitive object={sunTarget} position={[0.6, 0, -1.2]} />
      <directionalLight
        ref={sun}
        target={sunTarget}
        position={[-8.6, 6.1, 1.6]}
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.00025}
        shadow-normalBias={0.03}
        shadow-radius={5}
        shadow-camera-left={-6}
        shadow-camera-right={6}
        shadow-camera-top={6}
        shadow-camera-bottom={-6}
        shadow-camera-near={1}
        shadow-camera-far={24}
      />
      <hemisphereLight ref={hemi} args={[bare ? "#e3e8ef" : "#fbf5ec", bare ? "#a9a59f" : "#cdbba3", 0.5]} />

      {!bare && (
        <>
          <primitive object={pictureTarget} position={[0.4, 1.55, ROOM.zBack]} />
          <spotLight
            ref={picture}
            target={pictureTarget}
            position={[0.4, ROOM.height - 0.05, ROOM.zBack + 0.9]}
            angle={0.75}
            penumbra={1}
            distance={6}
            decay={2}
            color="#ffc58c"
            intensity={0}
          />
        </>
      )}

      <Environment resolution={256} frames={1}>
        <color attach="background" args={[bare ? "#b9bcc0" : "#cbbfae"]} />
        {/* Window: the dominant soft source, from the left */}
        <Lightformer
          form="rect"
          intensity={bare ? 2 : 3}
          color={bare ? "#f2f5fa" : "#fff3e2"}
          position={[-6, 1.5, -0.8]}
          rotation-y={Math.PI / 2}
          scale={[3.2, 2.4, 1]}
        />
        {/* Ceiling bounce */}
        <Lightformer form="rect" intensity={0.9} position={[0.5, 5, 0.5]} rotation-x={Math.PI / 2} scale={[9, 9, 1]} />
        {/* Room behind the camera */}
        <Lightformer form="rect" intensity={0.5} color="#f2e6d4" position={[0.5, 1.5, 7]} rotation-y={Math.PI} scale={[9, 3, 1]} />
      </Environment>
    </>
  );
}
