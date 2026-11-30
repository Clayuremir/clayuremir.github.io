"use client";

import { useState, type ComponentType } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { testimonials } from "@/lib/data/testimonials";
import type { Testimonial } from "@/types";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils/cn";

import { StoryContent } from "./TestimonialStory";

type Animated = ComponentType<{ story: Testimonial }>;

export function Testimonials() {
  const [index, setIndex] = useState(0);
  // Motion only loads once someone changes story; until it has arrived, stories switch as plain HTML.
  const [Animated, setAnimated] = useState<Animated | null>(null);
  const count = testimonials.length;
  const current = testimonials[index];
  const show = (next: number) => {
    setIndex(next);
    if (!Animated) void import("./AnimatedStory").then((module) => setAnimated(() => module.default));
  };
  const go = (step: number) => show((index + step + count) % count);

  return (
    <section aria-labelledby="stories-title" className="bg-ivory py-24 md:py-36">
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between gap-10 lg:col-span-4">
          <SectionHeading eyebrow="Client stories" title={<span id="stories-title">Heard in the rooms we designed.</span>} />
          <div className="flex items-center gap-5">
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label="Previous story"
                className="grid size-12 place-items-center rounded-full border border-ink/15 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
              >
                <ArrowLeft aria-hidden strokeWidth={1.5} className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label="Next story"
                className="grid size-12 place-items-center rounded-full border border-ink/15 transition-colors duration-300 hover:border-ink hover:bg-ink hover:text-ivory"
              >
                <ArrowRight aria-hidden strokeWidth={1.5} className="size-4" />
              </button>
            </div>
            <p className="text-sm tabular-nums text-stone" aria-hidden>
              <span className="text-ink">{String(index + 1).padStart(2, "0")}</span> / {String(count).padStart(2, "0")}
            </p>
          </div>
        </div>

        <div className="lg:col-span-7 lg:col-start-6">
          <span aria-hidden className="block font-display text-[120px] leading-[0.6] text-oak/40">
            &ldquo;
          </span>
          <div aria-live="polite" className="relative mt-2 min-h-[300px] sm:min-h-[260px] md:min-h-[240px]">
            {Animated ? (
              <Animated story={current} />
            ) : (
              <figure>
                <StoryContent story={current} />
              </figure>
            )}
          </div>
          <div className="mt-10 flex gap-2" role="tablist" aria-label="Choose a story">
            {testimonials.map((t, i) => (
              <button
                key={t.id}
                type="button"
                role="tab"
                aria-selected={i === index}
                aria-label={`Story ${i + 1}: ${t.name}`}
                onClick={() => show(i)}
                className="group py-3"
              >
                <span
                  className={cn(
                    "block h-px w-10 transition-colors duration-500",
                    i === index ? "bg-ink" : "bg-ink/15 group-hover:bg-ink/40",
                  )}
                />
              </button>
            ))}
          </div>
        </div>
      </Container>
    </section>
  );
}
