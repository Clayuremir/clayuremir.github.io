/**
 * Sanity checks for the studio room templates (src/lib/studio/templates.ts):
 * each one must pass the design validator unchanged, keep every piece inside
 * the room, and have no two floor pieces overlapping (rugs excepted; chairs
 * and stools may tuck under tables and worktops).
 *
 *   npm run check:templates
 */
import { getFurniture } from "../src/lib/data/furniture";
import { parseDesign } from "../src/lib/studio/persistence";
import { footprint, halfExtents, placementOf } from "../src/lib/studio/placement";
import { TEMPLATES } from "../src/lib/studio/templates";

const TOLERANCE = 0.01; // metres of allowed touching
/** Seats that slide under a table or worktop edge. */
const TUCKS_UNDER = new Set(["halo-dining-chair", "halo-counter-stool", "arc-desk-chair"]);
let problems = 0;
const fail = (message: string) => {
  problems++;
  console.error(`  ✗ ${message}`);
};

for (const template of TEMPLATES) {
  console.log(`${template.id} (${template.room})`);
  const parsed = parseDesign(JSON.parse(JSON.stringify(template.design)));
  if (!parsed) {
    fail("does not pass the design validator");
    continue;
  }
  if (parsed.layout.length !== template.design.layout.length) fail("lost pieces during validation (unknown furniture id?)");
  if (template.design.room.type !== template.room) fail(`room.type is ${template.design.room.type}`);

  const { room } = parsed;
  const boxes = parsed.layout.flatMap((item) => {
    const product = getFurniture(item.furnitureId)!;
    const { position, rotationY } = placementOf(item, product, room);
    const size = footprint(product, item.scale ?? 1);
    // Where the template asked for the piece vs where the room's constraints put it.
    if (!item.wall) {
      const halfW = room.width / 2;
      const halfD = room.depth / 2;
      const askedX = item.x.from === "left" ? -halfW + item.x.value : item.x.from === "right" ? halfW - item.x.value : item.x.value;
      const askedZ = item.z.from === "back" ? -halfD + item.z.value : item.z.from === "front" ? halfD - item.z.value : item.z.value;
      if (Math.hypot(askedX - position[0], askedZ - position[2]) > 0.03) {
        fail(`${item.uid}: moved by the room constraints to (${position[0].toFixed(2)}, ${position[2].toFixed(2)})`);
      }
    }
    if (item.wall) return [];
    const rug = product.category === "decor" && product.dimensions.h <= 2;
    const e = halfExtents(size.w, size.d, rotationY);
    return rug ? [] : [{ uid: item.uid, id: product.id, category: product.category, x: position[0], z: position[2], ex: e.hx, ez: e.hz }];
  });

  for (let i = 0; i < boxes.length; i++) {
    for (let j = i + 1; j < boxes.length; j++) {
      const a = boxes[i];
      const b = boxes[j];
      const tucks = (p: typeof a, q: typeof a) => TUCKS_UNDER.has(p.id) && (q.category === "tables" || q.category === "kitchen");
      if (tucks(a, b) || tucks(b, a)) continue;
      const overlapX = a.ex + b.ex - Math.abs(a.x - b.x);
      const overlapZ = a.ez + b.ez - Math.abs(a.z - b.z);
      if (overlapX > TOLERANCE && overlapZ > TOLERANCE) {
        fail(`${a.uid} overlaps ${b.uid} by ${(overlapX * 100).toFixed(0)} × ${(overlapZ * 100).toFixed(0)} cm`);
      }
    }
  }
}

if (problems) {
  console.error(`\n${problems} problem(s).`);
  process.exitCode = 1;
} else {
  console.log(`\nAll ${TEMPLATES.length} templates OK.`);
}
