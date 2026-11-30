import { ScrollRoomStory } from "./ScrollRoomStory";

/**
 * "How it works": the four steps told as a scroll story, with the 3D room
 * fitting itself out beside them (see ScrollRoomStory and ScrollRoomScene).
 */
export function HowItWorks() {
  return (
    <section aria-labelledby="how-title" className="overflow-x-clip bg-charcoal text-ivory">
      <ScrollRoomStory />
    </section>
  );
}
