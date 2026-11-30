"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { cn } from "@/lib/utils/cn";

interface CarouselProps {
  label: string;
  children: ReactNode;
  footer?: ReactNode;
  className?: string;
}

/**
 * Native horizontal scroller (touch/trackpad friendly, snap points) with
 * previous/next buttons. The track sits inside the page container, so it is
 * centred like the heading above it; the items size themselves so that whole
 * cards fill the width (see FeaturedFurniture).
 */
export function Carousel({ label, children, footer, className }: CarouselProps) {
  const track = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: false });

  const measure = useCallback(() => {
    const el = track.current;
    if (!el) return;
    setEdges({ start: el.scrollLeft <= 4, end: el.scrollLeft + el.clientWidth >= el.scrollWidth - 4 });
  }, []);

  useEffect(() => {
    const el = track.current;
    if (!el) return;
    const frame = requestAnimationFrame(measure);
    el.addEventListener("scroll", measure, { passive: true });
    window.addEventListener("resize", measure);
    return () => {
      cancelAnimationFrame(frame);
      el.removeEventListener("scroll", measure);
      window.removeEventListener("resize", measure);
    };
  }, [measure]);

  const scrollBy = (direction: 1 | -1) => {
    const el = track.current;
    if (!el) return;
    const card = el.querySelector<HTMLElement>(":scope > *");
    const step = card ? card.offsetWidth + 24 : el.clientWidth * 0.8;
    el.scrollBy({ left: direction * step, behavior: "smooth" });
  };

  return (
    <div className={className}>
      <Container>
        {/* Room above and below for the cards' lift and shadow (the scroller clips), with the outer spacing unchanged. */}
        <div
          ref={track}
          role="region"
          aria-label={label}
          tabIndex={0}
          className="no-scrollbar -mb-8 -mt-6 flex snap-x snap-mandatory gap-6 overflow-x-auto pb-10 pt-6"
        >
          {children}
        </div>
      </Container>
      <Container className="mt-10 flex items-center justify-between gap-6">
        <div>{footer}</div>
        <div className="flex items-center gap-2">
          {[
            { dir: -1 as const, Icon: ArrowLeft, text: "Previous", disabled: edges.start },
            { dir: 1 as const, Icon: ArrowRight, text: "Next", disabled: edges.end },
          ].map(({ dir, Icon, text, disabled }) => (
            <button
              key={text}
              type="button"
              onClick={() => scrollBy(dir)}
              disabled={disabled}
              aria-label={`${text} items`}
              className={cn(
                "grid size-12 place-items-center rounded-full border border-ink/15 text-ink transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory",
                "disabled:pointer-events-none disabled:opacity-30",
              )}
            >
              <Icon aria-hidden strokeWidth={1.5} className="size-4" />
            </button>
          ))}
        </div>
      </Container>
    </div>
  );
}
