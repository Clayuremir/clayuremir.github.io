// Builds the static GitHub Pages version of the site into out/ (see the
// `pages` switch in next.config.ts). Used by .github/workflows/pages.yml and
// locally:  npm run build:pages && npm run preview:pages
import { spawnSync } from "node:child_process";
import { readdirSync, renameSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join, relative, sep } from "node:path";

const OUT = join(process.cwd(), "out");

const env = {
  ...process.env,
  GITHUB_PAGES: "true",
  PAGES_BASE_PATH: process.env.PAGES_BASE_PATH ?? "/DreamRoom-3D",
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL ?? "https://sayan30082000.github.io/DreamRoom-3D",
};

const next = createRequire(import.meta.url).resolve("next/dist/bin/next");
const build = spawnSync(process.execPath, [next, "build"], { stdio: "inherit", env });
if (build.status !== 0) process.exit(build.status ?? 1);

/** Every file under `dir`, at any depth. */
function* filesIn(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* filesIn(path);
    else yield path;
  }
}

/**
 * The client router prefetches flat files such as `__next.(site).rooms.__PAGE__.txt`.
 * On Windows, Next.js 16 writes them as folders instead (`__next.(site)/rooms/__PAGE__.txt`,
 * a path-separator bug), so those prefetches 404. Flatten them; on Linux and
 * macOS there's nothing to do.
 */
function flattenSegmentFolders(dir) {
  let moved = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (!entry.isDirectory()) continue;
    const path = join(dir, entry.name);
    if (!entry.name.startsWith("__next.")) {
      moved += flattenSegmentFolders(path);
      continue;
    }
    for (const file of [...filesIn(path)]) {
      renameSync(file, join(dir, `${entry.name}.${relative(path, file).split(sep).join(".")}`));
      moved += 1;
    }
    rmSync(path, { recursive: true });
  }
  return moved;
}

const flattened = flattenSegmentFolders(OUT);
if (flattened) console.log(`Flattened ${flattened} prefetch files (Windows export fix).`);

// GitHub Pages runs Jekyll on branch deploys unless told not to, and Jekyll
// drops every file or folder starting with "_" (that is, all of _next/).
writeFileSync(join(OUT, ".nojekyll"), "");
console.log(`GitHub Pages build ready in out/ (${env.NEXT_PUBLIC_SITE_URL}/)`);
