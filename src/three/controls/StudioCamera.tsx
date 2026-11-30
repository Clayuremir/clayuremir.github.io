"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { RoomConfig } from "@/types";
import { presetPose, type CameraPose } from "@/lib/studio/cameraPresets";
import { useStudioStore } from "@/store/studioStore";
import { viewState } from "@/lib/studio/viewState";

interface Tween {
  fromTarget: THREE.Vector3;
  toTarget: THREE.Vector3;
  from: THREE.Spherical;
  to: THREE.Spherical;
  fromFov: number;
  toFov: number;
  elapsed: number;
  duration: number;
}

const MIN_DISTANCE = 0.6;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

/**
 * Orbit controls for the studio plus a "camera director" that answers
 * commands from the UI (presets, focus on a piece, zoom) with smooth
 * transitions. Transitions travel along an arc around the target, not a
 * straight line, so the camera swings around the room instead of cutting
 * through it. Panning is kept inside the room.
 */
export function StudioCamera({ room, objects }: { room: RoomConfig; objects: Map<string, THREE.Object3D> }) {
  const controls = useRef<OrbitControlsImpl>(null);
  const camera = useThree((state) => state.camera) as THREE.PerspectiveCamera;
  const size = useThree((state) => state.size);
  const invalidate = useThree((state) => state.invalidate);

  const command = useStudioStore((state) => state.cameraCommand);
  const activePreset = useStudioStore((state) => state.activePreset);
  const previewing = useStudioStore((state) => state.previewing);
  const markCameraMoved = useStudioStore((state) => state.markCameraMoved);

  const tween = useRef<Tween | null>(null);
  const scratch = useMemo(() => ({ target: new THREE.Vector3(), offset: new THREE.Vector3(), box: new THREE.Box3() }), []);
  const span = Math.max(room.width, room.depth);
  // Generous enough for the portrait "top" preset on phones.
  const maxDistance = span * 5;
  const aspect = size.width / Math.max(size.height, 1);

  /** Start a transition from the current view to `pose`. */
  const flyTo = useCallback(
    (pose: CameraPose, duration = 1.15) => {
      const c = controls.current;
      if (!c) return;
      const toTarget = new THREE.Vector3(...pose.target);
      const toOffset = new THREE.Vector3(...pose.position).sub(toTarget);
      const fromOffset = camera.position.clone().sub(c.target);
      const from = new THREE.Spherical().setFromVector3(fromOffset);
      const to = new THREE.Spherical().setFromVector3(toOffset);
      // Take the short way round.
      let dTheta = to.theta - from.theta;
      if (dTheta > Math.PI) dTheta -= Math.PI * 2;
      if (dTheta < -Math.PI) dTheta += Math.PI * 2;
      to.theta = from.theta + dTheta;
      tween.current = {
        fromTarget: c.target.clone(),
        toTarget,
        from,
        to,
        fromFov: camera.fov,
        toFov: pose.fov ?? camera.fov,
        elapsed: 0,
        duration,
      };
      c.enabled = false;
      invalidate();
    },
    [camera, invalidate],
  );

  // First view: swing in from a wide establishing shot.
  const introduced = useRef(false);
  useEffect(() => {
    const c = controls.current;
    if (introduced.current || !c) return;
    introduced.current = true;
    const pose = presetPose("3d", room, aspect);
    const target = new THREE.Vector3(...pose.target);
    const start = new THREE.Vector3(...pose.position).sub(target).multiplyScalar(1.55);
    start.applyAxisAngle(new THREE.Vector3(0, 1, 0), -0.7);
    c.target.copy(target);
    camera.position.copy(target).add(start);
    camera.lookAt(target);
    flyTo(pose, 1.8);
  }, [room, aspect, camera, flyTo]);

  // Commands from the UI.
  const lastCommand = useRef(0);
  useEffect(() => {
    const c = controls.current;
    if (!command || !c || command.id === lastCommand.current) return;
    lastCommand.current = command.id;

    if (command.type === "preset") {
      flyTo(presetPose(command.preset, room, aspect), command.instant ? 0.001 : 1.15);
      return;
    }

    if (command.type === "zoom") {
      const offset = camera.position.clone().sub(c.target);
      const distance = THREE.MathUtils.clamp(offset.length() * command.factor, MIN_DISTANCE, maxDistance);
      offset.setLength(distance);
      flyTo({ target: c.target.toArray(), position: c.target.clone().add(offset).toArray() }, 0.45);
      return;
    }

    // Focus: frame the piece from the current viewing direction, never from below.
    const object = objects.get(command.uid);
    if (!object) return;
    scratch.box.setFromObject(object);
    const center = scratch.box.getCenter(new THREE.Vector3());
    const radius = scratch.box.getSize(new THREE.Vector3()).length() / 2;
    const direction = camera.position.clone().sub(c.target).normalize();
    const spherical = new THREE.Spherical().setFromVector3(direction);
    spherical.phi = THREE.MathUtils.clamp(spherical.phi, 0.55, 1.2);
    spherical.radius = THREE.MathUtils.clamp(radius * 3.2, 1.4, maxDistance);
    const position = new THREE.Vector3().setFromSpherical(spherical).add(center);
    flyTo({ target: center.toArray(), position: position.toArray() }, 1.0);
  }, [command, room, aspect, camera, objects, flyTo, maxDistance, scratch]);

  // When the room is resized while resting on a preset, re-frame it.
  const roomKey = `${room.width}|${room.depth}|${room.height}`;
  const lastRoomKey = useRef(roomKey);
  useEffect(() => {
    if (roomKey === lastRoomKey.current) return;
    lastRoomKey.current = roomKey;
    if (activePreset) flyTo(presetPose(activePreset, room, aspect), 0.6);
    else invalidate();
  }, [roomKey, activePreset, room, aspect, flyTo, invalidate]);

  // Preview mode: a slow turntable.
  useEffect(() => {
    invalidate();
  }, [previewing, invalidate]);

  /** Keep the orbit target inside the room; move the camera with it so the view doesn't jump. */
  const clampTarget = useCallback(() => {
    const c = controls.current;
    if (!c || tween.current) return;
    const t = c.target;
    scratch.target.set(
      THREE.MathUtils.clamp(t.x, -room.width / 2, room.width / 2),
      THREE.MathUtils.clamp(t.y, 0, room.height),
      THREE.MathUtils.clamp(t.z, -room.depth / 2, room.depth / 2),
    );
    if (!scratch.target.equals(t)) {
      scratch.offset.subVectors(scratch.target, t);
      t.add(scratch.offset);
      camera.position.add(scratch.offset);
    }
  }, [camera, room, scratch]);

  useFrame((_, delta) => {
    const t = tween.current;
    const c = controls.current;
    if (c) viewState.azimuth = Math.atan2(camera.position.x - c.target.x, camera.position.z - c.target.z);
    if (!t || !c) return;
    t.elapsed += Math.min(delta, 0.05);
    const k = easeInOutCubic(Math.min(1, t.elapsed / t.duration));
    c.target.lerpVectors(t.fromTarget, t.toTarget, k);
    const s = new THREE.Spherical(
      THREE.MathUtils.lerp(t.from.radius, t.to.radius, k),
      THREE.MathUtils.lerp(t.from.phi, t.to.phi, k),
      THREE.MathUtils.lerp(t.from.theta, t.to.theta, k),
    );
    camera.position.setFromSpherical(s).add(c.target);
    camera.lookAt(c.target);
    if (t.fromFov !== t.toFov) {
      camera.fov = THREE.MathUtils.lerp(t.fromFov, t.toFov, k);
      camera.updateProjectionMatrix();
    }
    if (k >= 1) {
      tween.current = null;
      c.enabled = true;
      c.update();
    }
    invalidate();
  });

  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      dampingFactor={0.09}
      rotateSpeed={0.7}
      zoomSpeed={0.9}
      panSpeed={0.8}
      screenSpacePanning
      minDistance={MIN_DISTANCE}
      maxDistance={maxDistance}
      minPolarAngle={0}
      maxPolarAngle={Math.PI * 0.495}
      autoRotate={previewing}
      autoRotateSpeed={0.55}
      onStart={() => {
        tween.current = null;
        markCameraMoved();
      }}
      onChange={clampTarget}
    />
  );
}
