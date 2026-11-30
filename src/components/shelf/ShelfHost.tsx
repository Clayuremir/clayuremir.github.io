"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { shelf } from "@/lib/shelf";
import { detectRenderTier, type RenderTier } from "@/lib/utils/webgl";

// three.js and the canvas load only when a page actually shows shelf models.
const ShelfCanvas = dynamic(() => import("@/three/shelf/ShelfCanvas"), { ssr: false });

/**
 * Mounts the shared shelf canvas once the first card asks for a live model.
 * Without WebGL it never mounts, and every card keeps its still render.
 */
export function ShelfHost() {
  const [tier, setTier] = useState<RenderTier | null>(null);

  // Cards register from IntersectionObserver callbacks, always after this subscribes.
  useEffect(
    () =>
      shelf.subscribe(() => {
        if (shelf.views.size > 0) setTier((current) => current ?? detectRenderTier());
      }),
    [],
  );

  if (!tier || tier === "none") return null;
  return <ShelfCanvas tier={tier} />;
}
