import { notFound } from "next/navigation";
import { RenderRig } from "./RenderRig";
import { SHOTS, type Shot } from "./shots";

/**
 * Development-only render rig. Renders one fixed camera shot of the hero room
 * full-screen so stills (hero poster, before/after) can be captured from the
 * real engine. Returns 404 in production builds.
 */
// A tooling route: blocking navigation is fine, no instant-shell validation needed.
export const instant = false;

export function generateStaticParams() {
  return SHOTS.map((shot) => ({ shot }));
}

export default async function RenderPage({ params }: { params: Promise<{ shot: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { shot } = await params;
  if (!SHOTS.includes(shot as Shot)) notFound();
  return <RenderRig shot={shot as Shot} />;
}
