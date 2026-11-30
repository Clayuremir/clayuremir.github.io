import type { Testimonial } from "@/types";

function initials(name: string) {
  return name
    .replace(/&.*$/, "")
    .split(" ")
    .filter(Boolean)
    .map((part) => part[0])
    .join("")
    .slice(0, 2);
}

/**
 * The quote and attribution of one client story (shared by the static and
 * animated variants). The stories are samples for this demo studio, and each
 * one says so next to the name.
 */
export function StoryContent({ story }: { story: Testimonial }) {
  return (
    <>
      <blockquote className="font-display text-quote text-ink">{story.quote}</blockquote>
      <figcaption className="mt-10 flex items-center gap-4">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-sand font-display text-lg text-walnut">
          {initials(story.name)}
        </span>
        <span>
          <span className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="text-body font-semibold text-ink">{story.name}</span>
            <span className="eyebrow rounded-full border border-ink/15 px-2 py-0.5 text-micro text-stone">Sample</span>
          </span>
          <span className="block text-sm text-stone">
            {story.project} · {story.location}
          </span>
        </span>
      </figcaption>
    </>
  );
}
