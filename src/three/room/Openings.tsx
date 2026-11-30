"use client";

import { useEffect, useMemo } from "react";
import * as THREE from "three";
import type { Opening } from "@/lib/studio/room";

/** Materials a wall hands to its openings so they ghost together with it. */
export interface OpeningMaterials {
  trim: THREE.Material;
  steel: THREE.Material;
  door: THREE.Material;
  brass: THREE.Material;
  sheer: THREE.Material;
  view: THREE.Material;
}

interface OpeningProps {
  opening: Opening;
  thickness: number;
  materials: OpeningMaterials;
}

/** A square steel section between two (x, y) points in the wall plane. */
function Bar({ from, to, size, material }: { from: [number, number]; to: [number, number]; size: number; material: THREE.Material }) {
  const horizontal = from[1] === to[1];
  const length = (horizontal ? Math.abs(to[0] - from[0]) : Math.abs(to[1] - from[1])) + size;
  return (
    <mesh position={[(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, 0]} material={material} castShadow>
      <boxGeometry args={[horizontal ? length : size, horizontal ? size : length, 0.05]} />
    </mesh>
  );
}

/**
 * Steel-framed window in wall-local coordinates (x along the wall, y up,
 * +z into the room). Includes the frame grid, an inner sill and the view
 * outside. The view plane is tagged so the wall can hide it from above.
 */
export function WindowUnit({ opening, thickness, materials, viewRef }: OpeningProps & { viewRef: (m: THREE.Mesh | null) => void }) {
  const { offset, width, sill, top } = opening;
  const x0 = offset - width / 2;
  const x1 = offset + width / 2;
  const panes = Math.max(2, Math.round(width / 0.95));
  const transom = top - sill > 1.6 ? top - 0.5 : null;

  return (
    <group>
      <group position={[0, 0, -thickness / 2]}>
        <Bar from={[x0, sill]} to={[x1, sill]} size={0.045} material={materials.steel} />
        <Bar from={[x0, top]} to={[x1, top]} size={0.045} material={materials.steel} />
        <Bar from={[x0, sill]} to={[x0, top]} size={0.045} material={materials.steel} />
        <Bar from={[x1, sill]} to={[x1, top]} size={0.045} material={materials.steel} />
        {Array.from({ length: panes - 1 }, (_, i) => {
          const x = x0 + (width * (i + 1)) / panes;
          return <Bar key={i} from={[x, sill]} to={[x, top]} size={0.028} material={materials.steel} />;
        })}
        {transom !== null && <Bar from={[x0, transom]} to={[x1, transom]} size={0.028} material={materials.steel} />}
      </group>

      {/* Inner sill */}
      <mesh position={[offset, sill - 0.015, (-thickness / 2 + 0.05) / 2]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[width + 0.06, 0.03, thickness / 2 + 0.05]} />
      </mesh>

      {/* What you see through the glass. Kept just outside the wall and only a
          little larger than the opening, so from outside the room it stays
          hidden behind the wall instead of floating past its corners. */}
      <mesh
        ref={viewRef}
        position={[offset, (sill - 0.3 + top + 0.08) / 2, -thickness - 0.15]}
        material={materials.view}
      >
        <planeGeometry args={[width + 1.4, top - sill + 0.38]} />
      </mesh>
    </group>
  );
}

/** Interior door with architrave, leaf and lever handle. */
export function DoorUnit({ opening, thickness, materials }: OpeningProps) {
  const { offset, width, top } = opening;
  const x0 = offset - width / 2;
  const x1 = offset + width / 2;
  const casing = 0.07;
  return (
    <group>
      {/* Architrave on the room side */}
      <mesh position={[x0 - casing / 2, top / 2, 0.01]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[casing, top, 0.02]} />
      </mesh>
      <mesh position={[x1 + casing / 2, top / 2, 0.01]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[casing, top, 0.02]} />
      </mesh>
      <mesh position={[offset, top + casing / 2, 0.01]} material={materials.trim} castShadow receiveShadow>
        <boxGeometry args={[width + casing * 2, casing, 0.02]} />
      </mesh>
      {/* Leaf */}
      <mesh position={[offset, (top - 0.01) / 2, -thickness / 2]} material={materials.door} castShadow receiveShadow>
        <boxGeometry args={[width - 0.02, top - 0.01, 0.045]} />
      </mesh>
      {/* Lever handle */}
      <group position={[x1 - 0.1, 1.02, -thickness / 2 + 0.045]}>
        <mesh rotation={[Math.PI / 2, 0, 0]} material={materials.brass}>
          <cylinderGeometry args={[0.022, 0.022, 0.012, 24]} />
        </mesh>
        <mesh position={[-0.055, 0, 0.035]} rotation={[0, 0, Math.PI / 2]} material={materials.brass} castShadow>
          <cylinderGeometry args={[0.009, 0.009, 0.12, 12]} />
        </mesh>
      </group>
    </group>
  );
}

/** Sheer linen panels gathered at both sides of a window, hung from a ceiling rod. */
export function SheerCurtains({ opening, ceiling, materials }: { opening: Opening; ceiling: number; materials: OpeningMaterials }) {
  const height = ceiling - 0.1;
  const panelWidth = 0.5;
  const panel = useMemo(() => {
    const geometry = new THREE.PlaneGeometry(panelWidth, height, 72, 1);
    const pos = geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const u = (pos.getX(i) + panelWidth / 2) / panelWidth;
      pos.setZ(i, Math.sin(u * Math.PI * 12) * 0.045 + Math.sin(u * Math.PI * 4.6) * 0.02);
    }
    geometry.computeVertexNormals();
    return geometry;
  }, [height]);
  useEffect(() => () => panel.dispose(), [panel]);

  const { offset, width } = opening;
  const y = height / 2 + 0.02;
  return (
    <group position={[0, 0, 0.12]}>
      <mesh geometry={panel} position={[offset - width / 2 - 0.05, y, 0]} material={materials.sheer} />
      <mesh geometry={panel} position={[offset + width / 2 + 0.05, y, 0]} material={materials.sheer} />
      <mesh position={[offset, ceiling - 0.08, 0]} rotation={[0, 0, Math.PI / 2]} material={materials.brass}>
        <cylinderGeometry args={[0.01, 0.01, width + 0.9, 12]} />
      </mesh>
    </group>
  );
}
