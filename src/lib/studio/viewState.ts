/**
 * Small, non-reactive view facts written by the canvas every frame and read
 * by DOM code (e.g. keyboard nudges move "away from the camera").
 */
export const viewState = {
  /** Camera azimuth around its target: atan2(x, z) of (camera − target). */
  azimuth: 0,
};

/** Unit floor direction for an arrow key, snapped to the world axis closest to the camera's view. */
export function nudgeDirection(key: "ArrowUp" | "ArrowDown" | "ArrowLeft" | "ArrowRight") {
  // Forward = away from the camera; right = 90° clockwise seen from above.
  const forward = { x: -Math.sin(viewState.azimuth), z: -Math.cos(viewState.azimuth) };
  const right = { x: -forward.z, z: forward.x };
  const dir =
    key === "ArrowUp"
      ? forward
      : key === "ArrowDown"
        ? { x: -forward.x, z: -forward.z }
        : key === "ArrowRight"
          ? right
          : { x: -right.x, z: -right.z };
  return Math.abs(dir.x) > Math.abs(dir.z) ? { x: Math.sign(dir.x), z: 0 } : { x: 0, z: Math.sign(dir.z) };
}
