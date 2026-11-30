import type { MetadataRoute } from "next";
import { furniture } from "@/lib/data/furniture";
import { absoluteUrl } from "@/lib/utils/siteUrl";

/** Every public page (the dev-only render rigs are left out). */
export default function sitemap(): MetadataRoute.Sitemap {
  const pages: { path: string; priority: number }[] = [
    { path: "/", priority: 1 },
    { path: "/studio", priority: 0.9 },
    { path: "/furniture", priority: 0.8 },
    { path: "/rooms", priority: 0.8 },
    { path: "/projects", priority: 0.6 },
    { path: "/about", priority: 0.5 },
    { path: "/contact", priority: 0.6 },
  ];
  return [
    ...pages.map(({ path, priority }) => ({ url: absoluteUrl(path), changeFrequency: "monthly" as const, priority })),
    ...furniture.map((item) => ({ url: absoluteUrl(`/furniture/${item.id}`), changeFrequency: "monthly" as const, priority: 0.7 })),
  ];
}
