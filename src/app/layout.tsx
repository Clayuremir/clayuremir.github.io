import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { site } from "@/lib/data/site";
import { SITE_URL } from "@/lib/utils/siteUrl";
import "./globals.css";

// Self-hosted (src/app/fonts, OFL): no build-time fetch from Google Fonts, which
// also breaks Turbopack builds on some CI hosts. next/font still generates
// size-adjusted fallbacks, so swapping in the web font doesn't shift layout.
const display = localFont({
  src: [
    { path: "./fonts/instrument-serif-latin-400-normal.woff2", weight: "400", style: "normal" },
    { path: "./fonts/instrument-serif-latin-400-italic.woff2", weight: "400", style: "italic" },
  ],
  variable: "--font-instrument-serif",
  display: "swap",
  fallback: ["Iowan Old Style", "Times New Roman", "serif"],
});

const sans = localFont({
  src: "./fonts/manrope-latin-wght-normal.woff2",
  weight: "200 800",
  variable: "--font-manrope",
  display: "swap",
  fallback: ["ui-sans-serif", "system-ui", "Segoe UI", "sans-serif"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${site.name} — ${site.tagline}`,
    template: `%s — ${site.name}`,
  },
  description: site.description,
  applicationName: site.name,
  openGraph: {
    type: "website",
    siteName: site.name,
    title: `${site.name} — ${site.tagline}`,
    description: site.description,
    images: [{ url: "/images/og.jpg", width: 1200, height: 630, alt: "A living room rendered in DreamRoom 3D" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#faf7f2",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-dvh bg-ivory font-sans text-ink antialiased">{children}</body>
    </html>
  );
}
