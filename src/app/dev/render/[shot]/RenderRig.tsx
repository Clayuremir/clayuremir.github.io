"use client";

import { useCallback } from "react";
import dynamic from "next/dynamic";

import { SHOWCASE } from "@/three/controls/CameraRig";
import type { Shot } from "./shots";

const HeroScene = dynamic(() => import("@/three/scenes/HeroScene"), { ssr: false });

declare global {
  interface Window {
    __renderReady?: boolean;
  }
}

export function RenderRig({ shot }: { shot: Shot }) {
  const onReady = useCallback(() => {
    window.__renderReady = true;
  }, []);

  return (
    <div className="fixed inset-0 bg-linen">
      <HeroScene
        fabric="#d8ccb9"
        mode={shot === "evening" ? "evening" : "day"}
        finish={shot === "before" ? "bare" : "styled"}
        parallax={false}
        preserveDrawingBuffer
        onReady={onReady}
        framing={shot === "before" || shot === "after" ? SHOWCASE : undefined}
      />
    </div>
  );
}
