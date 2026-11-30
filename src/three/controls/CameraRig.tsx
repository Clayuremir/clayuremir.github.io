"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";

export interface Framing {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}

/** Desktop: furniture sits right of centre, leaving the left for the headline. */
const WIDE: Framing = { position: [3.35, 1.5, 4.35], target: [-0.55, 0.92, -1.25], fov: 40 };
/** Portrait phones: pulled back and centred on the sofa group. */
const TALL: Framing = { position: [1.55, 1.9, 6.3], target: [0.4, 0.42, -1.3], fov: 56 };
/** Centred, slightly wider view used for stills such as the before/after pair. */
export const SHOWCASE: Framing = { position: [2.35, 1.55, 4.7], target: [-0.15, 0.95, -1.3], fov: 46 };

export function framingFor(aspect: number): Framing {
  if (aspect >= 1.2) return WIDE;
  if (aspect <= 0.8) return TALL;
  // Tablets: blend between the two.
  const t = (aspect - 0.8) / 0.4;
  const mix = (a: number[], b: number[]) => a.map((v, i) => THREE.MathUtils.lerp(v, b[i], t)) as [number, number, number];
  return { position: mix(TALL.position, WIDE.position), target: mix(TALL.target, WIDE.target), fov: THREE.MathUtils.lerp(TALL.fov, WIDE.fov, t) };
}

interface CameraRigProps {
  /** Ease in from a wider position on mount. */
  intro?: boolean;
  /** Follow the pointer with a gentle parallax. */
  parallax?: boolean;
  /** Fixed framing; defaults to one chosen from the viewport aspect. */
  framing?: Framing;
}

/**
 * Drives the hero camera: picks a framing for the viewport, plays a short
 * dolly-in, and adds pointer parallax. Requests frames only while moving,
 * so it works with frameloop="demand".
 */
export function CameraRig({ intro = true, parallax = true, framing: fixed }: CameraRigProps) {
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);
  const framing = useMemo(
    () => fixed ?? framingFor(size.width / Math.max(size.height, 1)),
    [fixed, size.width, size.height],
  );

  const pointer = useRef({ x: 0, y: 0 });
  const lookAt = useRef(new THREE.Vector3());
  const goal = useRef(new THREE.Vector3());
  const started = useRef(false);

  // Snap (or start the intro) whenever the framing changes.
  useEffect(() => {
    const [px, py, pz] = framing.position;
    if (!started.current && intro) {
      camera.position.set(px + 1.4, py + 0.55, pz + 1.8);
    } else {
      camera.position.set(px, py, pz);
    }
    started.current = true;
    lookAt.current.set(...framing.target);
    camera.fov = framing.fov;
    camera.updateProjectionMatrix();
    camera.lookAt(lookAt.current);
    invalidate();
  }, [camera, framing, intro, invalidate]);

  useEffect(() => {
    if (!parallax) return;
    const onMove = (event: PointerEvent) => {
      pointer.current.x = (event.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (event.clientY / window.innerHeight) * 2 - 1;
      invalidate();
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [parallax, invalidate]);

  useFrame((_, delta) => {
    const [px, py, pz] = framing.position;
    goal.current.set(px + pointer.current.x * 0.32, py - pointer.current.y * 0.14, pz);
    const k = 1 - Math.exp(-2.2 * Math.min(delta, 0.1));
    camera.position.lerp(goal.current, k);
    camera.lookAt(lookAt.current);
    if (camera.position.distanceToSquared(goal.current) > 1e-7) invalidate();
  });

  return null;
}
