import { notFound } from "next/navigation";
import { TEMPLATES, getTemplate } from "@/lib/studio/templates";
import { TemplateRig } from "../TemplateRig";

/** Development-only: the template's room empty, from the same camera (before/after pairs). */
export const instant = false;

export function generateStaticParams() {
  return TEMPLATES.map((template) => ({ id: template.id }));
}

export default async function TemplateBeforePage({ params }: PageProps<"/dev/template/[id]/before">) {
  if (process.env.NODE_ENV === "production") notFound();
  const { id } = await params;
  if (!getTemplate(id)) notFound();
  return <TemplateRig id={id} before />;
}
