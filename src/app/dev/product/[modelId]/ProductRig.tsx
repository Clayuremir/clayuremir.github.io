"use client";

import dynamic from "next/dynamic";

const ProductStage = dynamic(() => import("@/three/scenes/ProductStage"), { ssr: false });

declare global {
  interface Window {
    __productReady?: boolean;
  }
}

export function ProductRig({ modelId, color, wall }: { modelId: string; color: string; wall: boolean }) {
  return (
    <div className="fixed inset-0 bg-[#f0eae1]">
      <ProductStage
        modelId={modelId}
        color={color}
        wall={wall}
        onReady={() => {
          window.__productReady = true;
        }}
      />
    </div>
  );
}
