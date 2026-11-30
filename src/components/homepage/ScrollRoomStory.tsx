"use client";

import { useCallback, useEffect, useRef, useState, type ComponentType } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { Armchair, Calculator, LayoutTemplate, Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { Tilt } from "@/components/ui/Tilt";
import { CanvasErrorBoundary } from "@/components/studio/CanvasErrorBoundary";
import { loadGsap } from "@/lib/motion/gsap";
import { PIECES, PIECE_DETAILS, ROOM_TOTAL, createStoryProgress, landedCount, stepAt } from "@/lib/homepage/roomStory";
import { formatPrice } from "@/lib/utils/format";
import { detectRenderTier, prefersReducedMotion, type RenderTier } from "@/lib/utils/webgl";
import { cn } from "@/lib/utils/cn";

// three.js and the scene load about a screen before the section arrives, not with the page.
const ScrollRoomScene = dynamic(() => import("@/three/scenes/ScrollRoomScene"), { ssr: false });

type Ticker = ComponentType<{ value: number; className?: string }>;

const STEPS = [
  {
    title: "Choose your room",
    body: "Start from a living room, bedroom, kitchen or home office at true scale — or enter the dimensions of your own.",
    tags: ["Living", "Bedroom", "Kitchen", "Office"],
    Icon: LayoutTemplate,
  },
  {
    title: "Make it yours in 3D",
    body: "Place, move and rotate furniture, try wall colours, floors and fabrics, and look at the result from every angle.",
    tags: ["Move", "Rotate", "Recolour", "Resize"],
    Icon: Armchair,
  },
  {
    title: "Watch the budget as you go",
    body: "Every piece and finish carries a real price, so your estimate updates the moment you change something.",
    tags: ["Furniture", "Finishes", "Lighting"],
    Icon: Calculator,
  },
  {
    title: "Keep it, send it, get a quote",
    body: "Your design saves in your browser as you go. Download it as a file to keep or send, and ask our designers for a detailed quotation.",
    tags: ["Autosave", "Design file", "Quote"],
    Icon: Send,
  },
];

const ROOM_LABEL = `A living room fitting itself out as you scroll: the boxes are cleared, an oak floor goes down, the walls are painted, then ${PIECES.length} pieces from the catalogue arrive one by one — ${formatPrice(ROOM_TOTAL)} in all — and the lamps come on for the evening.`;

interface Setup {
  tier: RenderTier;
  /** Reduced motion: pieces appear without moving and the camera stays still. */
  still: boolean;
}

/**
 * "How it works" as a scroll story. The section is several screens tall; its
 * content stays pinned while the visitor scrolls, and the scroll position
 * (smoothed by GSAP ScrollTrigger) drives the 3D room, the active step and
 * the running estimate. Without WebGL, the before/after renders cross-fade
 * instead, and the steps and estimate work the same.
 */
export function ScrollRoomStory() {
  const wrapper = useRef<HTMLDivElement>(null);
  const [progress] = useState(createStoryProgress);
  const [view, setView] = useState({ step: 0, landed: 0 });
  const [setup, setSetup] = useState<Setup | null>(null);
  const [ready, setReady] = useState(false);
  const [Ticker, setTicker] = useState<Ticker | null>(null);

  // About a screen before the section arrives: decide how much 3D this device gets.
  useEffect(() => {
    const el = wrapper.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        setSetup((current) => current ?? { tier: detectRenderTier(), still: prefersReducedMotion() });
      },
      { rootMargin: "100% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  // Then load GSAP (scroll) and the Magic UI ticker (estimate), and tie the story to the scroll.
  useEffect(() => {
    const el = wrapper.current;
    if (!el || !setup) return;
    let cancelled = false;
    let revert: (() => void) | null = null;
    void import("@/components/magicui/number-ticker").then((module) => {
      if (!cancelled) setTicker(() => module.NumberTicker);
    });
    void loadGsap().then(({ gsap }) => {
      if (cancelled) return;
      const state = { p: 0 };
      const update = () => {
        progress.value = state.p;
        el.style.setProperty("--story", state.p.toFixed(4));
        progress.listeners.forEach((listener) => listener());
        const next = { step: stepAt(state.p), landed: landedCount(state.p) };
        setView((current) => (current.step === next.step && current.landed === next.landed ? current : next));
      };
      const ctx = gsap.context(() => {
        gsap.to(state, {
          p: 1,
          ease: "none",
          onUpdate: update,
          scrollTrigger: { trigger: el, start: "top top", end: "bottom bottom", scrub: setup.still ? true : 0.6 },
        });
      });
      update();
      revert = () => ctx.revert();
    });
    return () => {
      cancelled = true;
      revert?.();
    };
  }, [setup, progress]);

  const onReady = useCallback(() => setReady(true), []);
  const live = setup !== null && setup.tier !== "none";
  const total = PIECE_DETAILS.slice(0, view.landed).reduce((sum, piece) => sum + piece.price, 0);
  const last = view.landed > 0 ? PIECE_DETAILS[view.landed - 1] : null;

  return (
    <>
      <div ref={wrapper} className="relative h-[330svh] lg:h-[380svh]">
        <div className="sticky top-0 flex h-svh flex-col justify-center pt-header md:pt-header-lg">
          <Container className="grid items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-10">
            <div className="lg:col-span-5">
              <p data-depth="12" className="eyebrow flex items-center gap-3 text-oat">
                <span aria-hidden className="h-px w-8 bg-current opacity-60" />
                How it works
              </p>
              <h2 id="how-title" data-depth="6" className="mt-3 font-display text-display-sm text-ivory lg:mt-5 lg:text-display-md">
                From an empty room to a signed quote.
              </h2>

              <ol className="relative mt-5 min-h-[9.5rem] lg:mt-10 lg:min-h-0">
                {/* Desktop: a hairline that fills with the scroll. */}
                <span aria-hidden className="absolute bottom-4 left-[15px] top-4 hidden w-px bg-ivory/15 lg:block">
                  <span className="block h-full w-full origin-top bg-oat" style={{ transform: "scaleY(var(--story, 0))" }} />
                </span>
                {STEPS.map(({ title, body, tags, Icon }, index) => {
                  const active = index === view.step;
                  return (
                    <li
                      key={title}
                      aria-current={active ? "step" : undefined}
                      className={cn("relative pb-0 lg:block lg:pb-5 lg:pl-12 lg:last:pb-0", active ? "block" : "hidden")}
                    >
                      <span
                        aria-hidden
                        className={cn(
                          "absolute left-0 top-0 hidden size-8 place-items-center rounded-full border font-display text-body transition-colors duration-500 lg:grid",
                          active ? "border-ivory bg-ivory text-ink" : "border-oat/40 bg-charcoal text-oat",
                        )}
                      >
                        {index + 1}
                      </span>
                      <p className="eyebrow text-ivory/60 lg:hidden">
                        Step {index + 1} of {STEPS.length}
                      </p>
                      <div className="mt-1.5 flex items-start justify-between gap-4 lg:mt-0">
                        <h3
                          className={cn(
                            "font-display text-title leading-tight transition-colors duration-500 lg:pt-0.5",
                            active ? "text-ivory" : "text-ivory/55",
                          )}
                        >
                          {title}
                        </h3>
                        <span
                          aria-hidden
                          className={cn(
                            "icon-tile icon-tile-dark hidden size-10 shrink-0 transition-opacity duration-500 sm:grid",
                            active ? "opacity-100" : "opacity-0",
                          )}
                        >
                          <Icon strokeWidth={1.4} className="size-5 text-oat" />
                        </span>
                      </div>
                      <div
                        className={cn(
                          "grid transition-[grid-template-rows,opacity] duration-500 ease-luxe",
                          active ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                        )}
                      >
                        <div className="overflow-hidden">
                          <p className="mt-2 max-w-md text-body leading-relaxed text-ivory/70">{body}</p>
                          <ul className="mt-3 hidden flex-wrap gap-2 lg:flex" aria-label={`${title} — includes`}>
                            {tags.map((tag) => (
                              <li key={tag} className="rounded-full border border-ivory/15 px-3 py-1 text-xs font-medium text-ivory/70">
                                {tag}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ol>

              <Button href="/studio" variant="light" arrow className="mt-8 hidden lg:inline-flex">
                Try the studio
              </Button>
            </div>

            <div className="lg:col-span-7">
              {/* The room card in 3D: it swivels with the story as you scroll (.story-stage), floats while
                  you read, leans toward the cursor, and the estimate hangs in front of it in depth. */}
              <div className="story-stage relative mx-auto" style={{ width: "min(100%, calc((100svh - 13rem) * 4 / 3))" }}>
                {/* Warm light behind the card that grows as the evening lamps come on. */}
                <span
                  aria-hidden
                  className="pointer-events-none absolute -inset-[12%] rounded-full blur-3xl"
                  style={{
                    background: "radial-gradient(closest-side, color-mix(in srgb, var(--color-oat) 45%, transparent), transparent)",
                    opacity: "calc(0.2 + var(--story, 0) * 0.8)",
                    transform: "translateZ(-120px)",
                  }}
                />
                <div className="float preserve-3d">
                  <Tilt max={4}>
                    <div
                      role="img"
                      aria-label={ROOM_LABEL}
                      className="tilt-frame relative aspect-[4/3] w-full overflow-hidden rounded-card bg-sand ring-1 ring-ivory/10"
                    >
                      {/* Same camera as the 3D's first frame. Without WebGL they cross-fade as you scroll. */}
                      <Image
                        src="/images/renders/before.jpg"
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 760px, 100vw"
                        className="object-cover"
                      />
                      <Image
                        src="/images/renders/after.jpg"
                        alt=""
                        fill
                        sizes="(min-width: 1024px) 760px, 100vw"
                        className="object-cover"
                        style={{ opacity: "clamp(0, calc((var(--story, 0) - 0.15) / 0.45), 1)" }}
                      />

                      {live && (
                        <div
                          className={cn("absolute inset-0 transition-opacity duration-700 ease-luxe", ready ? "opacity-100" : "opacity-0")}
                        >
                          <CanvasErrorBoundary fallback={null}>
                            <ScrollRoomScene
                              progress={progress}
                              tier={setup.tier === "high" ? "high" : "low"}
                              still={setup.still}
                              onReady={onReady}
                            />
                          </CanvasErrorBoundary>
                        </div>
                      )}
                      <span aria-hidden className="glare" />
                    </div>
                    <div
                      aria-hidden
                      className="glass absolute bottom-3 left-3 z-10 max-w-[60%] rounded-card px-3 py-2 [transform:translateZ(56px)] sm:bottom-6 sm:left-6 sm:min-w-[13rem] sm:max-w-none sm:px-5 sm:py-4"
                    >
                      <p className="eyebrow text-tiny text-stone">Furniture estimate</p>
                      <p className="mt-1 font-display text-title-sm leading-none text-ink sm:text-figure">
                        ${Ticker ? <Ticker value={total} /> : <span className="tabular-nums">{total.toLocaleString("en-US")}</span>}
                      </p>
                      <p className="mt-1.5 truncate text-caption text-stone">
                        {last ? `+ ${last.name} · ${formatPrice(last.price)}` : "Priced as each piece lands"}
                      </p>
                    </div>
                  </Tilt>
                </div>
              </div>
            </div>
          </Container>
        </div>
      </div>

      {/* After the story on phones and tablets, where the pinned panel has no room for it. */}
      <Container className="pb-20 pt-4 lg:hidden">
        <Button href="/studio" variant="light" arrow>
          Try the studio
        </Button>
      </Container>
    </>
  );
}
