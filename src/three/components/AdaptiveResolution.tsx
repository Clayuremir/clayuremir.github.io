"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";

interface AdaptiveResolutionProps {
  /** Highest pixel ratio to use (capped at the device's own). */
  max: number;
  /** Never go below this. */
  min?: number;
}

const SAMPLE_FRAMES = 45;
/** Median frame time (ms) above which resolution steps down: slower than ~42 fps. */
const SLOW_MS = 24;
/** Median frame time (ms) at or below which it may step back up: holding the display's refresh. */
const FAST_MS = 17.5;
const STEP = 0.25;
/** After this many direction changes the ratio stays put (no oscillating). */
const MAX_FLIPS = 3;

/**
 * Adaptive pixel ratio for on-demand canvases. drei's PerformanceMonitor
 * measures frames per wall-clock window, which reads idle gaps between
 * on-demand frames as dropped frames; this only samples back-to-back frames
 * (an orbit, a camera move, an easing light) and steps the ratio by 0.25
 * when the median frame time says the GPU is struggling — or has headroom again.
 */
export function AdaptiveResolution({ max, min = 1 }: AdaptiveResolutionProps) {
  const setDpr = useThree((state) => state.setDpr);
  const initialDpr = useThree((state) => state.viewport.dpr);
  const tracker = useRef({ dpr: initialDpr, samples: [] as number[], flips: 0, lastDirection: 0 });

  useFrame((_, delta) => {
    const t = tracker.current;
    // Gaps longer than 100 ms are idle time between on-demand frames, not slow frames.
    if (delta <= 0 || delta > 0.1) return;
    t.samples.push(delta * 1000);
    if (t.samples.length < SAMPLE_FRAMES) return;

    const sorted = t.samples.sort((a, b) => a - b);
    const median = sorted[Math.floor(sorted.length / 2)];
    t.samples = [];
    const ceiling = Math.min(max, window.devicePixelRatio || 1);

    let direction = 0;
    if (median > SLOW_MS && t.dpr > min) direction = -1;
    else if (median <= FAST_MS && t.dpr < ceiling && t.flips < MAX_FLIPS) direction = 1;
    if (!direction) return;

    if (t.lastDirection && direction !== t.lastDirection) t.flips++;
    t.lastDirection = direction;
    t.dpr = Math.min(ceiling, Math.max(min, Math.round((t.dpr + direction * STEP) * 100) / 100));
    setDpr(t.dpr);
  });

  return null;
}
