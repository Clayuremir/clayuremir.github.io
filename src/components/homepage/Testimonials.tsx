"use client";

import { useState, type ComponentType } from "react";
import dynamic from "next/dynamic";
import { ArrowLeft, ArrowRight, ArrowUpRight, PenLine } from "lucide-react";
import { site } from "@/lib/data/site";
import { testimonials } from "@/lib/data/testimonials";
import type { Testimonial } from "@/types";
import { Button } from "@/components/ui/Button";
import { Container } from "@/components/ui/Container";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { cn } from "@/lib/utils/cn";

import { StoryContent } from "./TestimonialStory";

type Animated = ComponentType<{ story: Testimonial }>;

// The review form (and its validator) loads when someone heads for the button, not with the page.
const loadReviewDialog = () => import("@/components/reviews/ReviewDialog");
const ReviewDialog = dynamic(() => loadReviewDialog().then((module) => module.ReviewDialog), { ssr: false });

export function Testimonials() {
  const [reviewOpen, setReviewOpen] = useState(false);
  const [reviewUsed, setReviewUsed] = useState(false);
  const openReview = () => {
    setReviewUsed(true);
    setReviewOpen(true);
  };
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
    <section aria-labelledby="stories-title" className="bg-ivory py-section md:py-section-lg">
      <Container className="grid gap-14 lg:grid-cols-12 lg:gap-10">
        <div className="flex flex-col justify-between gap-10 lg:col-span-4">
          <div>
            <SectionHeading
              eyebrow="Client stories"
              title={<span id="stories-title">Heard in the rooms we designed.</span>}
              description="Sample stories for now: DreamRoom 3D is a demo studio, so these clients are made up. Real reviews will replace them as they come in."
            />
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
              <Button
                variant="secondary"
                size="sm"
                onClick={openReview}
                onPointerEnter={() => void loadReviewDialog()}
                onFocus={() => void loadReviewDialog()}
              >
                <PenLine aria-hidden strokeWidth={1.6} className="size-4" />
                Write a review
              </Button>
              {site.reviewsUrl && (
                <a
                  href={site.reviewsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="link-underline inline-flex items-center gap-1.5 pb-0.5 text-ui font-semibold text-ink"
                >
                  Read all reviews
                  <ArrowUpRight aria-hidden strokeWidth={1.6} className="size-4" />
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
              )}
            </div>
          </div>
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
          {/* The quote mark as a raised ornament that floats and sits deeper in the parallax. */}
          <span
            aria-hidden
            data-depth="-22"
            className="float block font-display text-ornament leading-[0.6] text-oak/40 [text-shadow:0_1px_0_rgb(255_255_255/0.9),0_18px_30px_rgb(29_25_21/0.14)]"
          >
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
      {reviewUsed && <ReviewDialog open={reviewOpen} onClose={() => setReviewOpen(false)} />}
    </section>
  );
}
