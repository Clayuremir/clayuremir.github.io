"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { shelf } from "@/lib/shelf";
import { detectRenderTier, type RenderTier } from "@/lib/utils/webgl";

// three.js and the canvas load only when a page actually shows shelf models.
const ShelfCanvas = dynamic(() => import("@/three/shelf/ShelfCanvas"), { ssr: false });

const ENGAGE = ["pointermove", "pointerdown", "touchstart", "wheel", "keydown", "scroll"] as const;

/**
 * Mounts the shared shelf canvas once a card asks for a live model AND the
 * visitor engages with the page (moves, touches, scrolls or types), like the
 * hero's 3D. Until then the cards show their studio renders, so loading
 * three.js never competes with the page's first paint. Without WebGL it
 * never mounts, and every card keeps its render.
 */
export function ShelfHost() {
  const [tier, setTier] = useState<RenderTier | null>(null);

  useEffect(() => {
    let engaged = false;
    const start = () => {
      if (engaged && shelf.views.size > 0) setTier((current) => current ?? detectRenderTier());
    };
    const engage = () => {
      engaged = true;
      ENGAGE.forEach((type) => window.removeEventListener(type, engage));
      start();
    };
    ENGAGE.forEach((type) => window.addEventListener(type, engage, { passive: true }));
    // Cards register from IntersectionObserver callbacks, always after this subscribes.
    const unsubscribe = shelf.subscribe(start);
    return () => {
      ENGAGE.forEach((type) => window.removeEventListener(type, engage));
      unsubscribe();
    };
  }, []);

  if (!tier || tier === "none") return null;
  return <ShelfCanvas tier={tier} />;
}
