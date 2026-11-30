import { clsx, type ClassValue } from "clsx";
import { extendTailwindMerge } from "tailwind-merge";

/**
 * tailwind-merge must know our named tokens from globals.css; otherwise it
 * reads a size like `text-ui` as a colour and drops it when a `text-ink`
 * follows. Keep these lists in step with the @theme block.
 */
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      text: [
        "display-xl",
        "display-lg",
        "display-md",
        "display-sm",
        "quote",
        "title-xs",
        "title-sm",
        "title",
        "title-lg",
        "title-xl",
        "figure",
        "figure-lg",
        "ornament",
        "micro",
        "tiny",
        "caption",
        "note",
        "ui",
        "body-sm",
        "body",
        "lead",
      ],
      spacing: ["gutter", "gutter-lg", "header", "header-lg", "section", "section-lg", "block", "block-lg", "band", "band-lg"],
      container: ["page", "content"],
      radius: ["card", "field"],
    },
  },
});

/** Merge conditional class names and resolve Tailwind conflicts. */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
