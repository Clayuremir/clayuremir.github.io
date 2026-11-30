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

/** The quote and attribution of one client story (shared by the static and animated variants). */
export function StoryContent({ story }: { story: Testimonial }) {
  return (
    <>
      <blockquote className="font-display text-[clamp(1.6rem,2.8vw,2.6rem)] leading-[1.18] text-ink">{story.quote}</blockquote>
      <figcaption className="mt-10 flex items-center gap-4">
        <span aria-hidden className="grid size-12 place-items-center rounded-full bg-sand font-display text-lg text-walnut">
          {initials(story.name)}
        </span>
        <span>
          <span className="block text-[15px] font-semibold text-ink">{story.name}</span>
          <span className="block text-sm text-stone">
            {story.project} · {story.location}
          </span>
        </span>
      </figcaption>
    </>
  );
}
