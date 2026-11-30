"use client";

import { AnimatePresence, LazyMotion, MotionConfig, m } from "motion/react";
import type { Testimonial } from "@/types";
import { loadMotionFeatures } from "@/lib/motion/lazyFeatures";
import { StoryContent } from "./TestimonialStory";

/** Motion crossfade between stories. Loaded only once the visitor changes story. */
export default function AnimatedStory({ story }: { story: Testimonial }) {
  return (
    <MotionConfig reducedMotion="user">
      <LazyMotion features={loadMotionFeatures} strict>
        <AnimatePresence mode="wait" initial={false}>
          <m.figure
            key={story.id}
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
          >
            <StoryContent story={story} />
          </m.figure>
        </AnimatePresence>
      </LazyMotion>
    </MotionConfig>
  );
}
