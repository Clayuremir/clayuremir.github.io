import type { Testimonial } from "@/types";

/** Demo testimonials for the portfolio build — fictional clients. */
export const testimonials: Testimonial[] = [
  {
    id: "amira-jonas",
    quote:
      "We'd been arguing about the sofa for months. Seeing it in our own living room, at the right size and in three fabrics, settled it in ten minutes.",
    name: "Amira & Jonas K.",
    project: "Living room",
    location: "Copenhagen",
  },
  {
    id: "priya",
    quote:
      "The live budget changed how I shopped. I could swap a marble floor for oak and immediately see what it saved me — no spreadsheets, no surprises.",
    name: "Priya Raman",
    project: "Kitchen renovation",
    location: "Singapore",
  },
  {
    id: "daniel",
    quote:
      "I sent the design to my contractor and my mother on the same afternoon. Both understood exactly what I wanted, which has never happened before.",
    name: "Daniel Okafor",
    project: "Home office",
    location: "Lagos",
  },
  {
    id: "sofia",
    quote:
      "Our designer took the room I'd built in the studio and refined it rather than starting over. The final quote landed within four percent of my estimate.",
    name: "Sofia Marchetti",
    project: "Bedroom suite",
    location: "Milan",
  },
];
