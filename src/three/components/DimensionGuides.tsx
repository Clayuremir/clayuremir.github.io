"use client";

import { Html, Line } from "@react-three/drei";
import type { RoomConfig } from "@/types";
import { WALL_THICKNESS } from "@/lib/studio/room";

type V3 = [number, number, number];

const GAP = 0.4;
const TICK = 0.12;

function Dimension({ from, to, tickAxis, label }: { from: V3; to: V3; tickAxis: 0 | 1 | 2; label: string }) {
  const tick = (p: V3, sign: number): [V3, V3] => {
    const a = [...p] as V3;
    const b = [...p] as V3;
    a[tickAxis] -= TICK * sign;
    b[tickAxis] += TICK * sign;
    return [a, b];
  };
  const mid: V3 = [(from[0] + to[0]) / 2, (from[1] + to[1]) / 2, (from[2] + to[2]) / 2];
  return (
    <group>
      <Line points={[from, to]} color="#1d1915" lineWidth={1.4} />
      <Line points={tick(from, 1)} color="#1d1915" lineWidth={1.4} />
      <Line points={tick(to, 1)} color="#1d1915" lineWidth={1.4} />
      <Html position={mid} center zIndexRange={[20, 0]} pointerEvents="none">
        <span className="pointer-events-none block w-max rounded-full bg-ink px-2.5 py-1 font-sans text-caption font-semibold tabular-nums text-ivory">
          {label}
        </span>
      </Html>
    </group>
  );
}

const metres = (value: number) => `${value.toFixed(2)} m`;

/** Width, depth and ceiling-height annotations drawn just outside the room. */
export function DimensionGuides({ room }: { room: RoomConfig }) {
  const { width: W, depth: D, height: H } = room;
  const out = WALL_THICKNESS + GAP;
  const y = 0.02;
  return (
    <group>
      <Dimension from={[-W / 2, y, -D / 2 - out]} to={[W / 2, y, -D / 2 - out]} tickAxis={2} label={metres(W)} />
      <Dimension from={[-W / 2 - out, y, -D / 2]} to={[-W / 2 - out, y, D / 2]} tickAxis={0} label={metres(D)} />
      <Dimension from={[-W / 2 - out, 0, -D / 2 - out]} to={[-W / 2 - out, H, -D / 2 - out]} tickAxis={0} label={metres(H)} />
    </group>
  );
}
