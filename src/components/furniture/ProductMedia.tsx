"use client";

import { useCallback, useState } from "react";
import Image from "next/image";
import type { FurnitureItem } from "@/types";
import { productRender } from "@/lib/data/catalog";
import { ModelView } from "@/components/shelf/ModelView";
import { cn } from "@/lib/utils/cn";

/**
 * A product card's picture. First paint is the studio render of the piece;
 * where WebGL is available the live 3D model takes its place once it's on
 * screen (same camera, same backdrop, so the swap is seamless) and turns
 * with the cursor. Without WebGL the render stays, and hovering shows the
 * styled photo instead.
 */
export function ProductMedia({ item, sizes }: { item: FurnitureItem; sizes: string }) {
  const [live, setLive] = useState(false);
  const onLive = useCallback(() => setLive(true), []);

  return (
    <div className="tilt-frame relative aspect-square overflow-hidden rounded-card bg-photo">
      <Image
        src={productRender(item.modelId)}
        alt=""
        fill
        sizes={sizes}
        className={cn("tilt-media object-cover transition-opacity duration-700 ease-luxe", live && "opacity-0")}
      />
      {item.image && !live && (
        <Image
          src={item.image}
          alt=""
          fill
          sizes={sizes}
          className="object-cover opacity-0 transition-opacity duration-700 ease-luxe group-hover:opacity-100"
        />
      )}
      <ModelView modelId={item.modelId} color={item.colors[0]?.hex ?? "#d8ccb9"} wall={item.mount === "wall"} onLive={onLive} />
      <span aria-hidden className="glare" />
    </div>
  );
}
