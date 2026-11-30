"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ChevronsLeftRight } from "lucide-react";
import { loadGsap, prefersReducedMotion } from "@/lib/motion/gsap";
import { cn } from "@/lib/utils/cn";

interface Img {
  src: string;
  alt: string;
}

/**
 * Before/after comparison. A transparent range input covers the frame, so
 * mouse drag, touch drag, click-to-jump and keyboard arrows all work natively.
 * On first view the handle sweeps once to hint that it can be dragged.
 */
export function CompareSlider({ before, after }: { before: Img; after: Img }) {
  const root = useRef<HTMLDivElement>(null);
  const [position, setPosition] = useState(50);
  const touched = useRef(false);

  // A one-time hint sweep (GSAP timeline, loaded lazily) when the slider first comes into view.
  useEffect(() => {
    const el = root.current;
    if (!el || prefersReducedMotion()) return;
    let cancelled = false;
    let revert: (() => void) | null = null;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        void loadGsap().then(({ gsap }) => {
          if (cancelled || touched.current) return;
          const proxy = { value: 50 };
          const ctx = gsap.context(() => {
            gsap
              .timeline()
              .to(proxy, { value: 28, duration: 0.9, ease: "power2.inOut" })
              .to(proxy, { value: 66, duration: 1.1, ease: "power2.inOut" })
              .to(proxy, { value: 50, duration: 0.8, ease: "power2.out" })
              .eventCallback("onUpdate", () => {
                if (!touched.current) setPosition(proxy.value);
              });
          });
          revert = () => ctx.revert();
        });
      },
      { rootMargin: "0px 0px -30% 0px" },
    );
    observer.observe(el);
    return () => {
      cancelled = true;
      observer.disconnect();
      revert?.();
    };
  }, []);

  const sizes = "(min-width: 1024px) 66vw, 100vw";

  return (
    // Folds up out of depth as it scrolls into view (scroll-driven, CSS only); no tilt, since it is dragged.
    <div ref={root} className="depth-in relative aspect-[4/3] select-none overflow-hidden rounded-card bg-sand shadow-lift">
      <Image src={after.src} alt={after.alt} fill sizes={sizes} className="object-cover" />
      <div className="absolute inset-0" style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}>
        <Image src={before.src} alt={before.alt} fill sizes={sizes} className="object-cover" />
      </div>

      <span
        className={cn(
          "eyebrow pointer-events-none absolute left-4 top-4 rounded-full bg-ink/70 px-3 py-1.5 text-tiny text-ivory backdrop-blur-sm transition-opacity duration-300",
          position < 14 && "opacity-0",
        )}
      >
        Before
      </span>
      <span
        className={cn(
          "eyebrow pointer-events-none absolute right-4 top-4 rounded-full bg-ivory/85 px-3 py-1.5 text-tiny text-ink backdrop-blur-sm transition-opacity duration-300",
          position > 86 && "opacity-0",
        )}
      >
        After
      </span>

      <div aria-hidden className="pointer-events-none absolute inset-y-0 w-px bg-ivory/90" style={{ left: `${position}%` }}>
        <span className="absolute left-1/2 top-1/2 grid size-12 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full bg-ivory text-ink shadow-lift">
          <ChevronsLeftRight strokeWidth={1.5} className="size-5" />
        </span>
      </div>

      <input
        type="range"
        min={0}
        max={100}
        step={0.5}
        value={position}
        onChange={(event) => {
          touched.current = true;
          setPosition(Number(event.target.value));
        }}
        aria-label="Compare before and after"
        aria-valuetext={`${Math.round(position)}% before`}
        className="absolute inset-0 size-full cursor-ew-resize appearance-none opacity-0"
      />
    </div>
  );
}
