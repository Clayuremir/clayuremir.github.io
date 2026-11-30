"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame, useThree, type ThreeEvent } from "@react-three/fiber";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import type { LayoutItem, RoomConfig, WallSide } from "@/types";
import { getFurniture } from "@/lib/data/furniture";
import {
  ROTATION_STEP,
  WALL_HANG_HEIGHT,
  alongWall,
  constrainFloor,
  constrainWall,
  footprint,
  halfExtents,
  placementOf,
  wallPoint,
} from "@/lib/studio/placement";
import { useStudioStore } from "@/store/studioStore";
import { MODEL_REGISTRY } from "../models/registry";
import { SelectionMarker } from "./SelectionMarker";

type WallState = Record<WallSide, boolean>;

interface FurnitureLayerProps {
  room: RoomConfig;
  layout: LayoutItem[];
  /** Filled with each placed piece's root object, for camera focus and labels. */
  objects: Map<string, THREE.Object3D>;
  /** Which walls are currently drawn (cut-away walls hide the art hung on them). */
  wallState: WallState;
}

type Interaction =
  | { kind: "move"; uid: string; offset: THREE.Vector2; plane: THREE.Plane; last: { x: number; z: number } | null }
  | { kind: "wall"; uid: string; offset: THREE.Vector2; plane: THREE.Plane; last: { along: number; y: number } | null }
  | { kind: "rotate"; uid: string; center: THREE.Vector3; plane: THREE.Plane; last: number | null };

interface Pending {
  interaction: Interaction;
  start: { x: number; y: number };
  moved: boolean;
}

const DRAG_THRESHOLD = 4;

/** True when the nearest hit of this pointer event belongs to `group` (not something in front of it). */
function isFrontmost(event: ThreeEvent<PointerEvent>, group: THREE.Object3D | null) {
  let object: THREE.Object3D | null = event.intersections[0]?.object ?? null;
  while (object) {
    if (object === group) return true;
    object = object.parent;
  }
  return false;
}

/**
 * Places every layout item and handles direct manipulation:
 *  - click selects (double-click flies the camera to the piece);
 *  - dragging the selected piece moves it on the floor — or along its wall for
 *    wall pieces — with 5 cm snapping and magnetic walls (hold Shift for free);
 *  - the handle in front of a selected piece rotates it in 15° steps.
 * During a drag the object is moved directly (no React renders); the store is
 * updated once, on release.
 */
export function FurnitureLayer({ room, layout, objects, wallState }: FurnitureLayerProps) {
  const camera = useThree((state) => state.camera);
  const gl = useThree((state) => state.gl);
  const controls = useThree((state) => state.controls) as OrbitControlsImpl | null;
  const invalidate = useThree((state) => state.invalidate);
  const selectedUid = useStudioStore((state) => state.selectedUid);
  const hoveredUid = useStudioStore((state) => state.hoveredUid);
  const pending = useRef<Pending | null>(null);
  const raycaster = useMemo(() => new THREE.Raycaster(), []);
  const ndc = useMemo(() => new THREE.Vector2(), []);
  const hit = useMemo(() => new THREE.Vector3(), []);

  /** Intersect the pointer ray with the interaction's plane. */
  const pointerHit = useCallback(
    (clientX: number, clientY: number, plane: THREE.Plane) => {
      const rect = gl.domElement.getBoundingClientRect();
      ndc.set(((clientX - rect.left) / rect.width) * 2 - 1, -((clientY - rect.top) / rect.height) * 2 + 1);
      raycaster.setFromCamera(ndc, camera);
      return raycaster.ray.intersectPlane(plane, hit);
    },
    [camera, gl, raycaster, ndc, hit],
  );

  const onMove = useCallback(
    (event: PointerEvent) => {
      const p = pending.current;
      if (!p) return;
      if (!p.moved) {
        if (Math.hypot(event.clientX - p.start.x, event.clientY - p.start.y) < DRAG_THRESHOLD) return;
        p.moved = true;
        useStudioStore.getState().setDragging(true);
        document.body.style.cursor = p.interaction.kind === "rotate" ? "grabbing" : "move";
      }
      const i = p.interaction;
      const point = pointerHit(event.clientX, event.clientY, i.plane);
      const object = objects.get(i.uid);
      const item = useStudioStore.getState().layout.find((entry) => entry.uid === i.uid);
      const product = item && getFurniture(item.furnitureId);
      if (!point || !object || !item || !product) return;
      const size = footprint(product, item.scale ?? 1);
      const snap = !event.shiftKey;

      if (i.kind === "move") {
        const e = halfExtents(size.w, size.d, item.rotationY ?? 0);
        const c = constrainFloor(point.x + i.offset.x, point.z + i.offset.y, e, room, { snap });
        object.position.x = c.x;
        object.position.z = c.z;
        i.last = c;
      } else if (i.kind === "wall" && item.wall) {
        const along = alongWall(item.wall, point.x, point.z) + i.offset.x;
        const c = constrainWall(along, point.y + i.offset.y, size, item.wall, room, snap);
        object.position.set(...wallPoint(item.wall, c.along, c.y, room));
        i.last = c;
      } else if (i.kind === "rotate") {
        let angle = Math.atan2(point.x - i.center.x, point.z - i.center.z);
        if (snap) angle = Math.round(angle / ROTATION_STEP) * ROTATION_STEP;
        object.rotation.y = angle;
        i.last = angle;
      }
      invalidate();
    },
    [objects, pointerHit, room, invalidate],
  );

  const onUp = useCallback(
    (event: PointerEvent) => {
      const p = pending.current;
      pending.current = null;
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
      if (controls) controls.enabled = true;
      document.body.style.cursor = "";
      const store = useStudioStore.getState();
      store.setDragging(false);
      if (!p || !p.moved) return;
      const i = p.interaction;
      const snap = !event.shiftKey;
      if (i.kind === "move" && i.last) store.moveItem(i.uid, i.last.x, i.last.z, snap);
      if (i.kind === "wall" && i.last) store.moveWallItem(i.uid, i.last.along, i.last.y, false);
      if (i.kind === "rotate" && i.last !== null) store.setRotation(i.uid, i.last);
    },
    [controls, onMove],
  );

  useEffect(
    () => () => {
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onUp);
      window.removeEventListener("pointercancel", onUp);
    },
    [onMove, onUp],
  );

  const begin = useCallback(
    (interaction: Interaction, event: ThreeEvent<PointerEvent>) => {
      if (controls) controls.enabled = false;
      pending.current = { interaction, start: { x: event.nativeEvent.clientX, y: event.nativeEvent.clientY }, moved: false };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [controls, onMove, onUp],
  );

  /** Start moving the selected piece. */
  const beginMove = useCallback(
    (item: LayoutItem, event: ThreeEvent<PointerEvent>) => {
      const object = objects.get(item.uid);
      if (!object) return;
      if (item.wall) {
        const normal = new THREE.Vector3(Math.sin(object.rotation.y), 0, Math.cos(object.rotation.y));
        const plane = new THREE.Plane().setFromNormalAndCoplanarPoint(normal, object.position);
        const point = event.ray.intersectPlane(plane, new THREE.Vector3());
        if (!point) return;
        const along = item.along ?? 0;
        const offset = new THREE.Vector2(along - alongWall(item.wall, point.x, point.z), (item.y ?? WALL_HANG_HEIGHT) - point.y);
        begin({ kind: "wall", uid: item.uid, offset, plane, last: null }, event);
        return;
      }
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const point = event.ray.intersectPlane(plane, new THREE.Vector3());
      if (!point) return;
      const offset = new THREE.Vector2(object.position.x - point.x, object.position.z - point.z);
      begin({ kind: "move", uid: item.uid, offset, plane, last: null }, event);
    },
    [objects, begin],
  );

  const beginRotate = useCallback(
    (item: LayoutItem, event: ThreeEvent<PointerEvent>) => {
      const object = objects.get(item.uid);
      if (!object) return;
      const plane = new THREE.Plane(new THREE.Vector3(0, 1, 0), -0.02);
      begin({ kind: "rotate", uid: item.uid, center: object.position.clone(), plane, last: null }, event);
    },
    [objects, begin],
  );

  return (
    <group>
      {layout.map((item) => (
        <PlacedPiece
          key={item.uid}
          item={item}
          room={room}
          objects={objects}
          wallState={wallState}
          selected={selectedUid === item.uid}
          hovered={hoveredUid === item.uid}
          onMoveStart={beginMove}
          onRotateStart={beginRotate}
        />
      ))}
    </group>
  );
}

interface PlacedPieceProps {
  item: LayoutItem;
  room: RoomConfig;
  objects: Map<string, THREE.Object3D>;
  wallState: WallState;
  selected: boolean;
  hovered: boolean;
  onMoveStart: (item: LayoutItem, event: ThreeEvent<PointerEvent>) => void;
  onRotateStart: (item: LayoutItem, event: ThreeEvent<PointerEvent>) => void;
}

function PlacedPiece({ item, room, objects, wallState, selected, hovered, onMoveStart, onRotateStart }: PlacedPieceProps) {
  const group = useRef<THREE.Group>(null);
  const product = getFurniture(item.furnitureId);
  const Model = product ? MODEL_REGISTRY[product.modelId] : undefined;

  // Art follows its wall: when the wall is cut away, so is the art.
  useFrame(() => {
    if (item.wall && group.current) group.current.visible = wallState[item.wall];
  });

  if (!product || !Model) return null;
  const { position, rotationY } = placementOf(item, product, room);
  const scale = item.scale ?? 1;
  const size = footprint(product, scale);

  return (
    <group
      ref={(object) => {
        group.current = object;
        if (object) objects.set(item.uid, object);
        else objects.delete(item.uid);
      }}
      position={position}
      rotation={[0, rotationY, 0]}
      onPointerEnter={() => {
        useStudioStore.getState().setHovered(item.uid);
        if (!useStudioStore.getState().dragging) document.body.style.cursor = selected ? "move" : "pointer";
      }}
      onPointerLeave={() => {
        const store = useStudioStore.getState();
        if (store.hoveredUid === item.uid) store.setHovered(null);
        if (!store.dragging) document.body.style.cursor = "";
      }}
      onClick={(event) => {
        if (event.delta > DRAG_THRESHOLD) return;
        event.stopPropagation();
        useStudioStore.getState().select(item.uid);
      }}
      onDoubleClick={(event) => {
        event.stopPropagation();
        useStudioStore.getState().focusItem(item.uid);
      }}
      onPointerDown={(event) => {
        if (!selected || event.button !== 0 || !isFrontmost(event, group.current)) return;
        event.stopPropagation();
        onMoveStart(item, event);
      }}
    >
      <group scale={scale}>
        <Model color={item.color ?? product.colors[0].hex} />
      </group>
      {(selected || hovered) && (
        <SelectionMarker
          width={size.w}
          depth={size.d}
          height={size.h}
          wall={Boolean(item.wall)}
          selected={selected}
          onRotateStart={(event) => {
            if (event.button !== 0) return;
            event.stopPropagation();
            onRotateStart(item, event);
          }}
        />
      )}
    </group>
  );
}
