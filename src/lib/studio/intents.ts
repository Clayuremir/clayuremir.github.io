"use client";

import { getFurniture } from "@/lib/data/furniture";
import { getTemplate, templatesFor, type DesignTemplate } from "./templates";
import { ADD_KEY } from "./handoff";

/**
 * Things other pages ask the studio to do when it opens:
 *  - `/studio?template=<id>` or `/studio?room=<type>` — start from a template;
 *  - "Add to my design" on a product page (sessionStorage hand-off).
 * Each is applied once, after the saved design is restored, as an undoable step.
 */
export type StudioIntent =
  | { kind: "template"; template: DesignTemplate }
  | { kind: "add"; furnitureId: string; color?: string };


function take(key: string): unknown {
  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) return null;
    window.sessionStorage.removeItem(key);
    return JSON.parse(raw);
  } catch {
    return null;
  }
}


/** The pending intent, if any (consumed: it won't apply twice). */
export function takeIntent(): StudioIntent | null {
  const params = new URLSearchParams(window.location.search);
  const templateId = params.get("template");
  const room = params.get("room");
  if (templateId || room) {
    // Drop the query so a reload doesn't start over from the template.
    window.history.replaceState(null, "", window.location.pathname);
    const template = (templateId && getTemplate(templateId)) || (room && templatesFor(room as DesignTemplate["room"])[0]) || null;
    if (template) return { kind: "template", template };
  }

  const add = take(ADD_KEY) as { furnitureId?: unknown; color?: unknown } | null;
  const product = typeof add?.furnitureId === "string" ? getFurniture(add.furnitureId) : undefined;
  if (product) {
    const color = product.colors.find((c) => c.hex === add?.color)?.hex;
    return { kind: "add", furnitureId: product.id, color };
  }
  return null;
}
