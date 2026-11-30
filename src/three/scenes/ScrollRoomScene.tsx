"use client";

import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { getFurniture } from "@/lib/data/furniture";
import { PIECES, STORY, clamp01, phase, type PieceMotion, type StoryProgress } from "@/lib/homepage/roomStory";
import { MoodProvider } from "../components/SceneMood";
import { RoomShell, type RoomBuild } from "../components/RoomShell";
import { LightingRig } from "../components/LightingRig";
import { ReadySignal } from "../components/ReadySignal";
import { AdaptiveResolution } from "../components/AdaptiveResolution";
import { SHOWCASE, type Framing } from "../controls/CameraRig";
import { Sofa } from "../models/Sofa";
import { LoungeChair } from "../models/LoungeChair";
import { CoffeeTable, SideTable } from "../models/Tables";
import { FloorLamp } from "../models/FloorLamp";
import { OliveTree } from "../models/OliveTree";
import { MovingBoxes, Rug, WallArtPair } from "../models/Decor";
import { HERO_LAYOUT } from "./HeroScene";

type V3 = [number, number, number];

/** Starts exactly where the "before" render was taken, so the poster underneath matches the first frame. */
const START: Framing = SHOWCASE;
/** Ends lower, closer and swung to the left: the parallax shows it really is a 3D room. */
const END: Framing = { position: [1.15, 1.22, 4.25], target: [0.25, 0.82, -1.35], fov: 44 };

const FABRIC = getFurniture("sorrento-sofa")?.colors[0]?.hex ?? "#d8ccb9";

const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;
const easeOutBack = (t: number) => 1 + 2.2 * (t - 1) ** 3 + 1.2 * (t - 1) ** 2;
const smooth = (t: number) => t * t * (3 - 2 * t);

export interface ScrollRoomSceneProps {
  progress: StoryProgress;
  tier: "low" | "high";
  /** Reduced motion: pieces appear in place and the camera stays put. */
  still: boolean;
  onReady: () => void;
}

/**
 * The homepage's scroll-driven room: the hero living room built up as the
 * visitor scrolls through "How it works" — boxes cleared, oak floor laid,
 * walls painted, furniture dropped in piece by piece, then lit for the
 * evening, while the camera eases round the room. Everything is a pure
 * function of scroll progress, so scrolling back up plays it in reverse.
 * Renders only when the progress changes (frameloop "demand").
 */
export default function ScrollRoomScene({ progress, tier, still, onReady }: ScrollRoomSceneProps) {
  const [evening, setEvening] = useState(false);
  useEffect(() => {
    const check = () => setEvening(progress.value >= STORY.lights);
    check();
    progress.listeners.add(check);
    return () => {
      progress.listeners.delete(check);
    };
  }, [progress]);

  // The room shell reads its fit-out from the same scroll progress.
  const build = useMemo<RoomBuild>(
    () => ({
      get value() {
        return phase(progress.value, STORY.room);
      },
    }),
    [progress],
  );

  return (
    <Canvas
      shadows="percentage"
      frameloop="demand"
      dpr={tier === "high" ? [1, 1.75] : 1}
      camera={{ fov: START.fov, near: 0.1, far: 40, position: START.position }}
      gl={{ antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.toneMappingExposure = 1;
        gl.localClippingEnabled = true;
      }}
      aria-hidden
    >
      <MoodProvider>
        <RedrawOnScroll progress={progress} />
        <LightingRig mode={evening ? "evening" : "day"} shadowMapSize={tier === "high" ? 2048 : 1024} />
        <ScrollCamera progress={progress} still={still} />
        <RoomShell build={build} />

        <PackAway position={[1.4, 0, -2.2]} progress={progress} still={still}>
          <MovingBoxes />
        </PackAway>

        {PIECES.map((piece) => {
          const layout = HERO_LAYOUT[piece.key];
          return (
            <Piece key={piece.key} at={piece.at} motion={piece.motion} position={layout.position} progress={progress} still={still}>
              {renderModel(piece.key, layout.rotationY)}
            </Piece>
          );
        })}

        <ReadySignal onReady={onReady} />
        <AdaptiveResolution max={tier === "high" ? 1.75 : 1} min={tier === "high" ? 1 : 0.8} />
      </MoodProvider>
    </Canvas>
  );
}

function renderModel(key: (typeof PIECES)[number]["key"], rotationY = 0): ReactNode {
  const rotation: V3 = [0, rotationY, 0];
  switch (key) {
    case "rug":
      return <Rug />;
    case "sofa":
      return <Sofa color={FABRIC} />;
    case "coffeeTable":
      return <CoffeeTable />;
    case "chair":
      return <LoungeChair rotation={rotation} />;
    case "sideTable":
      return <SideTable />;
    case "floorLamp":
      return <FloorLamp />;
    case "olive":
      return <OliveTree />;
    case "art":
      return <WallArtPair />;
  }
}

/** Ask for a frame whenever the scroll progress moves. */
function RedrawOnScroll({ progress }: { progress: StoryProgress }) {
  const invalidate = useThree((state) => state.invalidate);
  useEffect(() => {
    const redraw = () => invalidate();
    progress.listeners.add(redraw);
    return () => {
      progress.listeners.delete(redraw);
    };
  }, [progress, invalidate]);
  return null;
}

/** Eases from the "before" camera to a closer, lower view as the story plays. */
function ScrollCamera({ progress, still }: { progress: StoryProgress; still: boolean }) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const from = useMemo(() => ({ position: new THREE.Vector3(...START.position), target: new THREE.Vector3(...START.target) }), []);
  const to = useMemo(() => ({ position: new THREE.Vector3(...END.position), target: new THREE.Vector3(...END.target) }), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const lastFov = useRef(0);

  useFrame(() => {
    const t = still ? 0 : smooth(clamp01((progress.value - 0.06) / 0.9));
    camera.position.lerpVectors(from.position, to.position, t);
    target.lerpVectors(from.target, to.target, t);
    const fov = THREE.MathUtils.lerp(START.fov, END.fov, t);
    if (Math.abs(fov - lastFov.current) > 1e-4) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
      lastFov.current = fov;
    }
    camera.lookAt(target);
  });
  return null;
}

interface PieceProps {
  at: number;
  motion: PieceMotion;
  position: V3;
  progress: StoryProgress;
  still: boolean;
  children: ReactNode;
}

/** One piece of furniture arriving at its moment in the story. */
function Piece({ at, motion, position, progress, still, children }: PieceProps) {
  const ref = useRef<THREE.Group>(null);

  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const raw = (progress.value - at) / STORY.drop;
    const t = still ? (raw > 0 ? 1 : 0) : clamp01(raw);
    group.visible = t > 0;
    if (!group.visible) return;
    const e = easeOutCubic(t);
    group.position.set(position[0], position[1], position[2]);
    group.scale.set(1, 1, 1);
    if (motion === "drop") group.position.y += (1 - e) * 1.5;
    if (motion === "hang") group.position.y += (1 - e) * 0.45;
    if (motion === "unroll") group.scale.x = Math.max(e, 0.001);
    if (motion === "grow") group.scale.setScalar(Math.max(easeOutBack(t), 0.001));
  });

  return (
    <group ref={ref} position={position} visible={false}>
      {children}
    </group>
  );
}

/** The moving boxes shrink away (where they stand) as the fit-out begins. */
function PackAway({ position, progress, still, children }: { position: V3; progress: StoryProgress; still: boolean; children: ReactNode }) {
  const ref = useRef<THREE.Group>(null);
  useFrame(() => {
    const group = ref.current;
    if (!group) return;
    const t = phase(progress.value, STORY.boxes);
    const left = still ? (t < 1 ? 1 : 0) : 1 - easeOutCubic(t);
    group.visible = left > 0.001;
    group.scale.setScalar(Math.max(left, 0.001));
  });
  return (
    <group ref={ref} position={position}>
      {children}
    </group>
  );
}
