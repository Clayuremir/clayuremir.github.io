"use client";

import { useCallback, useEffect, useId, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Box, Check, ImageIcon, Move3d, RotateCcw } from "lucide-react";
import type { FurnitureItem } from "@/types";
import { Button } from "@/components/ui/Button";
import { ROOM_LABELS, productRender } from "@/lib/data/catalog";
import { DELIVERY_MINIMUM, DELIVERY_RATE } from "@/lib/calculations/budget";
import { queueAddItem } from "@/lib/studio/handoff";
import { detectRenderTier } from "@/lib/utils/webgl";
import { formatPrice } from "@/lib/utils/format";
import { cn } from "@/lib/utils/cn";

const ProductStage = dynamic(() => import("@/three/scenes/ProductStage"), { ssr: false });

type View = "3d" | "photo";

const inches = (cm: number) => `${Math.round(cm / 2.54)}″`;

/**
 * Product page body: interactive 3D preview (finish changes show live) next
 * to the finishes, dimensions and "Add to my design", which hands the piece
 * and the chosen finish to the studio.
 */
export function ProductDetail({ item }: { item: FurnitureItem }) {
  const router = useRouter();
  const [color, setColor] = useState(item.colors[0]);
  const [view, setView] = useState<View>("3d");
  const [webgl, setWebgl] = useState<boolean | null>(null);
  const [ready, setReady] = useState(false);
  const [resetKey, setResetKey] = useState(0);
  // The render below is the first paint (same framing as the 3D view); the viewer
  // loads when the visitor reaches for it: hover, touch, focus, a finish change or
  // the "Explore in 3D" button. Nothing heavy runs for people who are just reading.
  const [engaged, setEngaged] = useState(false);
  const engage = useCallback(() => setEngaged(true), []);
  const [adding, setAdding] = useState(false);
  const swatchLabel = useId();

  useEffect(() => {
    // Decided after mount: the server can't know whether this device has WebGL.
    const id = window.setTimeout(() => setWebgl(detectRenderTier() !== "none"), 0);
    return () => window.clearTimeout(id);
  }, []);
  const onReady = useCallback(() => setReady(true), []);

  const addToDesign = () => {
    setAdding(true);
    queueAddItem(item.id, color.hex);
    router.push("/studio");
  };

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:gap-16">
      {/* Media */}
      <div className="lg:col-span-7">
        <div
          onPointerEnter={engage}
          onPointerDown={engage}
          onFocus={engage}
          className="relative aspect-square overflow-hidden rounded-card bg-photo shadow-lift [box-shadow:inset_0_1px_0_rgb(255_255_255/0.7),var(--shadow-lift)] md:aspect-[5/4]"
        >
          {/* The studio render shares the 3D view's framing, so it doubles as the poster. */}
          <Image src={productRender(item.modelId)} alt={`${item.name} — studio render`} fill preload sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" />
          {view === "3d" && webgl && engaged && (
            <div className={cn("absolute inset-0 transition-opacity duration-700 ease-luxe", ready ? "opacity-100" : "opacity-0")}>
              <ProductStage
                modelId={item.modelId}
                color={color.hex}
                wall={item.mount === "wall"}
                interactive
                resetKey={resetKey}
                onReady={onReady}
              />
            </div>
          )}
          {view === "photo" && item.image && (
            <Image src={item.image} alt={`${item.name}, styled`} fill sizes="(min-width: 1024px) 56vw, 100vw" className="object-cover" />
          )}

          {view === "3d" && (
            <div className="pointer-events-none absolute inset-x-3 bottom-3 flex items-end justify-between gap-3">
              <p className="flex items-center gap-2 rounded-full bg-ivory/85 px-3 py-1.5 text-caption font-medium text-stone backdrop-blur">
                <Move3d aria-hidden strokeWidth={1.6} className="size-3.5" />
                {webgl === false ? (
                  "3D preview isn't available on this device"
                ) : !engaged ? (
                  <button type="button" onClick={engage} className="pointer-events-auto font-semibold text-ink">
                    Explore in 3D
                  </button>
                ) : ready ? (
                  <>
                    Drag to turn<span className="hidden sm:inline"> · scroll or pinch to zoom</span>
                  </>
                ) : (
                  "Loading 3D preview…"
                )}
              </p>
              {ready && (
                <button
                  type="button"
                  onClick={() => setResetKey((n) => n + 1)}
                  className="pointer-events-auto flex h-9 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full bg-ivory/90 px-3 text-note font-semibold text-ink shadow-soft backdrop-blur transition-colors hover:bg-ivory"
                >
                  <RotateCcw aria-hidden strokeWidth={1.8} className="size-3.5" />
                  Reset view
                </button>
              )}
            </div>
          )}
        </div>

        {item.image && (
          <div role="tablist" aria-label="Product media" className="mt-3 flex gap-2">
            {(
              [
                { id: "3d", label: "3D view", Icon: Box },
                { id: "photo", label: "Styled photo", Icon: ImageIcon },
              ] as const
            ).map(({ id, label, Icon }) => (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={view === id}
                onClick={() => setView(id)}
                className={cn(
                  "flex h-9 items-center gap-2 rounded-full border px-4 text-note font-semibold transition-colors",
                  view === id ? "border-ink bg-ink text-ivory" : "border-ink/12 text-ink/75 hover:border-ink/40 hover:text-ink",
                )}
              >
                <Icon aria-hidden strokeWidth={1.7} className="size-3.5" />
                {label}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Details */}
      <div className="lg:col-span-5">
        <p className="eyebrow text-oak">{item.collection} collection</p>
        <h1 className="mt-4 font-display text-display-md text-ink">{item.name}</h1>
        <p className="mt-4 font-display text-figure leading-none tabular-nums text-ink">{formatPrice(item.price)}</p>
        <p className="mt-6 text-body leading-relaxed text-stone">{item.description}</p>

        <div className="mt-8 border-t border-line pt-6">
          <p id={swatchLabel} className="flex items-baseline justify-between text-ui font-medium text-ink">
            Finish <span className="text-stone">{color.name}</span>
          </p>
          <div role="radiogroup" aria-labelledby={swatchLabel} className="mt-3 flex flex-wrap gap-2.5">
            {item.colors.map((option) => {
              const selected = option.hex === color.hex;
              return (
                <button
                  key={option.hex}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  aria-label={option.name}
                  title={option.name}
                  onClick={() => {
                    setColor(option);
                    engage();
                  }}
                  className={cn(
                    "grid size-10 place-items-center rounded-full ring-1 ring-ink/10 ring-offset-2 ring-offset-ivory transition-shadow",
                    selected && "ring-2 ring-ink",
                  )}
                  style={{ backgroundColor: option.hex }}
                >
                  {selected && <Check aria-hidden strokeWidth={2.4} className="size-4 text-ivory mix-blend-difference" />}
                </button>
              );
            })}
          </div>
          {item.colors.length > 1 && view === "3d" && webgl && <p className="mt-3 text-note text-stone">The 3D preview updates as you choose.</p>}
        </div>

        <dl className="mt-8 grid grid-cols-3 gap-3 border-t border-line pt-6">
          {(
            [
              ["Width", item.dimensions.w],
              ["Depth", item.dimensions.d],
              ["Height", item.dimensions.h],
            ] as const
          ).map(([label, cm]) => (
            <div key={label} className="raised rounded-card px-3 py-3">
              <dt className="text-caption text-stone">{label}</dt>
              <dd className="mt-1 font-display text-2xl leading-none tabular-nums text-ink">
                {cm}
                <span className="ml-1 font-sans text-caption text-stone">cm</span>
              </dd>
              <dd className="mt-1 text-caption tabular-nums text-stone">{inches(cm)}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-8 border-t border-line pt-6">
          <h2 className="text-ui font-medium text-ink">Materials</h2>
          <ul className="mt-2 space-y-1 text-body-sm text-stone">
            {item.materials.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
          <h2 className="mt-6 text-ui font-medium text-ink">Suits</h2>
          <ul className="mt-2 flex flex-wrap gap-2">
            {item.roomTypes.map((room) => (
              <li key={room}>
                <Link
                  href={`/furniture?room=${room}`}
                  className="inline-flex h-8 items-center rounded-full border border-ink/12 px-3 text-note font-medium text-ink transition-colors hover:border-ink/50"
                >
                  {ROOM_LABELS[room]}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="mt-8 flex flex-wrap gap-3">
          <Button onClick={addToDesign} disabled={adding} size="lg" className="flex-1">
            {adding ? "Opening the studio…" : "Add to my design"}
          </Button>
          <Button href="/contact" variant="secondary" size="lg">
            Ask a designer
          </Button>
        </div>
        <p className="mt-4 text-note leading-relaxed text-stone">
          Adds the piece in {color.name.toLowerCase()} to the room you&rsquo;re designing — undo removes it. Delivery and assembly are{" "}
          {Math.round(DELIVERY_RATE * 100)}% of the furniture total (minimum {formatPrice(DELIVERY_MINIMUM)}), shown in your studio estimate.
        </p>
      </div>
    </div>
  );
}
