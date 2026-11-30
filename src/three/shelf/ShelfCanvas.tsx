"use client";

import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { shelf } from "@/lib/shelf";
import { prefersReducedMotion } from "@/lib/utils/webgl";
import { MoodProvider } from "../components/SceneMood";
import { MODEL_REGISTRY } from "../models/registry";

/** A drawn model: its group (moved by the renderer), its own camera, and eased motion state. */
interface Item {
  group: THREE.Group;
  camera: THREE.PerspectiveCamera;
  /** Model size, for scaling the float. */
  size: number;
  wall: boolean;
  phase: number;
  x: number;
  y: number;
  hover: number;
  /** 0 → 1 the first time the card comes into view: the model swings in. */
  enter: number;
  seen: boolean;
}

const items = new Map<number, Item>();
const FOV = 30;

/**
 * One fixed, transparent canvas over the page that draws every visible shelf
 * model (see lib/shelf.ts) inside its card: per model it sets the viewport to
 * the card's box, clips to what's on screen, and renders the shared scene with
 * only that model showing. The cards keep their own backdrop colour, so the
 * models sit in them exactly like the studio renders they replace.
 *
 * Motion: the model turns toward the cursor over its card, lifts a little on
 * hover, swings in the first time it's seen and (on capable devices, without
 * reduced motion) sways and floats gently. Frames are drawn only while
 * something moves: scrolling, the cursor, or those animations.
 */
export default function ShelfCanvas({ tier }: { tier: "low" | "high" }) {
  // Models are built one at a time (one every 80 ms), in the order cards came into
  // range, so building a grid of them never blocks the page in one long task.
  const [ids, setIds] = useState<number[]>([]);
  const built = useRef<number[]>([]);
  useEffect(() => {
    let timer = 0;
    const pump = () => {
      timer = 0;
      const kept = built.current.filter((id) => shelf.views.has(id));
      const pending = [...shelf.views.keys()].filter((id) => !kept.includes(id));
      const next = pending.length > 0 ? [...kept, pending[0]] : kept;
      if (next.length !== built.current.length || next.some((id, i) => id !== built.current[i])) {
        built.current = next;
        setIds(next);
      }
      if (pending.length > 1) timer = window.setTimeout(pump, 80);
    };
    const schedule = () => {
      if (!timer) timer = window.setTimeout(pump, 0);
    };
    schedule();
    const unsubscribe = shelf.subscribe(schedule);
    return () => {
      unsubscribe();
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <Canvas
      aria-hidden
      frameloop="demand"
      shadows={tier === "high" ? "percentage" : false}
      dpr={tier === "high" ? [1, 1.5] : 1}
      gl={{ alpha: true, antialias: true, powerPreference: "high-performance" }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.NeutralToneMapping;
        gl.setClearColor(0x000000, 0);
      }}
      style={{ position: "fixed", inset: 0, width: "100vw", height: "100vh", pointerEvents: "none", zIndex: 30 }}
    >
      <MoodProvider>
        <directionalLight
          position={[2.5, 5, 3.5]}
          intensity={2.4}
          castShadow={tier === "high"}
          shadow-mapSize={[1024, 1024]}
          shadow-radius={8}
          shadow-bias={-0.0003}
          shadow-camera-left={-3}
          shadow-camera-right={3}
          shadow-camera-top={3}
          shadow-camera-bottom={-3}
        />
        <hemisphereLight args={["#ffffff", "#d9cbb6", 0.6]} />
        <Environment resolution={128} frames={1} environmentIntensity={0.9}>
          <color attach="background" args={["#d8cfc2"]} />
          <Lightformer form="rect" intensity={2.4} position={[-3, 3, 2]} rotation-y={Math.PI / 3} scale={[4, 4, 1]} />
          <Lightformer form="rect" intensity={1.2} position={[3, 2, 3]} rotation-y={-Math.PI / 4} scale={[3, 3, 1]} />
          <Lightformer form="rect" intensity={0.8} position={[0, 5, 0]} rotation-x={Math.PI / 2} scale={[6, 6, 1]} />
        </Environment>
        {ids.map((id) => (
          <ShelfItem key={id} id={id} />
        ))}
        <ShelfRenderer animate={tier === "high" && !prefersReducedMotion()} />
      </MoodProvider>
    </Canvas>
  );
}

function ShelfItem({ id }: { id: number }) {
  const view = shelf.views.get(id);
  const outer = useRef<THREE.Group>(null);
  const inner = useRef<THREE.Group>(null);
  const camera = useMemo(() => new THREE.PerspectiveCamera(FOV, 1, 0.01, 100), []);
  const Model = view ? MODEL_REGISTRY[view.modelId] : undefined;
  const invalidate = useThree((state) => state.invalidate);

  // Frame the model exactly as the catalogue renders were framed (ProductStage).
  useLayoutEffect(() => {
    const group = outer.current;
    const model = inner.current;
    if (!group || !model || !view) return;
    const box = new THREE.Box3().setFromObject(model);
    const center = box.getCenter(new THREE.Vector3());
    const size = box.getSize(new THREE.Vector3());
    const radius = size.length() / 2;
    const direction = view.wall ? new THREE.Vector3(0.18, 0.05, 1) : new THREE.Vector3(0.85, 0.62, 1.15);
    const distance = (radius / Math.sin(THREE.MathUtils.degToRad(FOV / 2))) * 1.02;
    camera.position.copy(center).add(direction.normalize().multiplyScalar(distance));
    camera.near = distance / 50;
    camera.far = distance * 10;
    camera.lookAt(center);
    camera.updateProjectionMatrix();
    group.visible = false;
    items.set(id, {
      group,
      camera,
      size: size.y,
      wall: view.wall,
      phase: (id * 1.7) % (Math.PI * 2),
      x: 0,
      y: 0,
      hover: 0,
      enter: 0,
      seen: false,
    });
    invalidate();
    return () => {
      items.delete(id);
    };
  }, [camera, id, view, invalidate]);

  if (!view || !Model) return null;
  return (
    <group ref={outer} visible={false}>
      {/* The floor (or wall) that only catches the model's soft shadow. */}
      <mesh rotation={view.wall ? [0, 0, 0] : [-Math.PI / 2, 0, 0]} position={[0, 0, view.wall ? -0.001 : 0]} receiveShadow>
        <planeGeometry args={[8, 8]} />
        <shadowMaterial opacity={0.16} />
      </mesh>
      <group ref={inner}>
        <Model color={view.color} />
      </group>
    </group>
  );
}

function ShelfRenderer({ animate }: { animate: boolean }) {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);
  const invalidate = useThree((state) => state.invalidate);

  // Scrolling moves the cards under the fixed canvas: draw a frame for every scroll step.
  useEffect(() => {
    shelf.setRedraw(invalidate);
    const redraw = () => invalidate();
    window.addEventListener("scroll", redraw, { passive: true });
    window.addEventListener("resize", redraw);
    return () => {
      shelf.setRedraw(() => {});
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("resize", redraw);
    };
  }, [invalidate]);

  useFrame((state, delta) => {
    const width = state.size.width;
    const height = state.size.height;
    const time = state.clock.elapsedTime;
    const step = Math.min(delta, 0.1);
    const ease = 1 - Math.exp(-7 * step);
    let moving = false;
    let visible = 0;

    gl.autoClear = false;
    gl.setScissorTest(false);
    gl.clear(true, true, true);
    gl.setScissorTest(true);

    for (const [id, item] of items) {
      const view = shelf.views.get(id);
      if (!view) continue;
      const rect = view.el.getBoundingClientRect();
      const left = Math.max(rect.left, 0);
      const top = Math.max(rect.top, 0);
      const right = Math.min(rect.right, width);
      const bottom = Math.min(rect.bottom, height);
      if (rect.width < 2 || right <= left || bottom <= top) continue;
      visible += 1;

      // Ease toward the cursor; swing in once, the first time it's seen.
      item.x += (view.pointer.x - item.x) * ease;
      item.y += (view.pointer.y - item.y) * ease;
      item.hover += (view.pointer.hover - item.hover) * ease;
      item.enter += (1 - item.enter) * (1 - Math.exp(-2.6 * step));
      const sway = animate ? Math.sin(time * 0.6 + item.phase) * (item.wall ? 0.05 : 0.16) * (1 - item.hover) : 0;
      const bob = animate ? Math.sin(time * 1.1 + item.phase) * item.size * 0.012 : 0;
      const turn = item.wall ? 0.5 : 0.9;
      item.group.rotation.y = sway + item.x * turn - (1 - item.enter) * 1.1;
      item.group.rotation.x = item.y * (item.wall ? 0.25 : 0.12);
      item.group.position.y = bob + item.hover * item.size * 0.03;
      item.group.scale.setScalar((0.82 + 0.18 * item.enter) * (1 + item.hover * 0.04));
      if (
        Math.abs(view.pointer.x - item.x) + Math.abs(view.pointer.y - item.y) + Math.abs(view.pointer.hover - item.hover) > 1e-3 ||
        item.enter < 0.998
      ) {
        moving = true;
      }

      item.camera.aspect = rect.width / rect.height;
      item.camera.updateProjectionMatrix();
      gl.setViewport(rect.left, height - rect.bottom, rect.width, rect.height);
      gl.setScissor(left, height - bottom, right - left, bottom - top);
      item.group.visible = true;
      gl.render(scene, item.camera);
      item.group.visible = false;

      if (!item.seen) {
        item.seen = true;
        view.onLive?.();
      }
    }

    gl.setScissorTest(false);
    // Keep drawing while anything is still easing, or swaying on screen.
    if (moving || (animate && visible > 0)) invalidate();
  }, 1);

  return null;
}
