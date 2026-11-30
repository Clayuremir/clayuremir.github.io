/**
 * Decide how much 3D a device should get.
 *  - "none": no WebGL at all → static poster only
 *  - "low":  WebGL works but the device is constrained → 1× DPR, smaller shadow maps
 *  - "high": full quality
 */
export type RenderTier = "none" | "low" | "high";

type NavigatorHints = Navigator & {
  deviceMemory?: number;
  connection?: { saveData?: boolean };
};

export function detectRenderTier(): RenderTier {
  if (typeof window === "undefined") return "none";

  try {
    const canvas = document.createElement("canvas");
    const gl = canvas.getContext("webgl2") ?? canvas.getContext("webgl");
    if (!gl) return "none";
    // Free the probe context right away.
    (gl as WebGLRenderingContext).getExtension("WEBGL_lose_context")?.loseContext();
  } catch {
    return "none";
  }

  const nav = navigator as NavigatorHints;
  const memory = nav.deviceMemory ?? 8;
  const cores = nav.hardwareConcurrency ?? 8;
  const saveData = nav.connection?.saveData === true;

  if (saveData || memory <= 2 || cores <= 2) return "low";
  if (memory <= 4 || cores <= 4) return "low";
  return "high";
}

export function prefersReducedMotion() {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}
