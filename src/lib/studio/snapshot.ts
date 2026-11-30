/**
 * Bridge between the studio UI (outside the canvas) and the renderer (inside
 * it). The scene registers a function that renders one frame and returns it
 * as a PNG data URL; the toolbar calls `captureSnapshot()`.
 */
type Capture = () => string;

let capture: Capture | null = null;

export function registerSnapshot(fn: Capture) {
  capture = fn;
  return () => {
    if (capture === fn) capture = null;
  };
}

export function captureSnapshot(): string | null {
  return capture ? capture() : null;
}

/**
 * A small JPEG of the current view (cover-cropped to 16:10) for design cards.
 * Resolves to null if the scene isn't ready. ~20–40 KB, well under the
 * database's 200 KB limit.
 */
export async function captureThumbnail(width = 480, height = 300, quality = 0.72): Promise<string | null> {
  const source = captureSnapshot();
  if (!source) return null;
  const image = new Image();
  image.src = source;
  try {
    await image.decode();
  } catch {
    return null;
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return null;
  const scale = Math.max(width / image.naturalWidth, height / image.naturalHeight);
  const w = image.naturalWidth * scale;
  const h = image.naturalHeight * scale;
  ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
  return canvas.toDataURL("image/jpeg", quality);
}

/** Render the current view and download it as a PNG named after the project. */
export function downloadSnapshot(projectName: string) {
  const dataUrl = captureSnapshot();
  if (!dataUrl) return false;
  const slug =
    projectName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "dreamroom-design";
  const link = document.createElement("a");
  link.href = dataUrl;
  link.download = `${slug}.png`;
  link.click();
  return true;
}
