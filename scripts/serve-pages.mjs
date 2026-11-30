// Serves the GitHub Pages build (out/) the way GitHub Pages does, under the
// repository's base path — to check the static export before publishing it.
//   GITHUB_PAGES=true npm run build && npm run preview:pages
import { createServer } from "node:http";
import { existsSync, readFileSync, statSync } from "node:fs";
import { extname, join, normalize } from "node:path";

const root = join(process.cwd(), "out");
const base = process.env.PAGES_BASE_PATH ?? "/DreamRoom-3D";
const port = Number(process.env.PORT ?? 3212);

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".json": "application/json",
  ".txt": "text/plain; charset=utf-8",
  ".svg": "image/svg+xml",
  ".jpg": "image/jpeg",
  ".png": "image/png",
  ".ico": "image/x-icon",
  ".woff2": "font/woff2",
};

const isFile = (path) => existsSync(path) && statSync(path).isFile();
const isDir = (path) => existsSync(path) && statSync(path).isDirectory();

function send(res, status, path) {
  res.writeHead(status, { "Content-Type": TYPES[extname(path)] ?? "application/octet-stream" });
  res.end(readFileSync(path));
}

createServer((req, res) => {
  const url = new URL(req.url ?? "/", "http://localhost");
  if (url.pathname === "/" || url.pathname === base) {
    res.writeHead(301, { Location: `${base}/` }).end();
    return;
  }
  if (!url.pathname.startsWith(`${base}/`)) {
    res.writeHead(404).end("Not found");
    return;
  }
  const rel = decodeURIComponent(url.pathname.slice(base.length));
  const path = normalize(join(root, rel));
  if (!path.startsWith(root)) {
    res.writeHead(403).end();
    return;
  }
  if (isDir(path)) {
    if (!url.pathname.endsWith("/")) {
      res.writeHead(301, { Location: `${url.pathname}/${url.search}` }).end();
      return;
    }
    if (isFile(join(path, "index.html"))) return send(res, 200, join(path, "index.html"));
  }
  if (isFile(path)) return send(res, 200, path);
  if (isFile(`${path}.html`)) return send(res, 200, `${path}.html`);
  send(res, 404, join(root, "404.html"));
}).listen(port, () => console.log(`GitHub Pages preview: http://localhost:${port}${base}/`));
