import * as THREE from "three";
import type { Opening } from "@/lib/studio/room";

export interface Rect {
  x0: number;
  x1: number;
  y0: number;
  y1: number;
}

/**
 * Split a wall of length `length` (centred on 0) and height `height` into
 * solid rectangles around its openings: full-height piers between openings,
 * plus the parts below a sill and above a head.
 */
export function wallPieces(length: number, height: number, openings: Opening[]): Rect[] {
  const pieces: Rect[] = [];
  const sorted = [...openings].sort((a, b) => a.offset - b.offset);
  let cursor = -length / 2;
  for (const o of sorted) {
    const x0 = Math.max(-length / 2, o.offset - o.width / 2);
    const x1 = Math.min(length / 2, o.offset + o.width / 2);
    if (x0 > cursor + 1e-4) pieces.push({ x0: cursor, x1: x0, y0: 0, y1: height });
    if (o.sill > 0) pieces.push({ x0, x1, y0: 0, y1: Math.min(o.sill, height) });
    if (o.top < height) pieces.push({ x0, x1, y0: o.top, y1: height });
    cursor = x1;
  }
  if (cursor < length / 2 - 1e-4) pieces.push({ x0: cursor, x1: length / 2, y0: 0, y1: height });
  return pieces;
}

/** Horizontal runs along a wall that aren't interrupted by doors (for skirting and wall stubs). */
export function runsBetweenDoors(length: number, openings: Opening[]): [number, number][] {
  const doors = openings.filter((o) => o.sill <= 0).sort((a, b) => a.offset - b.offset);
  const runs: [number, number][] = [];
  let cursor = -length / 2;
  for (const d of doors) {
    const x0 = d.offset - d.width / 2;
    if (x0 > cursor) runs.push([cursor, x0]);
    cursor = d.offset + d.width / 2;
  }
  if (cursor < length / 2) runs.push([cursor, length / 2]);
  return runs;
}

/**
 * A box whose UVs are in world units (1 UV = `tile` metres), so a tiling
 * plaster or wood texture keeps the same scale on every piece. The inner
 * (+Z) face is offset by the piece's position for seamless joins.
 */
export function boxWithWorldUV(rect: Rect, depth: number, tile: number) {
  const w = rect.x1 - rect.x0;
  const h = rect.y1 - rect.y0;
  const geometry = new THREE.BoxGeometry(w, h, depth);
  const uv = geometry.attributes.uv as THREE.BufferAttribute;
  // BoxGeometry face order: +x, −x, +y, −y, +z, −z — four vertices each.
  const faces: { su: number; sv: number; ou: number; ov: number }[] = [
    { su: depth, sv: h, ou: 0, ov: rect.y0 },
    { su: depth, sv: h, ou: 0, ov: rect.y0 },
    { su: w, sv: depth, ou: rect.x0, ov: 0 },
    { su: w, sv: depth, ou: rect.x0, ov: 0 },
    { su: w, sv: h, ou: rect.x0, ov: rect.y0 },
    { su: w, sv: h, ou: -rect.x1, ov: rect.y0 },
  ];
  faces.forEach((f, face) => {
    for (let i = 0; i < 4; i++) {
      const index = face * 4 + i;
      uv.setXY(index, (f.ou + uv.getX(index) * f.su) / tile, (f.ov + uv.getY(index) * f.sv) / tile);
    }
  });
  uv.needsUpdate = true;
  return geometry;
}
