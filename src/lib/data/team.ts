import { unsplash } from "@/lib/utils/images";

/** Demo team for the About page — names and portraits are illustrative (Unsplash). */
export const team = [
  {
    name: "Freja Holm",
    role: "Founder & creative director",
    bio: "Trained as an interior architect; spent ten years drawing rooms clients couldn't picture until they were built.",
    image: unsplash("1494790108377-be9c29b29330", 800),
  },
  {
    name: "Mateo Reyes",
    role: "Head of 3D",
    bio: "Real-time graphics engineer. Makes sure a sofa in the studio is the size, colour and price of the one that arrives.",
    image: unsplash("1507003211169-0a1dd7228f2d", 800),
  },
  {
    name: "Jonas Weber",
    role: "Lead interior designer",
    bio: "Turns studio sketches into rooms that work: circulation, light, storage, and where the cables go.",
    image: unsplash("1500648767791-00dcc994a43e", 800),
  },
  {
    name: "Amara Lund",
    role: "Sourcing & client care",
    bio: "Your contact from first quote to final cushion — lead times, deliveries and fitting days.",
    image: unsplash("1544005313-94ddf0286df2", 800),
  },
];
