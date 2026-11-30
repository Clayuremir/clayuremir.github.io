/**
 * Absolute site URL for metadata, the sitemap and structured data.
 * Set NEXT_PUBLIC_SITE_URL for a custom domain; on Netlify the build-time
 * `URL` variable (the site's primary URL) is used automatically.
 */
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? process.env.URL ?? "http://localhost:3000").replace(/\/$/, "");

export const absoluteUrl = (path: string) => `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;
