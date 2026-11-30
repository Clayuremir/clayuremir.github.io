import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "3D Studio",
  description: "Design your room in real-time 3D: furniture, finishes, lighting and a live budget.",
};

/** Full-screen application shell — no marketing nav, footer or smooth scroll. */
export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <div className="min-h-dvh bg-linen">{children}</div>;
}
