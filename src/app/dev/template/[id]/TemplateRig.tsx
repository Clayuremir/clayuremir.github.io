"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { designFromTemplate, getTemplate } from "@/lib/studio/templates";
import { useStudioStore } from "@/store/studioStore";

const StudioScene = dynamic(() => import("@/three/scenes/StudioScene"), { ssr: false });

declare global {
  interface Window {
    __templateReady?: boolean;
  }
}

/** "before": the same room, empty, with bare plaster walls and a concrete floor. */
export function TemplateRig({ id, before = false }: { id: string; before?: boolean }) {
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const template = getTemplate(id);
    if (!template) return;
    const store = useStudioStore.getState();
    const design = designFromTemplate(template);
    const bare = { materialId: "paint", textureId: "flat", color: "#e6e0d6" } as const;
    store.loadDesign(
      before ? { ...design, layout: [], floor: "concrete", walls: { back: bare, front: bare, left: bare, right: bare } } : design,
      "restore",
    );
    store.setWallMode("auto");
    store.setShowDimensions(false);
    const frame = requestAnimationFrame(() => setLoaded(true));
    return () => cancelAnimationFrame(frame);
  }, [id, before]);

  return (
    <div className="fixed inset-0 bg-[#ebe4d9]">
      {loaded && (
        <StudioScene
          tier="high"
          onReady={() => {
            // Let the camera's intro move settle before capture.
            window.setTimeout(() => (window.__templateReady = true), 2600);
          }}
          onContextLost={() => {}}
        />
      )}
    </div>
  );
}
