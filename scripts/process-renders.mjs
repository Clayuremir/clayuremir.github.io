/**
 * Converts raw PNG captures from the dev render rigs into web-ready images:
 *  - /dev/render/[shot]   → public/images/renders/*.jpg (+ the Open Graph image)
 *  - /dev/product/[model] → public/images/furniture/*.jpg (catalogue thumbnails)
 *  - /dev/template/[id]   → public/images/rooms/*.jpg (studio template stills)
 *
 *   node scripts/process-renders.mjs
 */
import { mkdir, readdir } from "node:fs/promises";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const root = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const src = path.join(root, "assets-src", "renders");
const out = path.join(root, "public", "images", "renders");
const productSrc = path.join(src, "products");
const productOut = path.join(root, "public", "images", "furniture");

await mkdir(out, { recursive: true });

for (const file of (await readdir(src)).filter((f) => f.endsWith(".png"))) {
  const name = path.basename(file, ".png");
  const info = await sharp(path.join(src, file))
    .jpeg({ quality: 84, mozjpeg: true, progressive: true })
    .toFile(path.join(out, `${name}.jpg`));
  console.log(`${name}.jpg  ${info.width}×${info.height}  ${(info.size / 1024).toFixed(0)} KB`);
}

if (existsSync(path.join(src, "hero-desktop.png"))) {
  const og = await sharp(path.join(src, "hero-desktop.png"))
    .resize(1200, 630, { fit: "cover", position: "right" })
    .jpeg({ quality: 82, mozjpeg: true })
    .toFile(path.join(root, "public", "images", "og.jpg"));
  console.log(`og.jpg  ${og.width}×${og.height}  ${(og.size / 1024).toFixed(0)} KB`);
}

if (existsSync(productSrc)) {
  await mkdir(productOut, { recursive: true });
  for (const file of (await readdir(productSrc)).filter((f) => f.endsWith(".png"))) {
    const name = path.basename(file, ".png");
    const info = await sharp(path.join(productSrc, file))
      .resize(640, 640, { fit: "cover" })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toFile(path.join(productOut, `${name}.jpg`));
    console.log(`furniture/${name}.jpg  ${(info.size / 1024).toFixed(0)} KB`);
  }
}

// Studio template stills (/dev/template/[id]) → public/images/rooms/*.jpg
const roomSrc = path.join(src, "rooms");
const roomOut = path.join(root, "public", "images", "rooms");
if (existsSync(roomSrc)) {
  await mkdir(roomOut, { recursive: true });
  for (const file of (await readdir(roomSrc)).filter((f) => f.endsWith(".png"))) {
    const name = path.basename(file, ".png");
    const info = await sharp(path.join(roomSrc, file))
      .resize(1200, 800, { fit: "cover" })
      .jpeg({ quality: 82, mozjpeg: true, progressive: true })
      .toFile(path.join(roomOut, `${name}.jpg`));
    console.log(`rooms/${name}.jpg  ${(info.size / 1024).toFixed(0)} KB`);
  }
}
