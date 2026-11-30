"use client";

import { createContext, useContext, useRef, type ReactNode, type RefObject } from "react";
import * as THREE from "three";

/**
 * Mutable, per-frame lighting values shared by lights and emissive materials
 * so they fade together. Written by a lighting rig inside useFrame and read
 * the same way — never through React state — so a transition costs zero
 * re-renders.
 */
export interface Mood {
  /** 0 = daylight, 1 = lamps fully on. */
  evening: number;
  /** 0–1: ceiling downlights. */
  downlights: number;
  /** Fake light bounced onto the ceiling (emissive intensity). */
  bounce: number;
  /** Tint of the view through the windows. */
  sky: THREE.Color;
}

const MoodContext = createContext<RefObject<Mood> | null>(null);

export function MoodProvider({ initialEvening = 0, children }: { initialEvening?: number; children: ReactNode }) {
  const mood = useRef<Mood>({ evening: initialEvening, downlights: 0, bounce: 0.38, sky: new THREE.Color("#ffffff") });
  return <MoodContext value={mood}>{children}</MoodContext>;
}

export function useMood() {
  const mood = useContext(MoodContext);
  if (!mood) throw new Error("useMood must be used inside <MoodProvider>");
  return mood;
}
