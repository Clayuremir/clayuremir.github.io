import type { RoomCategory } from "@/types";
import { unsplash } from "@/lib/utils/images";

export const rooms: RoomCategory[] = [
  {
    id: "living",
    name: "Living Room",
    tagline: "Gather, unwind, entertain",
    description:
      "Sofas, lounge chairs and low tables arranged around light, conversation and the way you actually spend your evenings.",
    image: unsplash("1600210491892-03d54c0aaf87"),
    typicalBudget: [6500, 24000],
  },
  {
    id: "bedroom",
    name: "Bedroom",
    tagline: "Quiet, layered, restful",
    description:
      "Soft textiles, warm timber and a calm palette. Plan the bed, wardrobe and bedside lighting around the morning light.",
    image: unsplash("1617325247661-675ab4b64ae2"),
    typicalBudget: [4800, 18000],
  },
  {
    id: "kitchen",
    name: "Kitchen",
    tagline: "Made for slow mornings",
    description:
      "Islands, stone worktops and open shelving. Test finishes side by side before a single cabinet is ordered.",
    image: unsplash("1600585152220-90363fe7e115"),
    typicalBudget: [12000, 48000],
  },
  {
    id: "office",
    name: "Home Office",
    tagline: "Focus, by design",
    description:
      "A desk where the light falls right, storage that hides the clutter, and a chair you can sit in all day.",
    image: unsplash("1611269154421-4e27233ac5c7"),
    typicalBudget: [2800, 11000],
  },
];

export function getRoom(id: string) {
  return rooms.find((room) => room.id === id);
}
