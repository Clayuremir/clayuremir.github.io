"use client";

import { useMemo } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import { Line } from "@react-three/drei";

/** Points of a rounded rectangle centred on the origin in the XY plane. */
function roundedRect(w: number, h: number, r: number, segments = 6): [number, number, number][] {
  const points: [number, number, number][] = [];
  const corners: [number, number, number][] = [
    [w / 2 - r, h / 2 - r, 0],
    [-w / 2 + r, h / 2 - r, Math.PI / 2],
    [-w / 2 + r, -h / 2 + r, Math.PI],
    [w / 2 - r, -h / 2 + r, (Math.PI * 3) / 2],
  ];
  for (const [cx, cy, start] of corners) {
    for (let i = 0; i <= segments; i++) {
      const a = start + (i / segments) * (Math.PI / 2);
      points.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r, 0]);
    }
  }
  points.push(points[0]);
  return points;
}

interface SelectionMarkerProps {
  /** Footprint (floor) or face (wall) size in metres, already scaled. */
  width: number;
  depth: number;
  height: number;
  wall: boolean;
  selected: boolean;
  onRotateStart?: (event: ThreeEvent<PointerEvent>) => void;
}

const OAK = "#a27b55";
const INK = "#1d1915";

/**
 * Footprint outline drawn under a hovered or selected piece, plus — for a
 * selected floor piece — a rotate handle in front of it.
 */
export function SelectionMarker({ width, depth, height, wall, selected, onRotateStart }: SelectionMarkerProps) {
  const pad = 0.06;
  const outline = useMemo(() => {
    const w = width + pad * 2;
    const d = (wall ? height : depth) + pad * 2;
    return roundedRect(w, d, Math.min(0.08, w / 4, d / 4));
  }, [width, depth, height, wall]);

  const color = selected ? OAK : INK;
  const lineWidth = selected ? 2.2 : 1.2;

  if (wall) {
    return (
      <group position={[0, 0, 0.045]}>
        <Line points={outline} color={color} lineWidth={lineWidth} transparent opacity={selected ? 1 : 0.45} depthTest={false} renderOrder={10} />
      </group>
    );
  }

  const stem = 0.26;
  const handleDistance = depth / 2 + pad + stem;
  return (
    <group>
      {/* Selected: drawn over everything so the footprint reads through rugs and furniture. */}
      <group position={[0, 0.03, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <Line
          points={outline}
          color={color}
          lineWidth={lineWidth}
          transparent
          opacity={selected ? 0.95 : 0.45}
          depthTest={!selected}
          renderOrder={selected ? 10 : 0}
        />
      </group>
      {selected && (
        <group position={[0, 0.05, handleDistance]}>
          {/* Stem from the outline to the handle */}
          <Line points={[[0, 0, -stem], [0, 0, -0.1]]} color={OAK} lineWidth={2} depthTest={false} renderOrder={10} />
          {/* Generous invisible hit area for fingers */}
          <mesh
            rotation={[-Math.PI / 2, 0, 0]}
            onPointerDown={onRotateStart}
            onPointerEnter={() => (document.body.style.cursor = "grab")}
            onPointerLeave={() => (document.body.style.cursor = "")}
          >
            <circleGeometry args={[0.2, 24]} />
            <meshBasicMaterial transparent opacity={0} depthWrite={false} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={11}>
            <circleGeometry args={[0.1, 40]} />
            <meshBasicMaterial color="#faf7f2" depthTest={false} transparent />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} renderOrder={12}>
            <ringGeometry args={[0.085, 0.1, 40]} />
            <meshBasicMaterial color={INK} depthTest={false} transparent />
          </mesh>
          {/* Curved arrow glyph */}
          <group rotation={[-Math.PI / 2, 0, 0]}>
            <Line
              points={Array.from({ length: 15 }, (_, i) => {
                const a = Math.PI * 0.2 + (i / 14) * Math.PI * 1.35;
                return [Math.cos(a) * 0.045, Math.sin(a) * 0.045, 0.001] as [number, number, number];
              })}
              color={OAK}
              lineWidth={2.2}
              depthTest={false}
              renderOrder={13}
            />
          </group>
        </group>
      )}
    </group>
  );
}
