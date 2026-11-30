/**
 * next/image loader for the GitHub Pages build (next.config.ts), where there is
 * no Next.js image optimiser:
 *  - Unsplash photos are resized and converted by Unsplash's own CDN;
 *  - the site's own images (already sized and compressed in public/images)
 *    are served as they are, under the site's base path.
 */
const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export default function imageLoader({ src, width, quality }: { src: string; width: number; quality?: number }) {
  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    return url.toString();
  }
  return src.startsWith("/") ? `${BASE_PATH}${src}` : src;
}
