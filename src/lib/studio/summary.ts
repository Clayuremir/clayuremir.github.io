import type { RoomConfig, StudioDesign } from "@/types";
import { computeBudget } from "@/lib/calculations/budget";
import { getFloorMaterial } from "@/lib/data/materials";
import { ROOM_LABELS } from "@/lib/data/catalog";
import { formatPrice } from "@/lib/utils/format";
import { roomArea } from "./room";


/** "Living room · 6.0 × 5.0 m · 30.0 m²" */
export function roomSummary(room: RoomConfig) {
  return `${ROOM_LABELS[room.type]} · ${room.width.toFixed(1)} × ${room.depth.toFixed(1)} m · ${roomArea(room).toFixed(1)} m²`;
}

/**
 * Plain-text version of a design and its estimate — used when a request has
 * to go by email (no database connected), so the designer still gets the
 * full picture.
 */
export function designSummaryText(design: StudioDesign) {
  const budget = computeBudget(design);
  const lines = [
    `Design: ${design.projectName}`,
    `Room: ${roomSummary(design.room)}`,
    "",
    "Furniture:",
    ...budget.furniture.lines.map((line) => `- ${line.name} × ${line.qty} — ${formatPrice(line.amount)}`),
    `Floor: ${getFloorMaterial(design.floor).name} — ${formatPrice(budget.floor.amount)}`,
    `Walls: ${formatPrice(budget.walls.subtotal)}`,
    `Delivery & assembly: ${formatPrice(budget.delivery)}`,
    `Estimate: ${formatPrice(budget.total)}`,
  ];
  return lines.join("\n");
}

/** A mailto: URL with an encoded subject and body. */
export function mailtoUrl(to: string, subject: string, body: string) {
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/** Hand a prepared email to the visitor's email app. */
export function openEmailDraft(to: string, subject: string, body: string) {
  window.location.assign(mailtoUrl(to, subject, body));
}
