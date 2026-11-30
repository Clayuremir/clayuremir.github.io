"use client";

import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import dynamic from "next/dynamic";
import type { HeroLightMode } from "@/types";
import type { HotspotAnchor, HotspotRegistry } from "@/three/controls/HotspotProjector";
import { getFurniture } from "@/lib/data/furniture";
import { detectRenderTier, prefersReducedMotion, type RenderTier } from "@/lib/utils/webgl";
import { cn } from "@/lib/utils/cn";
import { HeroControls } from "./HeroControls";
import { HERO_CONTROLS_SLOT } from "./constants";
import { Hotspot } from "./Hotspot";

// three.js and the scene only load in the browser, once the visitor engages or the page is idle.
const HeroScene = dynamic(() => import("@/three/scenes/HeroScene"), { ssr: false });

/** Without any interaction, start the 3D this long after load (then on the next idle moment). */
const START_AFTER_MS = 3500;

const sofa = getFurniture("sorrento-sofa");
const SWATCHES = (sofa?.colors ?? []).slice(0, 4);

const ANCHORS: HotspotAnchor[] = [
  { id: "sorrento-sofa", position: [0.95, 0.98, -2.2] },
  { id: "nimbus-lounge-chair", position: [2.2, 0.8, -0.5] },
  { id: "travertine-drum-table", position: [0.62, 0.43, -0.82] },
];

interface StageState {
  tier: RenderTier;
  reducedMotion: boolean;
  /** Element in the hero copy that hosts the compact controls on small screens. */
  slot: HTMLElement | null;
}

/**
 * Client half of the hero: the poster still, the live R3F canvas on top of
 * it, product hotspots, and the fabric/lighting controls.
 */
export function HeroStage({ poster }: { poster: ReactNode }) {
  const root = useRef<HTMLDivElement>(null);
  const [stage, setStage] = useState<StageState | null>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(true);
  const [fabric, setFabric] = useState(0);
  const [mode, setMode] = useState<HeroLightMode>("day");
  const registry = useMemo<HotspotRegistry>(() => new Map(), []);
  const hotspots = useMemo(() => ({ anchors: ANCHORS, registry }), [registry]);

  // The still render (identical framing) is the first paint. The 3D scene —
  // three.js, procedural textures, shader compiles — starts when the visitor
  // engages (pointer, touch, keyboard) or after a few idle seconds, so loading,
  // reading and the first scroll never compete with it.
  useEffect(() => {
    let done = false;
    const events = ["pointermove", "pointerdown", "touchstart", "keydown"] as const;
    let idleId = 0;
    const start = () => {
      if (done) return;
      done = true;
      cleanup();
      setStage({
        tier: detectRenderTier(),
        reducedMotion: prefersReducedMotion(),
        slot: document.getElementById(HERO_CONTROLS_SLOT),
      });
    };
    const timer = window.setTimeout(() => {
      if ("requestIdleCallback" in window) idleId = window.requestIdleCallback(start, { timeout: 2000 });
      else start();
    }, START_AFTER_MS);
    events.forEach((type) => window.addEventListener(type, start, { passive: true }));
    function cleanup() {
      window.clearTimeout(timer);
      if (idleId) window.cancelIdleCallback(idleId);
      events.forEach((type) => window.removeEventListener(type, start));
    }
    return cleanup;
  }, []);

  // Stop rendering entirely while the hero is scrolled out of view.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setActive(entry.isIntersecting), { threshold: 0 });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const live = stage !== null && stage.tier !== "none";

  return (
    <div ref={root} className="absolute inset-0">
      {poster}

      <div
        className={cn(
          "absolute inset-0 transition-opacity duration-[1400ms] ease-luxe",
          ready ? "opacity-100" : "opacity-0",
        )}
      >
        {live && (
          <HeroScene
            fabric={SWATCHES[fabric]?.hex ?? "#d8ccb9"}
            mode={mode}
            tier={stage.tier === "high" ? "high" : "low"}
            parallax={!stage.reducedMotion}
            active={active}
            hotspots={hotspots}
            onReady={onReady}
          />
        )}
      </div>

      {live && (
        <div aria-hidden={!ready} className="pointer-events-none absolute inset-0 z-[5] overflow-hidden">
          {ANCHORS.map((anchor) => {
            const item = getFurniture(anchor.id);
            if (!item) return null;
            return (
              <Hotspot
                key={anchor.id}
                item={item}
                ref={(el) => {
                  if (el) registry.set(anchor.id, el);
                  else registry.delete(anchor.id);
                }}
                className={cn("transition-opacity duration-700", ready ? "opacity-100" : "opacity-0")}
              />
            );
          })}
        </div>
      )}

      {live && (
        <HeroControls
          layout="panel"
          swatches={SWATCHES}
          fabric={fabric}
          onFabric={setFabric}
          mode={mode}
          onMode={setMode}
          className={cn(
            "absolute bottom-10 right-10 z-20 hidden transition-[opacity,translate] duration-700 ease-luxe lg:block",
            ready ? "translate-y-0 opacity-100" : "pointer-events-none translate-y-3 opacity-0",
          )}
        />
      )}

      {/* Small screens: the compact controls render into a slot reserved in the hero copy. */}
      {live &&
        stage.slot &&
        createPortal(
          <HeroControls
            layout="compact"
            swatches={SWATCHES}
            fabric={fabric}
            onFabric={setFabric}
            mode={mode}
            onMode={setMode}
            className={cn(
              "transition-opacity duration-700 ease-luxe sm:w-max",
              ready ? "opacity-100" : "pointer-events-none opacity-0",
            )}
          />,
          stage.slot,
        )}
    </div>
  );
}
