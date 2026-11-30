import { notFound } from "next/navigation";
import { TEMPLATES, getTemplate } from "@/lib/studio/templates";
import { TemplateRig } from "./TemplateRig";

/**
 * Development-only rig: renders a studio template full-screen with no UI, so
 * the stills on /rooms and in "Start a new design" come from the real scene.
 * Returns 404 in production builds.
 */
export const instant = false;

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ id: template.id }));
}

export default async function TemplateRenderPage({ params }: { params: Promise<{ id: string }> }) {
  if (process.env.NODE_ENV === "production") notFound();
  const { id } = await params;
  if (!getTemplate(id)) notFound();
  return <TemplateRig id={id} />;
}
