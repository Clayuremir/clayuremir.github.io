# DreamRoom 3D

**Design Your Space. Experience Your Dream.**

A premium interior design platform: explore rooms in real-time 3D, customise furniture, finishes and lighting, watch the budget update live, and request a quotation.

**Live site:** https://sayan30082000.github.io/DreamRoom-3D/

> Portfolio build. See [`docs/ARCHITECTURE.md`](docs/ARCHITECTURE.md) for the full architecture, design system, 8-phase roadmap and a log of every phase.

## Status

| Phase | Scope | State |
| --- | --- | --- |
| 1 | Architecture, design system, navigation, homepage with live 3D hero | ✅ Done |
| 2 | 3D Studio: parametric living room, cutaway walls, orbit/zoom/pan, camera presets, room settings | ✅ Done |
| 3 | Furniture: catalogue (now 23 pieces), add/remove/duplicate, select, drag-move, rotate, resize, finishes | ✅ Done |
| 4 | Wall + floor finishes (incl. accent walls), lighting presets, live budget | ✅ Done |
| 5 | Undo/redo, autosave + restore, design files | ✅ Done |
| 6 | Quotation requests, consultation form (accounts, cloud saving and share links were built with Supabase, then removed on request — see the Phase 6 note in the docs) | ✅ Done |
| 7 | Furniture catalogue + 3D product pages, room templates, rooms, projects, about | ✅ Done |
| 8 | Performance, accessibility, SEO, cross-device QA, deploy setup | ✅ Done (live on GitHub Pages; Netlify-ready too) |

### The site

- **Homepage**: a live 3D hero room, then **How it works** as a scroll story. While you scroll, the section stays pinned and a 3D living room fits itself out step by step: the moving boxes go, an oak floor is laid over the concrete, the walls are painted, eight catalogue pieces drop in one by one (the estimate counts up as each lands), and the lamps come on for the evening. Scrolling back plays it in reverse. Then the collection, portfolio, before/after, client stories (marked as samples) with **Write a review**, and the consultation form.
- **Furniture** (`/furniture`): 23 pieces with search, category tabs, room / material / price filters and sorting; filters live in the URL (`/furniture?room=bedroom&material=wood`).
- **Product pages** (`/furniture/<id>`): an interactive 3D preview (drag to turn, zoom, finish changes shown live), dimensions in cm and inches, materials, the rooms it suits, the starting layouts that include it, and **Add to my design** — the piece lands in your studio room in the chosen finish (one undo removes it).
- **Rooms** (`/rooms`): living room, bedroom, kitchen and home office, each with two furnished starting layouts rendered by the studio engine, their estimates, and **Customize in 3D**.
- **Projects** (`/projects`): portfolio filtered by room, plus before/after pairs rendered empty and furnished from the same camera, with what went in and what it costs.
- **About** and **Contact** (consultation booking form — also on the homepage, with **Write a review** in Client stories).

### The 3D Studio (`/studio`)

- Resize the room (width, depth, ceiling height); furniture stays against its walls.
- Walls between you and the room cut away automatically (or show Full / Low) and still cast correct shadows.
- Views: 3D, Front, Side, Top, Eye level — with smooth camera transitions. Double-click a piece (or pick it in the sidebar) to fly to it.
- Mouse: drag to orbit, right-drag to pan, scroll to zoom. Touch: one finger orbits, two fingers pinch and pan.
- Save the current view as a PNG, or press **Preview** for a slow turntable without the UI.
- **Start from a template**: 8 furnished starting layouts (two per room type) or an empty room — from ⋯ → Start a new design, the Room tab, or any "Customize in 3D" link (`/studio?template=…`). The Room tab also sets the room type, and the Furniture tab can show only pieces that suit it.
- **Furniture**: add any of 23 pieces from the Furniture tab (or from a product page); click a piece to select it, drag it to move (5 cm snap, magnetic walls, Shift for free), drag the round handle to rotate (15° steps), and use the inspector for finish, size (80–125 %), rotation, duplicate and remove. Art slides along its wall and can move to another wall.
- **Walls**: paint, limewash, microcement, timber panelling or brick slips, each with two textures and 11 colours — on all walls or one accent wall. **Floor**: 9 finishes from oak chevron to Nero Marquina marble.
- **Lighting**: Daylight, Warm, Cool and Night presets (lamps and ceiling downlights switch on) plus a brightness slider.
- **Budget**: a live estimate in the top bar; the Budget tab breaks it down (furniture, floor, walls net of openings, delivery) and tracks an optional target.
- **History & saving**: every change is undoable (Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z) with labelled steps; the design autosaves on this device and is restored when you return; download or open a `.dreamroom.json` design file from the ⋯ menu.
- **Get a quote**: writes the request — your details, the room, every piece with its price and the estimate — into an email in your email app, ready to send, and offers the design file to attach.
- Shortcuts: `1`–`5` views, `F` fit, `+`/`−` zoom, `W` walls, `D` dimensions, `P` preview. With a piece selected: arrows nudge, `R` rotate, `Delete` remove, `Ctrl/Cmd+D` duplicate, `Esc` deselect.

Catalogue thumbnails are rendered from the 3D models: open `/dev/product/<modelId>` in dev, capture at 640×640 into `assets-src/renders/products/`, then run `node scripts/process-renders.mjs`. Template stills work the same way: `/dev/template/<id>` (and `/dev/template/<id>/before` for the empty room), captured at 1500×1000 into `assets-src/renders/rooms/`. `npm run check:templates` checks every template: valid design, every piece inside the room, no overlapping furniture.

## 3D interface

Every part of the site is treated as a physical object in 3D space, while text, links and buttons stay real HTML (readable, focusable, indexable):

- **Live 3D products**: catalogue cards show the actual 3D furniture models, which turn toward the cursor, lift on hover and swing in when first seen. One shared, transparent WebGL canvas (`three/shelf/ShelfCanvas`) draws every visible model into its own card (per-card viewport and scissor), so a grid of 3D products costs one WebGL context and draws only while something moves. The studio render shows until the model is ready (same camera, so the swap is seamless) and stays without WebGL.
- **Tilting cards** (`Tilt`): room, collection, portfolio, project, team, template and info cards lean toward the cursor, catch a moving sheen of light, cast a shadow opposite the lean, and lift their titles off the surface; their images sit deeper than the frame.
- **Physical buttons and pills**: buttons have an edge, lift on hover and press down on click; filter tabs and choices press in when selected.
- **Depth and parallax**: one page-wide listener moves eyebrows, headings and decorative pieces (`data-depth`) at different depths with the cursor.
- **3D entrances**: content rises out of depth as it scrolls in (the shared `Reveal`), large images fold up as they enter (CSS scroll-driven), dialogs swing up, hero lines flip upright.
- **Materials**: a frosted-glass header and panels, raised icon tiles and info panels, recessed form fields, a floating quote ornament, and a footer wordmark that lies back in perspective.

Touch screens get the same depth without the cursor effects; reduced motion turns off the movement (no tilt, drift or float) and keeps the look.

## Performance & quality

- **3D on engagement**: the homepage hero and product viewers paint a still render first (same framing) and start three.js when you move, touch, type or reach for the viewer — the hero also after a few idle seconds — so loading and the first scroll stay smooth. The scroll-story room loads about a screen before you reach it and draws a frame only when the scroll moves.
- **When 3D can't run**: with no WebGL the hero and the scroll story show the studio's own renders instead (the story cross-fades from the empty room to the finished one as you scroll), and the steps and estimate work the same. With reduced motion, the camera stays still and pieces appear in place instead of dropping.
- **Design tokens**: every colour, text size and layout measure comes from a named token in `src/app/globals.css` (palette, status colours, a display/title/interface type scale, page width, gutters, header height, section spacing), not raw values in the components.
- **Lean startup bundles**: GSAP, Motion and Zod load on demand; adaptive resolution keeps 3D smooth on weaker GPUs.
- **Accessibility**: WCAG 2.1 AA colour contrast, landmarks and heading order (axe-core: 0 violations on every marketing page), keyboard access throughout (skip link, native dialogs, studio pieces selectable from the sidebar), reduced-motion support.
- **SEO**: per-page metadata, `sitemap.xml`, `robots.txt`, canonical product URLs, schema.org structured data.

Lighthouse results and how they were measured are in the [Phase 8 log](docs/ARCHITECTURE.md#phase-8--done-2026-11-29).

## Stack

Next.js 16 (App Router, Turbopack, Cache Components) · React 19 · TypeScript · Tailwind CSS 4 · three.js + React Three Fiber + drei · GSAP ScrollTrigger + Lenis · Motion · lucide-react · [Magic UI](https://magicui.design) Number Ticker (the scroll story's estimate; MIT, in `src/components/magicui`).
Zustand (studio state + history) · Zod (validation) · React Hook Form. No database or accounts: designs autosave in the browser and travel as design files; requests go by email.

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build (type-checks too)
npm run lint
npm run check:templates   # validates the studio's starting layouts
npm run build:pages       # static GitHub Pages build into out/
npm run preview:pages     # serves out/ like GitHub Pages: http://localhost:3212/DreamRoom-3D/
```

## Live on GitHub Pages

Every push to `main` runs [`.github/workflows/pages.yml`](.github/workflows/pages.yml): it builds a static export (`npm run build:pages`) and publishes it to the `gh-pages` branch, which GitHub Pages serves at https://sayan30082000.github.io/DreamRoom-3D/.

The static build differs from the normal one only where a static host needs it (see `next.config.ts`):

- every URL sits under `/DreamRoom-3D/`, and pages are `folder/index.html` (`trailingSlash`);
- Cache Components / partial prerendering are off, since they need a server; every page is prerendered whole instead;
- `next/image` uses `src/lib/utils/imageLoader.ts`: Unsplash photos are resized by Unsplash's CDN, and the site's own images are served as they are;
- `robots.txt`, `sitemap.xml` and the `/dev` render rigs (`page.dev.tsx`) are left out.

Repository setting, once: **Settings → Pages → Build and deployment → Deploy from a branch → `gh-pages` / root**.

## Deploying to Netlify

The repo is deploy-ready: `netlify.toml` sets the build (`npm run build`, Node 22) and Netlify's Next.js adapter handles server rendering, Cache Components and `next/image` automatically.

1. Push the project to a GitHub repository.
2. Netlify → **Add new site → Import an existing project** → pick the repository. The build settings come from `netlify.toml`.
3. Nothing else to configure. Only for a custom domain, set `NEXT_PUBLIC_SITE_URL` (Site configuration → Environment variables); otherwise Netlify's site URL is used for metadata, the sitemap and structured data.

Fonts are self-hosted (`src/app/fonts`, SIL Open Font License), so the build never fetches from Google Fonts.

## What's in Phase 1

- **Live 3D hero.** A procedural living room (no model downloads): oak floor, limewash walls, steel-framed window with real sunlight through the opening, a Sorrento sofa, bouclé lounge chair, travertine table, floor lamp, olive tree, rug and framed art.
  - The sofa fabric and the day/evening lighting are real scene controls, eased in the render loop with no React re-renders.
  - Product hotspots are projected from 3D onto normal DOM elements, so they keep router context and stay accessible.
  - It renders on demand only (`frameloop="demand"`), pauses off-screen, loads three.js after the page is idle, and falls back to a still poster when WebGL isn't available.
- **Homepage**: navigation with mobile menu, hero, room categories, how it works (now the scroll-built 3D room), featured furniture carousel, portfolio, before/after slider, testimonials, consultation CTA, footer.
- **Design system** tokens in `src/app/globals.css` (colours, type scale, easing, shadows).

## Rendered stills

The hero poster, the before/after pair and the OG image come from the 3D engine itself:

1. `npm run dev`, then open `/dev/render/day`, `/dev/render/before` or `/dev/render/after` (dev-only route; 404 in production).
2. Screenshot at the target size into `assets-src/renders/` (`hero-desktop` 1920×1080, `hero-mobile` 780×1688, `before`/`after` 1600×1200).
3. `node scripts/process-renders.mjs` → optimised JPEGs in `public/images/renders/` + `public/images/og.jpg`.

## Demo content

The brand, address, phone, email, testimonials (shown as samples on the site), project titles and prices are illustrative demo data in `src/lib/data/`. Photography is from Unsplash (served via `next/image`); replace with real project imagery before commercial use.
