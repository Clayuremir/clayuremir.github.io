import type { CameraPresetId, RoomConfig } from "@/types";

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  /** Vertical field of view; omitted = keep the current one. */
  fov?: number;
}

/** Default lens; eye level uses a wider one, like an interior photographer. */
export const DEFAULT_FOV = 42;
export const EYE_FOV = 54;
const THREE_DEG = Math.PI / 180;

export const CAMERA_PRESETS: { id: CameraPresetId; label: string; shortcut: string }[] = [
  { id: "3d", label: "3D view", shortcut: "1" },
  { id: "front", label: "Front", shortcut: "2" },
  { id: "side", label: "Side", shortcut: "3" },
  { id: "top", label: "Top", shortcut: "4" },
  { id: "eye", label: "Eye level", shortcut: "5" },
];

/** Point on a sphere around `target` (azimuth from +Z towards +X, polar from +Y). */
function orbit(target: [number, number, number], distance: number, azimuth: number, polar: number): CameraPose {
  const [tx, ty, tz] = target;
  return {
    target,
    fov: DEFAULT_FOV,
    position: [
      tx + distance * Math.sin(polar) * Math.sin(azimuth),
      ty + distance * Math.cos(polar),
      tz + distance * Math.sin(polar) * Math.cos(azimuth),
    ],
  };
}

/**
 * The smallest orbit distance at which every outer corner of the room (walls
 * included, floor to wall top) lands inside the frame, with a margin — for the
 * viewport's real aspect ratio. Binary search on a plain pinhole projection.
 */
function fitDistance(room: RoomConfig, target: [number, number, number], azimuth: number, polar: number, aspect: number, margin = 0.97) {
  const tanV = Math.tan(THREE_DEG * (DEFAULT_FOV / 2));
  const tanH = tanV * aspect;
  // Unit vector from the target to the camera, and the camera basis.
  const dir = [Math.sin(polar) * Math.sin(azimuth), Math.cos(polar), Math.sin(polar) * Math.cos(azimuth)];
  const forward = dir.map((v) => -v);
  const rightRaw = [forward[1] * 0 - forward[2] * 1, forward[2] * 0 - forward[0] * 0, forward[0] * 1 - forward[1] * 0];
  const rLen = Math.hypot(...rightRaw) || 1;
  const right = rightRaw.map((v) => v / rLen);
  const up = [
    right[1] * forward[2] - right[2] * forward[1],
    right[2] * forward[0] - right[0] * forward[2],
    right[0] * forward[1] - right[1] * forward[0],
  ];
  const hw = room.width / 2 + 0.2;
  const hd = room.depth / 2 + 0.2;
  const corners: number[][] = [];
  for (const x of [-hw, hw]) for (const z of [-hd, hd]) for (const y of [0, room.height]) corners.push([x, y, z]);
  const fits = (distance: number) =>
    corners.every((corner) => {
      const v = corner.map((c, i) => c - (target[i] + dir[i] * distance));
      const depth = v[0] * forward[0] + v[1] * forward[1] + v[2] * forward[2];
      if (depth <= 0.1) return false;
      const x = (v[0] * right[0] + v[1] * right[1] + v[2] * right[2]) / (depth * tanH);
      const y = (v[0] * up[0] + v[1] * up[1] + v[2] * up[2]) / (depth * tanV);
      return Math.abs(x) <= margin && Math.abs(y) <= margin;
    });
  let lo = 1;
  let hi = 80;
  for (let i = 0; i < 32; i++) {
    const mid = (lo + hi) / 2;
    if (fits(mid)) hi = mid;
    else lo = mid;
  }
  return hi;
}

/** Camera poses scaled to the room, so every preset frames the whole space. */
export function presetPose(id: CameraPresetId, room: RoomConfig, aspect = 1.6): CameraPose {
  const span = Math.max(room.width, room.depth);
  // Portrait viewports need more distance to fit the room's width.
  const fit = aspect < 1 ? 1.55 / Math.max(aspect, 0.45) : 1;
  const base = span * 1.62 * Math.min(fit, 2.4);

  switch (id) {
    case "front":
      return orbit([0, room.height * 0.42, 0], base * 0.98, 0, Math.PI * 0.43);
    case "side":
      return orbit([0, room.height * 0.42, 0], base * 0.98, Math.PI / 2, Math.PI * 0.43);
    case "top": {
      // Fit the wall tops (which sit `height` closer to the camera than the floor) on both axes.
      const tanV = Math.tan(THREE_DEG * (DEFAULT_FOV / 2));
      const tanH = tanV * aspect;
      const distance = Math.max((room.width / 2 + 0.45) / tanH, (room.depth / 2 + 0.45) / tanV) * 1.1 + room.height;
      return orbit([0, 0, 0], distance, 0, 0.0001);
    }
    case "eye": {
      // Standing in the front-right corner, looking across the room to the sofa wall.
      const position: [number, number, number] = [room.width / 2 - 0.45, 1.6, room.depth / 2 - 0.4];
      const target: [number, number, number] = [position[0] - 0.95, 1.25, position[2] - 1.35];
      return { position, target, fov: EYE_FOV };
    }
    case "3d":
    default: {
      const target: [number, number, number] = [0, 0.55, 0];
      return orbit(target, fitDistance(room, target, Math.PI * 0.2, Math.PI * 0.3, aspect), Math.PI * 0.2, Math.PI * 0.3);
    }
  }
}
