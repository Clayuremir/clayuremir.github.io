"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import { Html } from "@react-three/drei";
import { useThree } from "@react-three/fiber";
import { getFurniture } from "@/lib/data/furniture";
import { useStudioStore } from "@/store/studioStore";

/** Small label floating above the piece under the pointer (hidden for the selected piece and while dragging). */
export function HoverLabel({ objects }: { objects: Map<string, THREE.Object3D> }) {
  const hoveredUid = useStudioStore((state) => state.hoveredUid);
  const selectedUid = useStudioStore((state) => state.selectedUid);
  const dragging = useStudioStore((state) => state.dragging);
  const layout = useStudioStore((state) => state.layout);
  const invalidate = useThree((state) => state.invalidate);

  const anchor = useMemo(() => {
    if (!hoveredUid) return null;
    const object = objects.get(hoveredUid);
    if (!object) return null;
    const box = new THREE.Box3().setFromObject(object);
    const center = box.getCenter(new THREE.Vector3());
    return new THREE.Vector3(center.x, box.max.y + 0.12, center.z);
    // `layout` changes when pieces move, so the anchor follows them.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hoveredUid, objects, layout]);

  useEffect(() => {
    invalidate();
  }, [anchor, invalidate]);

  if (!anchor || !hoveredUid || hoveredUid === selectedUid || dragging) return null;
  const item = layout.find((entry) => entry.uid === hoveredUid);
  const product = item && getFurniture(item.furnitureId);
  if (!product) return null;

  return (
    <Html position={anchor} center zIndexRange={[30, 0]} pointerEvents="none">
      <div className="pointer-events-none w-max -translate-y-1/2 rounded-full border border-white/70 bg-ivory/90 px-3 py-1.5 font-sans text-[12px] font-semibold text-ink shadow-soft backdrop-blur-md">
        {product.name}
        <span className="ml-1.5 font-normal text-stone">· click to select</span>
      </div>
    </Html>
  );
}
