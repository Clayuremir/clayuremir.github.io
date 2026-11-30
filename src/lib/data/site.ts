import type { NavLink } from "@/types";

/**
 * Brand + contact details. The address, phone and email are demo values for
 * this portfolio build — replace them before using the site commercially.
 */
export const site = {
  name: "DreamRoom 3D",
  wordmark: "DREAMROOM",
  tagline: "Design Your Space. Experience Your Dream.",
  description:
    "Explore interior rooms in real-time 3D, customise furniture, walls, floors and lighting, see your budget update live, and request a quotation from our designers.",
  email: "hello@dreamroom3d.studio",
  phone: "+1 (555) 014-2290",
  address: ["Studio 4, 21 Linen Lane", "Copenhagen 1150, Denmark"],
  hours: "Mon–Sat · 9:00–18:00 CET",
  /**
   * The studio's public review page (Google, Trustpilot…). When set, Client
   * stories links to it next to "Write a review"; when null, the link is left out.
   */
  reviewsUrl: null as string | null,
} as const;

export const primaryNav: NavLink[] = [
  { label: "Rooms", href: "/rooms" },
  { label: "3D Studio", href: "/studio" },
  { label: "Furniture", href: "/furniture" },
  { label: "Projects", href: "/projects" },
  { label: "About", href: "/about" },
];

export const footerNav: { title: string; links: NavLink[] }[] = [
  {
    title: "Explore",
    links: [
      { label: "Rooms", href: "/rooms" },
      { label: "3D Studio", href: "/studio" },
      { label: "Furniture", href: "/furniture" },
      { label: "Projects", href: "/projects" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About", href: "/about" },
      { label: "Contact", href: "/contact" },
      { label: "Book a consultation", href: "/contact" },
    ],
  },
];
