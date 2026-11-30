"use client";

import { useCallback, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { detectRenderTier, type RenderTier } from "@/lib/utils/webgl";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils/cn";
import { CanvasErrorBoundary } from "./CanvasErrorBoundary";

const StudioScene = dynamic(() => import("@/three/scenes/StudioScene"), { ssr: false });

type Problem = "unsupported" | "crashed" | "lost";

const messages: Record<Problem, { title: string; body: string }> = {
  unsupported: {
    title: "This device can’t run the 3D studio",
    body: "The studio needs WebGL, which isn’t available in this browser. Try a recent version of Chrome, Safari, Edge or Firefox — or let one of our designers build the room for you.",
  },
  crashed: {
    title: "The 3D view couldn’t start",
    body: "Something went wrong while preparing the scene. Reloading usually fixes it.",
  },
  lost: {
    title: "The 3D view was paused",
    body: "Your device reclaimed graphics memory (this can happen when a tab is in the background). Reload to pick up where you left off.",
  },
};

/** The 3D canvas with its loading state and graceful fallbacks. */
export function StudioViewport() {
  const [tier, setTier] = useState<RenderTier | null>(null);
  const [ready, setReady] = useState(false);
  const [problem, setProblem] = useState<Problem | null>(null);

  useEffect(() => {
    const id = window.setTimeout(() => {
      const detected = detectRenderTier();
      setTier(detected);
      if (detected === "none") setProblem("unsupported");
    }, 0);
    return () => window.clearTimeout(id);
  }, []);

  const onReady = useCallback(() => setReady(true), []);
  const onContextLost = useCallback(() => setProblem("lost"), []);

  return (
    <div className="absolute inset-0 overflow-hidden bg-[#ebe4d9]">
      {tier && tier !== "none" && problem !== "lost" && (
        <CanvasErrorBoundary fallback={<Fallback problem="crashed" />}>
          <StudioScene tier={tier === "high" ? "high" : "low"} onReady={onReady} onContextLost={onContextLost} />
        </CanvasErrorBoundary>
      )}

      {!problem && (
        <div
          aria-hidden={ready}
          className={cn(
            "pointer-events-none absolute inset-0 grid place-items-center bg-[#ebe4d9] transition-opacity duration-700 ease-luxe",
            ready ? "opacity-0" : "opacity-100",
          )}
        >
          <div className="flex flex-col items-center gap-5" role="status">
            <span className="font-display text-3xl text-ink">Preparing your room</span>
            <span className="relative h-px w-40 overflow-hidden bg-ink/10">
              <span className="absolute inset-y-0 left-0 w-1/3 animate-[loading-bar_1.4s_var(--ease-luxe)_infinite] bg-ink/70" />
            </span>
          </div>
        </div>
      )}

      {problem && <Fallback problem={problem} />}
    </div>
  );
}

function Fallback({ problem }: { problem: Problem }) {
  const { title, body } = messages[problem];
  return (
    <div className="absolute inset-0 grid place-items-center overflow-y-auto bg-linen p-6">
      <div className="grid max-w-3xl items-center gap-8 md:grid-cols-2">
        <div className="relative aspect-[4/3] overflow-hidden rounded-card bg-sand shadow-soft">
          <Image src="/images/renders/after.jpg" alt="A still render of the studio living room" fill sizes="(min-width: 768px) 380px, 90vw" className="object-cover" />
        </div>
        <div>
          <p className="eyebrow text-oak">3D Studio</p>
          <h2 className="mt-3 font-display text-3xl leading-tight text-ink">{title}</h2>
          <p className="mt-3 text-sm leading-relaxed text-stone">{body}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            {problem !== "unsupported" && (
              <Button size="sm" onClick={() => window.location.reload()}>
                Reload studio
              </Button>
            )}
            <Button size="sm" variant="secondary" href="/contact">
              Talk to a designer
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
