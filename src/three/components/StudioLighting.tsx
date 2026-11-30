"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import type { LightingSettings, RoomConfig } from "@/types";
import { useMood } from "./SceneMood";

interface Rig {
  sun: number;
  sunColor: THREE.Color;
  /** Sun direction: elevation above the horizon and swing along the window wall (radians). */
  elevation: number;
  swing: number;
  softness: number;
  hemi: number;
  hemiSky: THREE.Color;
  env: number;
  exposure: number;
  evening: number;
  downlights: number;
  bounce: number;
  sky: THREE.Color;
}

const c = (hex: string) => new THREE.Color(hex);

/** Target values per preset. Everything is interpolated, so switching presets is a smooth fade. */
const PRESETS: Record<LightingSettings["preset"], Rig> = {
  daylight: {
    sun: 4.1, sunColor: c("#fff0da"), elevation: 0.62, swing: 0.17, softness: 5,
    hemi: 0.4, hemiSky: c("#fbf5ec"), env: 0.62, exposure: 1,
    evening: 0, downlights: 0, bounce: 0.38, sky: c("#ffffff"),
  },
  warm: {
    sun: 3.2, sunColor: c("#ffb36e"), elevation: 0.3, swing: 0.42, softness: 6,
    hemi: 0.28, hemiSky: c("#ffe2c2"), env: 0.42, exposure: 1.04,
    evening: 0.5, downlights: 0.22, bounce: 0.3, sky: c("#ffd9ae"),
  },
  cool: {
    sun: 1.5, sunColor: c("#e4ecff"), elevation: 0.95, swing: -0.15, softness: 14,
    hemi: 0.62, hemiSky: c("#eef3fa"), env: 0.88, exposure: 1,
    evening: 0, downlights: 0, bounce: 0.42, sky: c("#dde5ee"),
  },
  night: {
    sun: 0.22, sunColor: c("#8ea2c9"), elevation: 0.62, swing: 0.17, softness: 6,
    hemi: 0.05, hemiSky: c("#9fb1d6"), env: 0.07, exposure: 1.06,
    evening: 1, downlights: 1, bounce: 0.03, sky: c("#25304a"),
  },
};

const clone = (rig: Rig): Rig => ({
  ...rig,
  sunColor: rig.sunColor.clone(),
  hemiSky: rig.hemiSky.clone(),
  sky: rig.sky.clone(),
});

/**
 * Studio lighting, scaled to the room and driven by the lighting preset:
 *  - a sun outside the garden window (left wall) whose colour, height and
 *    softness change per preset — walls keep blocking it even when cut away;
 *  - soft fill from a Lightformer environment (no HDR download);
 *  - shared "mood" values for lamps, downlights, ceiling bounce and the sky.
 */
export function StudioLighting({
  room,
  lighting,
  shadowMapSize = 2048,
}: {
  room: RoomConfig;
  lighting: LightingSettings;
  shadowMapSize?: number;
}) {
  const { width: W, depth: D } = room;
  const span = Math.max(W, D);
  const scene = useThree((state) => state.scene);
  const gl = useThree((state) => state.gl);
  const invalidate = useThree((state) => state.invalidate);
  const mood = useMood();
  const sun = useRef<THREE.DirectionalLight>(null);
  const hemi = useRef<THREE.HemisphereLight>(null);
  const [sunTarget] = useState(() => new THREE.Object3D());
  const current = useMemo(() => clone(PRESETS[lighting.preset]), []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    invalidate();
  }, [lighting.preset, lighting.brightness, invalidate]);

  useFrame((_, delta) => {
    const target = PRESETS[lighting.preset];
    const k = 1 - Math.exp(-3.2 * Math.min(delta, 0.1));
    let moving = false;
    const step = (key: "sun" | "elevation" | "swing" | "softness" | "hemi" | "env" | "evening" | "downlights" | "bounce") => {
      const goal = target[key];
      const diff = goal - current[key];
      if (Math.abs(diff) > 0.0005) {
        current[key] += diff * k;
        moving = true;
      } else current[key] = goal;
    };
    (["sun", "elevation", "swing", "softness", "hemi", "env", "evening", "downlights", "bounce"] as const).forEach(step);
    const exposureGoal = target.exposure * lighting.brightness;
    if (Math.abs(exposureGoal - current.exposure) > 0.0005) {
      current.exposure += (exposureGoal - current.exposure) * k;
      moving = true;
    } else current.exposure = exposureGoal;
    for (const key of ["sunColor", "hemiSky", "sky"] as const) {
      const from = current[key];
      const to = target[key];
      if (Math.abs(from.r - to.r) + Math.abs(from.g - to.g) + Math.abs(from.b - to.b) > 0.002) {
        from.lerp(to, k);
        moving = true;
      } else from.copy(to);
    }

    if (sun.current) {
      const distance = 9;
      const x = -W / 2 - Math.cos(current.elevation) * Math.cos(current.swing) * distance;
      const y = Math.sin(current.elevation) * distance;
      const z = Math.cos(current.elevation) * Math.sin(current.swing) * distance;
      sun.current.position.set(x, y, z);
      sun.current.intensity = current.sun;
      sun.current.color.copy(current.sunColor);
      sun.current.shadow.radius = current.softness;
    }
    if (hemi.current) {
      hemi.current.intensity = current.hemi;
      hemi.current.color.copy(current.hemiSky);
    }
    scene.environmentIntensity = current.env;
    gl.toneMappingExposure = current.exposure;

    const m = mood.current;
    m.evening = current.evening;
    m.downlights = current.downlights;
    m.bounce = current.bounce;
    m.sky.copy(current.sky);

    if (moving) invalidate();
  });

  const extent = span * 0.8;

  return (
    <>
      <primitive object={sunTarget} position={[0.4, 0, -0.3]} />
      <directionalLight
        ref={sun}
        target={sunTarget}
        position={[-W / 2 - 7.5, 6.4, 1.4]}
        intensity={4.1}
        color="#fff0da"
        castShadow
        shadow-mapSize={[shadowMapSize, shadowMapSize]}
        shadow-bias={-0.00025}
        shadow-normalBias={0.03}
        shadow-radius={5}
        shadow-camera-left={-extent}
        shadow-camera-right={extent}
        shadow-camera-top={extent}
        shadow-camera-bottom={-extent}
        shadow-camera-near={1}
        shadow-camera-far={30}
      />
      <hemisphereLight ref={hemi} args={["#fbf5ec", "#cdbba3", 0.4]} />

      <Environment resolution={256} frames={1}>
        <color attach="background" args={["#cbbfae"]} />
        <Lightformer
          form="rect"
          intensity={3}
          color="#fff3e2"
          position={[-W / 2 - 3, 1.5, 0]}
          rotation-y={Math.PI / 2}
          scale={[3.2, 2.4, 1]}
        />
        <Lightformer form="rect" intensity={0.9} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={0.5} color="#f2e6d4" position={[0, 1.5, D / 2 + 4]} rotation-y={Math.PI} scale={[12, 3, 1]} />
      </Environment>
    </>
  );
}
