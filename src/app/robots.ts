import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/utils/siteUrl";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/dev/"] },
    sitemap: absoluteUrl("/sitemap.xml"),
  };
}
