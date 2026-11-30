"use client";

import { useEffect } from "react";
import * as THREE from "three";
import { Canvas, useThree } from "@react-three/fiber";
import type { HeroLightMode } from "@/types";
import { MoodProvider } from "../components/SceneMood";
import { RoomShell, type RoomFinish } from "../components/RoomShell";
import { LightingRig } from "../components/LightingRig";
import { CameraRig, type Framing } from "../controls/CameraRig";
import { HotspotProjector, type HotspotAnchor, type HotspotRegistry } from "../controls/HotspotProjector";
import { Sofa } from "../models/Sofa";
import { LoungeChair } from "../models/LoungeChair";
import { CoffeeTable, SideTable } from "../models/Tables";
import { FloorLamp } from "../models/FloorLamp";
import { OliveTree } from "../models/OliveTree";
import { MovingBoxes, Rug, WallArtPair } from "../models/Decor";
import { ReadySignal } from "../components/ReadySignal";
import { AdaptiveResolution } from "../components/AdaptiveResolution";

type V3 = [number, number, number];

/** Where furniture sits in the hero room (metres, floor-level origins). */
export const HERO_LAYOUT: Record<string, { position: V3; rotationY?: number }> = {
  sofa: { position: [0.35, 0, -2.3] },
  coffeeTable: { position: [0.35, 0, -0.95] },
  rug: { position: [0.35, 0, -1.05] },
  chair: { position: [2.2, 0, -0.5], rotationY: -1.86 },
  sideTable: { position: [1.86, 0, -2.42] },
  floorLamp: { position: [-1.18, 0, -2.42] },
  olive: { position: [-2.95, 0, -2.3] },
  art: { position: [0.35, 1.62, -2.8] },
};

export interface HeroSceneProps {
  /** Sofa upholstery colour. */
  fabric: string;
  mode: HeroLightMode;
  finish?: RoomFinish;
  tier?: "low" | "high";
  /** Gentle pointer parallax. Off for reduced motion and stills. */
  parallax?: boolean;
  /** Dolly in from a wider shot on mount (off when a matching poster is shown underneath). */
  intro?: boolean;
  /** Pause rendering entirely when false (e.g. scrolled out of view). */
  active?: boolean;
  hotspots?: { anchors: HotspotAnchor[]; registry: HotspotRegistry };
  onReady?: () => void;
  /** Keep the drawing buffer so screenshots of the canvas work (render rig). */
  preserveDrawingBuffer?: boolean;
  /** Override the automatic, aspect-based camera framing. */
  framing?: Framing;
}

export default function HeroScene({
  fabric,
  mode,
  finish = "styled",
  tier = "high",
  parallax = true,
  intro = false,
  active = true,
  hotspots,
  onReady,
  preserveDrawingBuffer = false,
  framing,
}: HeroSceneProps) {
  const styled = finish === "styled";

  return (
    <Canvas
      shadows="percentage"
      frameloop={active ? "demand" : "never"}
      dpr={tier === "high" ? [1, 1.75] : 1}
      camera={{ fov: 40, near: 0.1, far: 40, position: [3.35, 1.5, 4.35] }}
      gl={{ antialias: true, powerPreference: "high-performance", preserveDrawingBuffer }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
      }}
      aria-hidden
    >
      <MoodProvider initialEvening={mode === "evening" ? 1 : 0}>
        <ResumeOnActive active={active} />
        <LightingRig mode={mode} finish={finish} shadowMapSize={tier === "high" ? 2048 : 1024} />
        <CameraRig intro={intro} parallax={parallax} framing={framing} />
        <RoomShell finish={finish} />

        {styled ? (
          <>
            <Rug position={HERO_LAYOUT.rug.position} />
            <Sofa color={fabric} position={HERO_LAYOUT.sofa.position} />
            <CoffeeTable position={HERO_LAYOUT.coffeeTable.position} />
            <LoungeChair position={HERO_LAYOUT.chair.position} rotation={[0, HERO_LAYOUT.chair.rotationY ?? 0, 0]} />
            <SideTable position={HERO_LAYOUT.sideTable.position} />
            <FloorLamp position={HERO_LAYOUT.floorLamp.position} />
            <OliveTree position={HERO_LAYOUT.olive.position} />
            <WallArtPair position={HERO_LAYOUT.art.position} />
          </>
        ) : (
          <MovingBoxes position={[1.4, 0, -2.2]} />
        )}

        {hotspots && <HotspotProjector anchors={hotspots.anchors} registry={hotspots.registry} />}
        {onReady && <ReadySignal onReady={onReady} />}
        {/* Not for the still-render rig, which needs a fixed resolution. */}
        {!preserveDrawingBuffer && <AdaptiveResolution max={tier === "high" ? 1.75 : 1} min={tier === "high" ? 1 : 0.8} />}
      </MoodProvider>
    </Canvas>
  );
}

/** Request a frame when rendering resumes after being paused. */
function ResumeOnActive({ active }: { active: boolean }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    if (active) invalidate();
  }, [active, invalidate]);
  return null;
}

