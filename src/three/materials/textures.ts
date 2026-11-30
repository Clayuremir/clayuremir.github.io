import * as THREE from "three";
import type { FloorMaterialId, WallMaterialId } from "@/types";
import { addNoise, floorCanvas, paintCanvas, softBlobs, wallCanvas, type Painter } from "./painters";

export { seeded } from "./painters";

/**
 * Procedural canvas textures.
 *
 * These stand in for photographic PBR sets until optimised KTX2 textures are
 * added (see docs/ARCHITECTURE.md §5). Every texture is painted once from a
 * seeded RNG — so it looks identical on every load — and cached for the
 * lifetime of the page. Callers that need their own tiling use `tiled()`,
 * which clones the texture object but shares the uploaded image.
 */

const cache = new Map<string, THREE.CanvasTexture>();

/** Wrap a painted canvas (see painters.ts) in a cached, repeat-wrapped texture. */
function textureFrom(key: string, canvas: HTMLCanvasElement, color: boolean) {
  const hit = cache.get(key);
  if (hit) return hit;
  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.anisotropy = 8;
  texture.colorSpace = color ? THREE.SRGBColorSpace : THREE.NoColorSpace;
  texture.needsUpdate = true;
  cache.set(key, texture);
  return texture;
}

function paintTexture(key: string, width: number, height: number, color: boolean, paint: Painter) {
  return textureFrom(key, paintCanvas(key, width, height, paint), color);
}

/** Clone a cached texture with its own repeat (the GPU image is shared). */
export function tiled(texture: THREE.Texture, x: number, y = x) {
  const copy = texture.clone();
  copy.repeat.set(x, y);
  copy.needsUpdate = true;
  return copy;
}

/* ───────────────────────── floors ───────────────────────── */

/** Natural oak planks, 2 × 2 m per repeat (the homepage floor). */
export function oakPlanksTexture() {
  return textureFrom("oak-planks", floorCanvas("oak-natural"), true);
}

/** Any studio floor finish, one repeat = FloorMaterial.tile metres. */
export function floorTexture(id: FloorMaterialId) {
  if (id === "oak-natural") return oakPlanksTexture();
  return textureFrom(`floor-${id}`, floorCanvas(id), true);
}

/** Neutral wall finish texture; tint it with the material colour. */
export function wallTexture(materialId: WallMaterialId, textureId: string) {
  return textureFrom(`wall-${materialId}-${textureId}`, wallCanvas(materialId, textureId), true);
}

/**
 * Near-white board grain. Multiplied by a material colour it gives any wood
 * or painted finish a believable grain, so one texture serves every swatch.
 */
export function woodGrainTexture() {
  return paintTexture("wood-grain-neutral", 512, 512, true, (ctx, w, h, rand) => {
    ctx.fillStyle = "#f4f1ec";
    ctx.fillRect(0, 0, w, h);
    for (let g = 0; g < 140; g++) {
      const gy = rand() * h;
      const amp = 2 + rand() * 6;
      const freq = 0.004 + rand() * 0.008;
      const phase = rand() * Math.PI * 2;
      ctx.strokeStyle = `rgba(110,90,70,${0.05 + rand() * 0.12})`;
      ctx.lineWidth = 0.6 + rand() * 1.8;
      ctx.beginPath();
      for (let x = -8; x <= w + 8; x += 8) {
        const y = gy + Math.sin(x * freq + phase) * amp;
        if (x === -8) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    addNoise(ctx, w, h, 8, rand);
  });
}

/** Raw poured concrete — used for the "before" room. */
export function concreteTexture() {
  return paintTexture("concrete", 512, 512, true, (ctx, w, h, rand) => {
    ctx.fillStyle = "#b4b0aa";
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, 90, ["90,86,80", "214,210,204"], [0.05, 0.14], [30, 140]);
    softBlobs(ctx, w, h, rand, 30, ["70,66,60"], [0.06, 0.12], [6, 22]);
    addNoise(ctx, w, h, 22, rand);
  });
}

/* ───────────────────────── walls ───────────────────────── */

/** Lime-wash plaster: base tone with large soft clouds and fine grain. */
export function plasterTexture(baseHex = "#ece5da") {
  return paintTexture(`plaster-${baseHex}`, 512, 512, true, (ctx, w, h, rand) => {
    ctx.fillStyle = baseHex;
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, 70, ["255,255,255", "150,130,105"], [0.03, 0.07], [40, 160]);
    addNoise(ctx, w, h, 7, rand);
  });
}

/* ───────────────────────── stone ───────────────────────── */

/** Honed travertine: horizontal bedding layers and small elongated pores. */
export function travertineTexture() {
  return paintTexture("travertine", 512, 512, true, (ctx, w, h, rand) => {
    ctx.fillStyle = "#e3d5c0";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 46; i++) {
      const y = rand() * h;
      const bh = 2 + rand() * 22;
      const tone = rand() > 0.5 ? "196,174,142" : "246,238,226";
      ctx.fillStyle = `rgba(${tone},${0.12 + rand() * 0.22})`;
      ctx.fillRect(0, y, w, bh);
    }
    for (let i = 0; i < 420; i++) {
      const x = rand() * w;
      const y = rand() * h;
      ctx.fillStyle = `rgba(128,102,72,${0.18 + rand() * 0.3})`;
      ctx.beginPath();
      ctx.ellipse(x, y, 1 + rand() * 4.5, 0.4 + rand() * 1.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    addNoise(ctx, w, h, 8, rand);
  });
}

/* ───────────────────────── textiles (bump maps) ───────────────────────── */

/** Plain-weave linen used as a bump map on upholstery. */
export function weaveBumpTexture() {
  return paintTexture("weave-bump", 128, 128, false, (ctx, w, h, rand) => {
    ctx.fillStyle = "#808080";
    ctx.fillRect(0, 0, w, h);
    const step = 4;
    for (let y = 0; y < h; y += step) {
      for (let x = 0; x < w; x += step) {
        const over = ((x + y) / step) % 2 === 0;
        const v = over ? 150 + rand() * 40 : 90 + rand() * 30;
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, step - 0.6, step - 0.6);
      }
    }
    addNoise(ctx, w, h, 30, rand);
  });
}

/** Looped wool bouclé — dense random curls. */
export function boucleBumpTexture() {
  return paintTexture("boucle-bump", 256, 256, false, (ctx, w, h, rand) => {
    ctx.fillStyle = "#6c6c6c";
    ctx.fillRect(0, 0, w, h);
    for (let i = 0; i < 1900; i++) {
      const x = rand() * w;
      const y = rand() * h;
      const r = 1.5 + rand() * 3.2;
      const v = 150 + Math.floor(rand() * 105);
      ctx.strokeStyle = `rgb(${v},${v},${v})`;
      ctx.lineWidth = 1 + rand() * 1.4;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    addNoise(ctx, w, h, 24, rand);
  });
}

/** Undyed wool rug, 3 × 2.2 m, with a tone-on-tone border. */
export function rugTexture() {
  return paintTexture("rug-dune", 1024, 752, true, (ctx, w, h, rand) => {
    ctx.fillStyle = "#e9e0d2";
    ctx.fillRect(0, 0, w, h);
    softBlobs(ctx, w, h, rand, 40, ["255,255,255", "190,172,146"], [0.04, 0.08], [40, 140]);
    const inset = 46;
    ctx.strokeStyle = "rgba(176,156,128,0.55)";
    ctx.lineWidth = 22;
    ctx.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
    ctx.strokeStyle = "rgba(176,156,128,0.4)";
    ctx.lineWidth = 3;
    ctx.strokeRect(inset + 30, inset + 30, w - (inset + 30) * 2, h - (inset + 30) * 2);
    // Knotted pile rows
    for (let y = 0; y < h; y += 3) {
      ctx.fillStyle = `rgba(120,100,76,${rand() * 0.05})`;
      ctx.fillRect(0, y, w, 1);
    }
    addNoise(ctx, w, h, 18, rand);
  });
}

/* ───────────────────────── art + backdrop ───────────────────────── */

/** Two abstract landscape prints in an earthy palette. */
export function artTexture(variant: "sun" | "form") {
  return paintTexture(`art-${variant}`, 480, 600, true, (ctx, w, h, rand) => {
    ctx.fillStyle = variant === "sun" ? "#efe5d4" : "#ebe3d6";
    ctx.fillRect(0, 0, w, h);

    if (variant === "sun") {
      ctx.fillStyle = "#d3a05a";
      ctx.beginPath();
      ctx.arc(w * 0.62, h * 0.36, w * 0.16, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#d8c2a0";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.62);
      ctx.bezierCurveTo(w * 0.3, h * 0.48, w * 0.6, h * 0.7, w, h * 0.56);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
      ctx.fillStyle = "#b7684a";
      ctx.beginPath();
      ctx.moveTo(0, h * 0.78);
      ctx.bezierCurveTo(w * 0.35, h * 0.66, w * 0.55, h * 0.86, w, h * 0.74);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fill();
    } else {
      ctx.fillStyle = "#3d3833";
      ctx.beginPath();
      ctx.moveTo(w * 0.18, h * 0.82);
      ctx.bezierCurveTo(w * 0.05, h * 0.45, w * 0.42, h * 0.22, w * 0.6, h * 0.34);
      ctx.bezierCurveTo(w * 0.86, h * 0.5, w * 0.72, h * 0.86, w * 0.18, h * 0.82);
      ctx.fill();
      ctx.fillStyle = "#c98a5c";
      ctx.beginPath();
      ctx.arc(w * 0.72, h * 0.24, w * 0.07, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "#8f7a62";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(w * 0.1, h * 0.9);
      ctx.bezierCurveTo(w * 0.4, h * 0.86, w * 0.7, h * 0.95, w * 0.92, h * 0.88);
      ctx.stroke();
    }
    addNoise(ctx, w, h, 14, rand);
  });
}

/** Bright garden view seen through the window: sky over soft foliage. */
export function windowViewTexture() {
  return paintTexture("window-view", 1024, 512, true, (ctx, w, h, rand) => {
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#fbf8f1");
    sky.addColorStop(0.55, "#f7efe2");
    sky.addColorStop(1, "#eadfca");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    ctx.filter = "blur(22px)";
    const greens = ["#a7b08a", "#bfc59f", "#8f9a72", "#c9cba9"];
    for (let i = 0; i < 70; i++) {
      ctx.fillStyle = greens[Math.floor(rand() * greens.length)];
      ctx.globalAlpha = 0.35 + rand() * 0.35;
      const x = rand() * w;
      const y = h * (0.5 + rand() * 0.55);
      ctx.beginPath();
      ctx.ellipse(x, y, 40 + rand() * 90, 30 + rand() * 70, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    ctx.filter = "none";
  });
}
