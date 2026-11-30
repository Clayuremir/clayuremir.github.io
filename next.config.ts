import type { NextConfig } from "next";

/**
 * GitHub Pages build (`GITHUB_PAGES=true npm run build`): a static export in
 * `out/`, served from https://<user>.github.io/<repo>/ — so every URL gets the
 * repository name as its base path. The normal build (Netlify, `next start`)
 * is unchanged.
 */
const pages = process.env.GITHUB_PAGES === "true";
const basePath = pages ? (process.env.PAGES_BASE_PATH ?? "/DreamRoom-3D") : "";

const nextConfig: NextConfig = {
  // Partial prerendering (part of Cache Components) needs a server, so the
  // static export builds every page whole instead — same pages, same output.
  cacheComponents: !pages,
  partialPrefetching: !pages,
  // `page.dev.tsx`: the development-only render rigs under /dev.
  pageExtensions: ["tsx", "ts", "dev.tsx"],
  ...(pages && {
    output: "export",
    basePath,
    // GitHub Pages can't serve both furniture.html and the furniture/ folder
    // (the product pages) at /furniture; furniture/index.html works.
    trailingSlash: true,
    // Leaves out the dev rigs (they need Cache Components) and robots.ts /
    // sitemap.ts: a static export can't build those route handlers, and under
    // /<repo>/ crawlers never read them anyway (robots.txt only counts at the
    // root of the domain).
    pageExtensions: ["tsx"],
  }),
  env: {
    NEXT_PUBLIC_BASE_PATH: basePath,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "images.unsplash.com",
        pathname: "/**",
      },
    ],
    qualities: [70, 80],
    // A static export has no image optimiser: see the loader for what it does instead.
    ...(pages && { loader: "custom", loaderFile: "./src/lib/utils/imageLoader.ts" }),
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
