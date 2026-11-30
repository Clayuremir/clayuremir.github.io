/**
 * Canvas painters for procedural surfaces — no three.js here, so the studio UI
 * can show swatch previews of exactly the textures the scene uses without
 * pulling three.js into the interface bundle.
 *
 * Every canvas is painted once from a seeded RNG keyed by its name (identical
 * on every load) and cached for the lifetime of the page.
 */
import type { FloorMaterialId, WallMaterialId } from "@/types";

export type Rand = () => number;
export type Painter = (ctx: CanvasRenderingContext2D, w: number, h: number, rand: Rand) => void;

export function hashString(value: string) {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

/** Mulberry32 — tiny deterministic PRNG. */
export function seeded(seed: number): Rand {
  let s = seed;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const canvases = new Map<string, HTMLCanvasElement>();

/** Paint (once) and return the canvas for `key`. */
export function paintCanvas(key: string, width: number, height: number, paint: Painter) {
  const hit = canvases.get(key);
  if (hit) return hit;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) throw new Error("2D canvas unavailable");
  paint(ctx, width, height, seeded(hashString(key)));
  canvases.set(key, canvas);
  return canvas;
}

/* ───────────────────────── helpers ───────────────────────── */

export function addNoise(ctx: CanvasRenderingContext2D, w: number, h: number, amount: number, rand: Rand, mono = true) {
  const image = ctx.getImageData(0, 0, w, h);
  const data = image.data;
  for (let i = 0; i < data.length; i += 4) {
    const n = (rand() - 0.5) * amount;
    data[i] += n;
    data[i + 1] += mono ? n : (rand() - 0.5) * amount;
    data[i + 2] += mono ? n : (rand() - 0.5) * amount;
  }
  ctx.putImageData(image, 0, 0);
}

export function softBlobs(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  rand: Rand,
  count: number,
  tones: string[],
  alpha: [number, number],
  radius: [number, number],
) {
  for (let i = 0; i < count; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = radius[0] + rand() * (radius[1] - radius[0]);
    const tone = tones[Math.floor(rand() * tones.length)];
    const a = alpha[0] + rand() * (alpha[1] - alpha[0]);
    // Draw wrapped copies so the texture tiles seamlessly.
    for (const dx of [-w, 0, w]) {
      for (const dy of [-h, 0, h]) {
        const g = ctx.createRadialGradient(x + dx, y + dy, 0, x + dx, y + dy, r);
        g.addColorStop(0, `rgba(${tone},${a})`);
        g.addColorStop(1, `rgba(${tone},0)`);
        ctx.fillStyle = g;
        ctx.fillRect(x + dx - r, y + dy - r, r * 2, r * 2);
      }
    }
  }
}

/** Run `draw` at the nine wrapped offsets so shapes crossing an edge tile seamlessly. */
function wrapped(w: number, h: number, draw: (dx: number, dy: number) => void) {
  for (const dx of [-w, 0, w]) for (const dy of [-h, 0, h]) draw(dx, dy);
}

/* ───────────────────────── wood floors ───────────────────────── */

export interface PlankTone {
  hue: [number, number];
  sat: [number, number];
  light: [number, number];
  grainDark: string;
  grainLight: string;
  knot: string;
  joint: string;
  edge: string;
}

/** The homepage floor — must stay byte-identical, the hero poster was rendered from it. */
export const OAK_NATURAL: PlankTone = {
  hue: [31, 4],
  sat: [30, 6],
  light: [64, 5],
  grainDark: "92,60,34",
  grainLight: "255,236,210",
  knot: "80,50,28",
  joint: "rgba(70,46,28,0.55)",
  edge: "rgba(66,44,27,0.6)",
};

const OAK_SMOKED: PlankTone = {
  hue: [24, 4],
  sat: [26, 6],
  light: [36, 6],
  grainDark: "38,24,14",
  grainLight: "220,180,140",
  knot: "30,18,10",
  joint: "rgba(26,16,10,0.6)",
  edge: "rgba(22,14,8,0.7)",
};

/**
 * Plank floor covering 2 × 2 m: ten 20 cm planks running along V, with
 * staggered butt joints, painted grain and the occasional knot.
 */
export function plankPainter(tone: PlankTone): Painter {
  return (ctx, w, h, rand) => {
    const planks = 10;
    const pw = w / planks;

    for (let i = 0; i < planks; i++) {
      const x = i * pw;
      let y = -rand() * h;
      while (y < h) {
        const len = h * (0.55 + rand() * 0.45);
        const hue = tone.hue[0] + rand() * tone.hue[1];
        const sat = tone.sat[0] + rand() * tone.sat[1];
        const light = tone.light[0] + rand() * tone.light[1];
        ctx.save();
        ctx.beginPath();
        ctx.rect(x, y, pw, len);
        ctx.clip();
        ctx.fillStyle = `hsl(${hue} ${sat}% ${light}%)`;
        ctx.fillRect(x, y, pw, len);

        for (let g = 0; g < 46; g++) {
          const gx = x + rand() * pw;
          const amp = 1 + rand() * 4;
          const freq = 0.004 + rand() * 0.01;
          const phase = rand() * Math.PI * 2;
          const dark = rand() > 0.25;
          ctx.strokeStyle = dark
            ? `rgba(${tone.grainDark},${0.04 + rand() * 0.1})`
            : `rgba(${tone.grainLight},${0.05 + rand() * 0.08})`;
          ctx.lineWidth = 0.5 + rand() * 1.8;
          ctx.beginPath();
          for (let yy = y; yy <= y + len; yy += 8) {
            const px = gx + Math.sin(yy * freq + phase) * amp;
            if (yy === y) ctx.moveTo(px, yy);
            else ctx.lineTo(px, yy);
          }
          ctx.stroke();
        }

        if (rand() > 0.72) {
          const kx = x + pw * (0.25 + rand() * 0.5);
          const ky = y + len * (0.2 + rand() * 0.6);
          const g = ctx.createRadialGradient(kx, ky, 0, kx, ky, 9);
          g.addColorStop(0, `rgba(${tone.knot},0.55)`);
          g.addColorStop(1, `rgba(${tone.knot},0)`);
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.ellipse(kx, ky, 5, 11, 0, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();

        ctx.fillStyle = tone.joint;
        ctx.fillRect(x, y, pw, 1.5);
        y += len;
      }
      ctx.fillStyle = tone.edge;
      ctx.fillRect(x, 0, 1.5, h);
      ctx.fillStyle = "rgba(255,240,220,0.12)";
      ctx.fillRect(x + 1.5, 0, 1, h);
    }
    addNoise(ctx, w, h, 10, rand);
  };
}

/** Oak chevron covering 1.2 × 1.2 m: four 30 cm columns of 45° boards. */
const chevronPainter: Painter = (ctx, w, h, rand) => {
  const columns = 4;
  const rows = 10;
  const cw = w / columns;
  const p = h / rows;
  const tones = Array.from({ length: columns * rows }, () => ({
    l: 60 + rand() * 7,
    h: 30 + rand() * 4,
    s: 30 + rand() * 6,
  }));
  for (let c = 0; c < columns; c++) {
    const x0 = c * cw;
    const dir = c % 2 === 0 ? 1 : -1;
    for (let r = -4; r < rows + 4; r++) {
      const tone = tones[c * rows + (((r % rows) + rows) % rows)];
      const y0 = r * p;
      const poly: [number, number][] = [
        [x0, y0],
        [x0 + cw, y0 + dir * cw],
        [x0 + cw, y0 + dir * cw + p],
        [x0, y0 + p],
      ];
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, cw, h);
      ctx.clip();
      ctx.beginPath();
      poly.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      ctx.closePath();
      ctx.fillStyle = `hsl(${tone.h} ${tone.s}% ${tone.l}%)`;
      ctx.fill();
      ctx.clip();
      // grain along the board
      for (let g = 0; g < 14; g++) {
        const off = rand() * p;
        ctx.strokeStyle = `rgba(92,60,34,${0.05 + rand() * 0.09})`;
        ctx.lineWidth = 0.6 + rand() * 1.4;
        ctx.beginPath();
        ctx.moveTo(x0, y0 + off);
        ctx.lineTo(x0 + cw, y0 + dir * cw + off + (rand() - 0.5) * 6);
        ctx.stroke();
      }
      ctx.restore();
      // board edges
      ctx.save();
      ctx.beginPath();
      ctx.rect(x0, 0, cw, h);
      ctx.clip();
      ctx.strokeStyle = "rgba(66,44,27,0.55)";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(x0, y0);
      ctx.lineTo(x0 + cw, y0 + dir * cw);
      ctx.stroke();
      ctx.restore();
    }
    ctx.fillStyle = "rgba(66,44,27,0.6)";
    ctx.fillRect(x0, 0, 1.5, h);
  }
  addNoise(ctx, w, h, 9, rand);
};

/* ───────────────────────── stone ───────────────────────── */

function marblePainter(base: string, vein: string, cloud: string[], grout: string): Painter {
  return (ctx, w, h, rand) => {
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, 80, cloud, [0.05, 0.14], [60, 260]);
    // Veins: smooth random walks along a shared drift, drawn at all wrap offsets.
    const drift = rand() * Math.PI;
    for (let v = 0; v < 20; v++) {
      let x = rand() * w;
      let y = rand() * h;
      let angle = drift + (rand() - 0.5) * 0.9;
      const steps = 70 + Math.floor(rand() * 150);
      const points: [number, number][] = [[x, y]];
      for (let s = 0; s < steps; s++) {
        angle += (rand() - 0.5) * 0.3;
        x += Math.cos(angle) * 7;
        y += Math.sin(angle) * 7;
        points.push([x, y]);
      }
      const major = v < 6;
      const width = major ? 2 + rand() * 3 : 0.5 + rand() * 0.8;
      const alpha = major ? 0.18 + rand() * 0.22 : 0.08 + rand() * 0.14;
      ctx.filter = major ? "blur(2.2px)" : "blur(0.5px)";
      wrapped(w, h, (dx, dy) => {
        ctx.strokeStyle = `rgba(${vein},${alpha})`;
        ctx.lineWidth = width;
        ctx.beginPath();
        points.forEach(([px, py], i) => (i ? ctx.lineTo(px + dx, py + dy) : ctx.moveTo(px + dx, py + dy)));
        ctx.stroke();
      });
    }
    ctx.filter = "none";
    addNoise(ctx, w, h, 6, rand);
    // 60 cm slabs with hairline joints
    ctx.fillStyle = grout;
    for (const at of [0, w / 2]) {
      ctx.fillRect(at, 0, 2, h);
      ctx.fillRect(0, at, w, 2);
    }
  };
}

/* ───────────────────────── tiles + poured ───────────────────────── */

function tilePainter(options: {
  count: number;
  tone: (rand: Rand) => string;
  grout: string;
  groutWidth: number;
  noise: number;
  blotches?: string[];
}): Painter {
  return (ctx, w, h, rand) => {
    const size = w / options.count;
    ctx.fillStyle = options.grout;
    ctx.fillRect(0, 0, w, h);
    const g = options.groutWidth / 2;
    for (let i = 0; i < options.count; i++) {
      for (let j = 0; j < options.count; j++) {
        const x = i * size;
        const y = j * size;
        ctx.fillStyle = options.tone(rand);
        ctx.fillRect(x + g, y + g, size - g * 2, size - g * 2);
        if (options.blotches) {
          ctx.save();
          ctx.beginPath();
          ctx.rect(x + g, y + g, size - g * 2, size - g * 2);
          ctx.clip();
          for (let b = 0; b < 4; b++) {
            const bx = x + rand() * size;
            const by = y + rand() * size;
            const r = size * (0.2 + rand() * 0.5);
            const grad = ctx.createRadialGradient(bx, by, 0, bx, by, r);
            const tone = options.blotches[Math.floor(rand() * options.blotches.length)];
            grad.addColorStop(0, `rgba(${tone},${0.08 + rand() * 0.12})`);
            grad.addColorStop(1, `rgba(${tone},0)`);
            ctx.fillStyle = grad;
            ctx.fillRect(x, y, size, size);
          }
          // darker, worn edges
          ctx.strokeStyle = "rgba(90,45,25,0.18)";
          ctx.lineWidth = 6;
          ctx.strokeRect(x + g + 3, y + g + 3, size - g * 2 - 6, size - g * 2 - 6);
          ctx.restore();
        }
      }
    }
    addNoise(ctx, w, h, options.noise, rand);
  };
}

const terrazzoPainter: Painter = (ctx, w, h, rand) => {
  ctx.fillStyle = "#e9e3d9";
  ctx.fillRect(0, 0, w, h);
  softBlobs(ctx, w, h, rand, 30, ["255,255,255", "190,178,160"], [0.05, 0.1], [40, 160]);
  const chips = ["#9b928a", "#c58b6c", "#8f9a83", "#3d3a37", "#f6f3ee", "#b9ab98", "#d4b48f"];
  for (let i = 0; i < 2600; i++) {
    const x = rand() * w;
    const y = rand() * h;
    const r = 1.5 + Math.pow(rand(), 2.2) * 11;
    const sides = 4 + Math.floor(rand() * 3);
    const rot = rand() * Math.PI;
    const color = chips[Math.floor(rand() * chips.length)];
    const shape: [number, number][] = Array.from({ length: sides }, (_, k) => {
      const a = rot + (k / sides) * Math.PI * 2;
      const rr = r * (0.6 + rand() * 0.5);
      return [Math.cos(a) * rr, Math.sin(a) * rr];
    });
    wrapped(w, h, (dx, dy) => {
      if (x + dx < -15 || x + dx > w + 15 || y + dy < -15 || y + dy > h + 15) return;
      ctx.fillStyle = color;
      ctx.beginPath();
      shape.forEach(([sx, sy], k) => (k ? ctx.lineTo(x + dx + sx, y + dy + sy) : ctx.moveTo(x + dx + sx, y + dy + sy)));
      ctx.closePath();
      ctx.fill();
    });
  }
  addNoise(ctx, w, h, 8, rand);
};

const polishedConcretePainter: Painter = (ctx, w, h, rand) => {
  ctx.fillStyle = "#c9c5be";
  ctx.fillRect(0, 0, w, h);
  softBlobs(ctx, w, h, rand, 80, ["120,114,106", "236,232,226"], [0.04, 0.1], [40, 200]);
  for (let i = 0; i < 900; i++) {
    ctx.fillStyle = `rgba(${rand() > 0.5 ? "90,86,80" : "240,236,230"},${0.15 + rand() * 0.25})`;
    ctx.beginPath();
    ctx.arc(rand() * w, rand() * h, 0.5 + rand() * 1.8, 0, Math.PI * 2);
    ctx.fill();
  }
  addNoise(ctx, w, h, 9, rand);
};

/** Floor canvases by material, sized so one repeat covers `FloorMaterial.tile` metres. */
export function floorCanvas(id: FloorMaterialId) {
  switch (id) {
    case "oak-natural":
      return paintCanvas("oak-planks", 1024, 1024, plankPainter(OAK_NATURAL));
    case "oak-smoked":
      return paintCanvas("oak-smoked", 1024, 1024, plankPainter(OAK_SMOKED));
    case "oak-chevron":
      return paintCanvas("oak-chevron", 1024, 1024, chevronPainter);
    case "marble-carrara":
      return paintCanvas("marble-carrara", 1024, 1024, marblePainter("#ece9e3", "120,118,116", ["255,255,255", "180,176,170"], "rgba(150,145,138,0.35)"));
    case "marble-nero":
      return paintCanvas("marble-nero", 1024, 1024, marblePainter("#1d1c1b", "236,230,220", ["60,58,56", "10,10,10"], "rgba(10,10,10,0.6)"));
    case "porcelain":
      return paintCanvas(
        "porcelain",
        1024,
        1024,
        tilePainter({
          count: 2,
          tone: (rand) => `hsl(34 ${8 + rand() * 3}% ${74 + rand() * 3}%)`,
          grout: "#b7aea2",
          groutWidth: 3,
          noise: 12,
        }),
      );
    case "terracotta":
      return paintCanvas(
        "terracotta",
        1024,
        1024,
        tilePainter({
          count: 6,
          tone: (rand) => `hsl(${16 + rand() * 8} ${42 + rand() * 12}% ${47 + rand() * 9}%)`,
          grout: "#d8c9b4",
          groutWidth: 7,
          noise: 16,
          blotches: ["120,55,30", "230,170,130"],
        }),
      );
    case "terrazzo":
      return paintCanvas("terrazzo", 1024, 1024, terrazzoPainter);
    case "concrete":
      return paintCanvas("concrete-polished", 1024, 1024, polishedConcretePainter);
  }
}

/* ───────────────────────── walls (neutral, tinted by colour) ───────────────────────── */

const paintPainter: Painter = (ctx, w, h, rand) => {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, w, h);
  softBlobs(ctx, w, h, rand, 20, ["150,140,130"], [0.01, 0.025], [60, 140]);
  addNoise(ctx, w, h, 4, rand);
};

function limewashPainter(strength: number): Painter {
  return (ctx, w, h, rand) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, Math.round(70 * strength), ["255,255,255", "150,130,105"], [0.03 * strength, 0.07 * strength], [40, 160]);
    if (strength > 1) {
      // Brush sweeps
      for (let i = 0; i < 160; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 30 + rand() * 90;
        const a0 = rand() * Math.PI * 2;
        ctx.strokeStyle = `rgba(${rand() > 0.5 ? "140,120,96" : "255,255,255"},${0.025 + rand() * 0.04})`;
        ctx.lineWidth = 6 + rand() * 14;
        wrapped(w, h, (dx, dy) => {
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, r, a0, a0 + 0.6 + rand() * 0.9);
          ctx.stroke();
        });
      }
    }
    addNoise(ctx, w, h, 7, rand);
  };
}

function microcementPainter(trowelled: boolean): Painter {
  return (ctx, w, h, rand) => {
    ctx.fillStyle = "#f7f6f4";
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, 90, ["130,126,120", "255,255,255"], [0.03, 0.08], [30, 160]);
    if (trowelled) {
      for (let i = 0; i < 320; i++) {
        const x = rand() * w;
        const y = rand() * h;
        const r = 40 + rand() * 160;
        const a0 = rand() * Math.PI * 2;
        ctx.strokeStyle = `rgba(${rand() > 0.5 ? "110,106,100" : "255,255,255"},${0.03 + rand() * 0.06})`;
        ctx.lineWidth = 2 + rand() * 9;
        wrapped(w, h, (dx, dy) => {
          ctx.beginPath();
          ctx.arc(x + dx, y + dy, r, a0, a0 + 0.3 + rand() * 0.6);
          ctx.stroke();
        });
      }
    }
    addNoise(ctx, w, h, trowelled ? 12 : 9, rand);
  };
}

function slatPainter(count: number, joint: number): Painter {
  return (ctx, w, h, rand) => {
    const period = w / count;
    ctx.fillStyle = "#3a2c22";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < count; i++) {
      const x = i * period + joint / 2;
      const sw = period - joint;
      const l = 92 + rand() * 6;
      ctx.fillStyle = `hsl(32 18% ${l}%)`;
      ctx.fillRect(x, 0, sw, h);
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, 0, sw, h);
      ctx.clip();
      for (let g = 0; g < Math.max(6, sw / 3); g++) {
        const gx = x + rand() * sw;
        const amp = 0.5 + rand() * 2.5;
        const freq = 0.004 + rand() * 0.01;
        const phase = rand() * Math.PI * 2;
        ctx.strokeStyle = `rgba(110,90,70,${0.05 + rand() * 0.12})`;
        ctx.lineWidth = 0.5 + rand() * 1.4;
        ctx.beginPath();
        for (let y = 0; y <= h; y += 8) {
          const px = gx + Math.sin(y * freq + phase) * amp;
          if (y === 0) ctx.moveTo(px, y);
          else ctx.lineTo(px, y);
        }
        ctx.stroke();
      }
      // soft shading at the edges of each slat
      const grad = ctx.createLinearGradient(x, 0, x + sw, 0);
      grad.addColorStop(0, "rgba(0,0,0,0.12)");
      grad.addColorStop(0.15, "rgba(0,0,0,0)");
      grad.addColorStop(0.85, "rgba(0,0,0,0)");
      grad.addColorStop(1, "rgba(0,0,0,0.12)");
      ctx.fillStyle = grad;
      ctx.fillRect(x, 0, sw, h);
      ctx.restore();
    }
    addNoise(ctx, w, h, 6, rand);
  };
}

function brickPainter(stack: boolean): Painter {
  return (ctx, w, h, rand) => {
    const rows = 16;
    const perRow = 5;
    const bh = h / rows;
    const bw = w / perRow;
    const mortar = 9;
    ctx.fillStyle = "#f6f4f0";
    ctx.fillRect(0, 0, w, h);
    for (let r = 0; r < rows; r++) {
      const offset = stack || r % 2 === 0 ? 0 : bw / 2;
      for (let c = -1; c <= perRow; c++) {
        const x = c * bw + offset;
        const y = r * bh;
        const l = 74 + rand() * 18;
        ctx.fillStyle = `hsl(30 6% ${l}%)`;
        // Columns −1…perRow overlap both edges; the pattern repeats every `w`, so it tiles.
        ctx.fillRect(x + mortar / 2, y + mortar / 2, bw - mortar, bh - mortar);
      }
    }
    // limewash wash over the top
    softBlobs(ctx, w, h, rand, 60, ["255,255,255", "190,180,170"], [0.1, 0.25], [30, 120]);
    addNoise(ctx, w, h, 16, rand);
  };
}

export const WALL_TILE: Record<WallMaterialId, number> = {
  paint: 1.6,
  limewash: 1.6,
  microcement: 2,
  panelling: 1.2,
  brick: 1.2,
};

/** Neutral wall canvases (the colour comes from the material tint). */
export function wallCanvas(materialId: WallMaterialId, textureId: string) {
  switch (materialId) {
    case "paint":
      return paintCanvas("wall-paint", 256, 256, paintPainter);
    case "limewash":
      return textureId === "bold"
        ? paintCanvas("wall-limewash-bold", 512, 512, limewashPainter(1.9))
        : paintCanvas("wall-limewash-soft", 512, 512, limewashPainter(1));
    case "microcement":
      return paintCanvas(`wall-microcement-${textureId}`, 512, 512, microcementPainter(textureId === "trowelled"));
    case "panelling":
      return textureId === "boards"
        ? paintCanvas("wall-boards", 1024, 1024, slatPainter(8, 3))
        : paintCanvas("wall-slats", 1024, 1024, slatPainter(24, 10));
    case "brick":
      return paintCanvas(`wall-brick-${textureId}`, 1024, 1024, brickPainter(textureId === "stack"));
  }
}

/* ───────────────────────── swatch previews ───────────────────────── */

const previews = new Map<string, string>();

/** Small JPEG data URL of a canvas, for UI swatches (cached by key). */
export function previewOf(key: string, canvas: HTMLCanvasElement, size = 160) {
  const hit = previews.get(key);
  if (hit) return hit;
  const small = document.createElement("canvas");
  small.width = size;
  small.height = size;
  const ctx = small.getContext("2d");
  if (!ctx) return "";
  // A 40 % crop reads at swatch size better than the whole repeat.
  const crop = canvas.width * 0.5;
  ctx.drawImage(canvas, 0, 0, crop, crop, 0, 0, size, size);
  const url = small.toDataURL("image/jpeg", 0.8);
  previews.set(key, url);
  return url;
}
