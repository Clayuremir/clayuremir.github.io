# DreamRoom 3D — Architecture & Roadmap

> Design Your Space. Experience Your Dream.

Living document. Update it at the end of every phase.

---

## 1. Project architecture

### Stack (pinned versions)

| Concern | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 16.4 (App Router, Turbopack, Cache Components) | Marketing pages are fully static; the studio is a client island |
| UI | React 19.3, TypeScript 5 (strict) | |
| Styling | Tailwind CSS 4.3 (CSS-first `@theme` tokens) | Tokens live in `src/app/globals.css` |
| 3D | three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7 | Procedural geometry + canvas textures now; GLB/KTX2 drop-in later |
| Scroll motion | GSAP 3.15 + ScrollTrigger + `@gsap/react`, Lenis 1.3 smooth scroll | Lenis only on marketing pages, never in the studio |
| UI motion | Motion 14 (`motion/react`, the renamed Framer Motion) | Menus, panels, micro-interactions |
| State | Zustand 5 (Phase 5) | `studioStore` with history (undo/redo) |
| Forms | React Hook Form + Zod (Phase 6/7) | Shared schemas for client + server validation |
| Backend | None | Designs autosave in the browser and travel as design files; quotes and consultations go by email. (A Supabase backend was built in Phase 6 and removed on 2026-11-30 at the client's request.) |
| Icons | lucide-react (stroke 1.25–1.5 for a fine, editorial line) | |

### Folder structure

```
dreamroom-3d/
├─ docs/ARCHITECTURE.md
├─ public/
│  ├─ images/            # generated renders (hero poster, before/after), og image
│  ├─ models/            # GLB/GLTF (Draco/Meshopt) — later phases
│  └─ textures/          # KTX2/WebP PBR sets — later phases
└─ src/
   ├─ app/
   │  ├─ layout.tsx                 # root: fonts, metadata, <html>
   │  ├─ globals.css                # design tokens (@theme) + base styles
   │  ├─ not-found.tsx
   │  ├─ (site)/                    # marketing shell: Navbar + Footer + Lenis
   │  │  ├─ layout.tsx
   │  │  ├─ page.tsx                # Home
   │  │  ├─ rooms/page.tsx
   │  │  ├─ furniture/page.tsx      # + [slug]/page.tsx (Phase 7)
   │  │  ├─ projects/page.tsx
   │  │  ├─ about/page.tsx
   │  │  └─ contact/page.tsx
   │  ├─ studio/                    # full-screen app shell (no Lenis, no footer)
   │  │  ├─ layout.tsx
   │  │  └─ page.tsx
   │  ├─ d/[shareId]/page.tsx       # shared design viewer (Phase 6)
   │  └─ dev/render/[shot]/page.dev.tsx # dev-only render rig for posters/before-after
   ├─ components/
   │  ├─ layout/     # Navbar, MobileMenu, Footer, SmoothScroll, Logo
   │  ├─ ui/         # Button, Container, Eyebrow, SectionHeading, Reveal, ...
   │  ├─ homepage/   # Hero, HeroStage, RoomCategories, HowItWorks, ...
   │  ├─ rooms/ furniture/ projects/ studio/   # per-feature UI (later phases)
   ├─ three/
   │  ├─ scenes/      # HeroScene (P1), StudioScene (P2)
   │  ├─ components/  # RoomShell, WindowOpening, Curtains, Lighting rigs
   │  ├─ materials/   # procedural canvas textures + shared PBR materials
   │  ├─ controls/    # CameraRig (P1), selection / transform (P3)
   │  └─ models/      # procedural furniture + model registry (id → component | GLB)
   ├─ store/          # studioStore.ts (P5)
   ├─ lib/
   │  ├─ data/        # rooms, furniture catalog, projects, testimonials (typed)
   │  ├─ calculations/# budget.ts (P4)
   │  └─ utils/       # cn, format, webgl capability checks
   └─ types/index.ts  # shared domain types
```

### Rendering strategy

- **Marketing pages** are Server Components rendered to static HTML. Only interactive leaves are Client Components (nav, sliders, motion). Content and SEO never wait on WebGL.
- **3D is a client island.** Each canvas is loaded with `next/dynamic({ ssr: false })` inside a client boundary. A poster image sits underneath and the canvas fades in once its first frame has rendered.
- **One renderer per view.** The hero has one `<Canvas>`. The studio has one `<Canvas>`. Product previews (Phase 7) share one canvas through drei `<View>` instead of mounting one per card.
- **Render on demand.** The hero uses `frameloop="demand"` and only invalidates while the camera or a light is still easing, so an idle page costs no GPU time. Rendering stops entirely when the hero scrolls out of view.

### Data flow (studio, Phase 2–6)

```
catalog (lib/data)  ─┐
                     ├─► studioStore (Zustand) ──selectors──► 3D scene (R3F)
UI panels ──actions──┘        │   ▲                              │
                              │   └──── commit on drag end ◄─────┘ (refs during drag)
                              ├─► budget selector (derived, memoised)
                              ├─► history (past/future snapshots) → undo/redo
                              ├─► autosave (localStorage, validated on restore)
                              └─► design files (.dreamroom.json) + quote email
```

---

## 2. Page structure

| Route | Sections | Phase |
| --- | --- | --- |
| `/` | Nav · 3D hero ("Your Space. Your Style. Your Dream.", live fabric + light controls, product hotspots) · Room categories · How it works · Featured furniture · Portfolio · Before/After slider · Testimonials · Consultation CTA · Footer | 1 |
| `/rooms` | A section per room type (Living, Bedroom, Kitchen, Home Office): photo, budget range, pieces that suit it, two rendered starting layouts with estimates → `/studio?template=` | 7 |
| `/studio` | Top bar (project name, save state) · central viewport · customization sidebar (Room, Walls, Floor, Furniture, Lighting, Budget) · bottom toolbar (Undo, Redo, Reset, Save, Preview, Get Quotation) · mobile bottom-sheet panels | 2–6 (shell in 1) |
| `/furniture` | Catalogue with search, category tabs, filters (room, material, price), sort; state in the URL | 7 |
| `/furniture/[id]` | Interactive 3D preview + styled photo, finishes (live in 3D), dimensions, materials, rooms, "Add to my design", templates that use it, related pieces | 7 |
| `/projects` | Portfolio filtered by room (`?room=`), engine-rendered before/after pairs with costed piece lists | 7 |
| `/about` | Story, philosophy, services, team, why DreamRoom (figures counted from the data) | 7 |
| `/contact` | Consultation form (name, email, phone, room type, budget range, preferred contact, description) → email to the studio | 6 |

---

## 3. Design system

**Mood:** warm gallery. Ivory paper, oak, linen, quiet bronze. Editorial serif headlines, generous whitespace, photography and 3D carry the colour.

### Colour tokens (`globals.css` → Tailwind utilities)

| Token | Hex | Use |
| --- | --- | --- |
| `ivory` | `#FAF7F2` | page background |
| `linen` | `#F3EDE4` | alternate section background |
| `sand` | `#E8DFD2` | cards, image placeholders |
| `oat` | `#D6C7B1` | borders on dark, swatch rings |
| `line` | `#E4DBCE` | hairlines and dividers |
| `oak` | `#A27B55` | the single accent: links, focus rings, step numbers |
| `walnut` | `#6B4E3B` | accent text on light |
| `stone` | `#7A7067` | secondary text |
| `ink` | `#1D1915` | primary text, primary buttons |
| `charcoal` | `#26211C` | dark sections (CTA, footer) |

No gradients beyond photo-legibility scrims; no glows.

### Typography

- **Display:** Instrument Serif (400, italic) for headlines, numerals and quotes. Tight tracking (−0.01em), line height 0.95–1.05.
- **Sans:** Manrope (400–700) for UI and body text. Body 16–17px / 1.65.
- **Eyebrow:** Manrope 600, 11–12px, uppercase, 0.22em tracking.
- Fluid scale: `display-xl clamp(3.25rem, 8vw, 7.5rem)`, `display-lg clamp(2.5rem, 5vw, 4.5rem)`, `display-md clamp(2rem, 3.4vw, 3rem)`.

### Layout & shape

- Container 1320px max, gutters 20px (mobile) / 40px (desktop). Section rhythm `py-24 md:py-32`.
- Radius: 4px images and cards, pill buttons. Hairline borders (1px `line`).
- Shadow `soft`: `0 1px 2px rgb(29 25 21 / .04), 0 18px 40px -18px rgb(29 25 21 / .18)`. Used sparingly on floating panels only.

### Motion

- Easing `luxe` = `cubic-bezier(0.22, 1, 0.36, 1)`. Reveals 0.9–1.1s, micro-interactions 0.2–0.35s.
- Scroll reveals via GSAP ScrollTrigger (fade + 24px rise, line masks for headlines). Images scale 1.08 → 1 on enter, 1 → 1.04 on hover.
- `prefers-reduced-motion`: no parallax, no smooth scroll, instant reveals.

### Core UI components

`Button` (primary / secondary / ghost / light, sizes sm–lg, works as link or button) · `Container` · `Eyebrow` · `SectionHeading` · `Reveal` · `Swatch` · `ImageFrame` · `BeforeAfter` · `Logo`.

---

## 4. Development roadmap

| Phase | Scope | Done when |
| --- | --- | --- |
| **1** | Architecture, tokens, root + site layouts, Navbar/MobileMenu/Footer, homepage (12 sections), 3D hero room, typed demo data, route shells | Builds with zero TS/lint errors; homepage responsive at 375/768/1440; hero renders with live fabric/light controls and a fallback |
| **2** | Studio shell + complete living-room scene (floor, walls, ceiling, windows, PBR, shadows, environment light, OrbitControls with limits, camera presets with smooth transitions) | Studio scene orbit/zoom/pan works on desktop + touch |
| **3** | Furniture registry, add/remove/select, move (drag on floor plane, snapping, room bounds), rotate, resize (clamped), per-item colour | Every catalog item can be placed and edited in 3D |
| **4** | Wall/floor materials (wood, marble, tile, plaster…), lighting presets (daylight, warm, cool, night), live budget | Panels change the actual scene; budget updates instantly |
| **5** | Zustand `studioStore`, undo/redo (snapshot history, commit on drag end), reset, local autosave | Every edit is undoable; refresh keeps the design |
| **6** | Supabase schema + RLS, auth (email magic link/password), save/load designs, share URLs `/d/[shareId]`, quotation + consultation submissions — *Supabase parts removed 2026-11-30; requests go by email* | A shared URL rebuilds an identical room for a logged-out visitor |
| **7** | Furniture catalog + detail with 3D preview, projects gallery, rooms, about, contact | All routes complete, no shells left |
| **8** | Performance pass (bundle split, texture compression, adaptive DPR), a11y, cross-device QA, SEO/OG, Netlify deploy | Lighthouse ≥ 90 on marketing pages; studio ≥ 50fps on mid-range laptop |

---

## 5. Required 3D assets

The project does not depend on downloads to run: everything below has a procedural stand-in built in code, so it stays fully functional while real assets are sourced.

| Asset | Phase 1–3 stand-in | Production target | Budget |
| --- | --- | --- | --- |
| Room shell (walls, floor, ceiling, window frames, skirting) | Procedural geometry | Stays procedural (dimensions are user-editable) | — |
| Sofa, armchair, coffee table, side table, floor lamp, plant/vase, rug, wall art | Procedural (rounded boxes, lathes, instanced leaves) | GLB from Poly Haven (CC0) or a custom Blender set, Draco/Meshopt | ≤ 1.5 MB each |
| TV unit, chair, bed, wardrobe, desk, shelving, decor items | Procedural (Phase 3) | GLB as above | ≤ 1.5 MB each |
| Floor materials (oak planks, herringbone, marble, porcelain tile, terrazzo, concrete) | Canvas-generated textures | Poly Haven / ambientCG PBR sets → KTX2 1k | ≤ 400 KB per set |
| Wall finishes (paint, limewash plaster, wood panelling, microcement) | Canvas noise + colour | as above | ≤ 300 KB per set |
| Fabrics (linen, bouclé, velvet, leather) | `MeshPhysicalMaterial` sheen + generated weave bump | Tileable normal maps | ≤ 200 KB each |
| Environment lighting | drei `Lightformer` rig (no HDR download) | Optional 1k interior HDRI | ≤ 1.5 MB |
| Photography | Unsplash (licence allows commercial use, no attribution required) | Commissioned renders / real project photos | via next/image |

---

## 6. Main technical challenges and solutions

| Challenge | Solution |
| --- | --- |
| WebGL in a server-rendered app | Canvas only inside `"use client"` + `next/dynamic({ ssr: false })`; poster image underneath; capability check before mounting |
| Re-render storms from a global store | Zustand selectors with shallow equality; scene reads transient values with `useStore.getState()` inside `useFrame`; drag updates go to refs, the store is committed once on pointer-up |
| Realism without heavy assets | Physical materials (sheen fabrics, clearcoat stone), Lightformer environment for soft reflections, directional "sun" through a real window opening for light patches, soft shadow maps, Neutral tone mapping for true colours |
| Performance across devices | `frameloop="demand"`, adaptive DPR with drei `PerformanceMonitor`, offscreen pause, shared geometries/materials, textures generated once and disposed on unmount, lazy GLB loading with `useGLTF.preload` |
| Devices that can't run 3D | WebGL + memory/cores heuristic → static poster or rendered stills; site stays fully usable |
| Undo/redo with continuous drags | History stores immutable snapshots of serialisable `DesignState`; drags commit one entry; capped at 60 entries |
| Placement that feels right | Raycast against the floor plane, clamp to room bounds minus the item's footprint, 5 cm grid snap, 15° rotation steps, scale clamped to 0.8–1.25 |
| Mobile editing | Tap-to-select, bottom-sheet panels, on-screen nudge/rotate buttons instead of a fiddly gizmo, two-finger orbit |
| Reproducible sharing | Versioned `DesignState` JSON; `designs.share_id` (nanoid) read through a `security definer` RPC so private designs are never listable |
| No backend to secure | Nothing personal is stored server-side: designs stay in the visitor's browser, requests leave via their own email app |

---

## 7. Domain model (draft)

```ts
type RoomType = 'living' | 'bedroom' | 'kitchen' | 'office'

interface DesignState {
  version: 1
  room: { type: RoomType; width: number; depth: number; height: number }
  wall: { materialId: string; color: string }
  floor: { materialId: string }
  lighting: { preset: 'daylight' | 'warm' | 'cool' | 'night'; intensity: number }
  items: Array<{
    uid: string; furnitureId: string
    position: [number, number]   // x, z on the floor (metres)
    rotationY: number            // radians
    color: string; scale: number
  }>
}
```

No database (the Phase 6 Supabase schema was removed on 2026-11-30). The design JSON that autosave and design files store is `StudioDesign` (Phase 5), not the draft above.

---

## 8. Phase log

### Phase 1 — done (2026-11-27)

**Built**
- Design tokens + base styles (`src/app/globals.css`), Instrument Serif + Manrope via `next/font`.
- Layouts: root, `(site)` (Navbar, MobileMenu, Footer, Lenis), `studio` (app shell).
- Homepage: all 12 sections. Inner routes are honest "in production" pages.
- 3D foundation reused by later phases: canvas textures (`three/materials/textures.ts`), shared materials + `useDisposable`, procedural models (Sofa, LoungeChair, CoffeeTable, SideTable, FloorLamp, OliveTree, Rug, WallArtPair), `RoomShell` with a real window opening, `LightingRig` (day ↔ evening via the shared `Mood` ref), `CameraRig` (aspect-based framing + parallax), `HotspotProjector`.
- Dev-only render rig `/dev/render/[shot]` + `scripts/process-renders.mjs` for stills.

**Decisions worth knowing**
- `cn()` uses `extendTailwindMerge` with the custom `text-display-*` sizes — without it, tailwind-merge drops them when a text colour follows.
- ESLint relaxes `react-hooks/immutability` and `react-hooks/use-memo` for `src/three/**` only: three.js objects are mutated in `useFrame` by design and React Compiler is off.
- Shadows use `shadows="percentage"`: three r187 removed `PCFSoftShadowMap` (R3F's `shadows={true}` default would log a warning).
- The `THREE.Clock` deprecation warning in the console comes from R3F 9.8 internals, not app code.
- Hero canvas fades in over an identical poster, so the intro dolly is off on the homepage (`intro` prop stays for the studio).

**Measured** (production build, desktop): marketing pages prerender static; three.js + scene chunk ≈ 235 KB gzip, loaded after idle and absent from the initial HTML; hero poster 81 KB.

**Carry into Phase 2**
- The studio needs its own camera controls (OrbitControls with limits) rather than `CameraRig`; reuse `RoomShell` but parameterise its dimensions.
- `Motion` adds ~100 KB gzip to the initial bundle (mobile menu, testimonials) — revisit in Phase 8.

### Phase 2 — done (2026-11-29)

**Built**
- `/studio` application shell (`components/studio/`): top bar (editable project name, room summary, reset, save image, preview), viewport, right sidebar on desktop / bottom sheet on phones, floating camera toolbar, keyboard shortcuts (1–5 views, F fit, +/− zoom, W walls, D dimensions, P preview, Esc).
- Parametric room (`three/room/`): walls built around real window/door openings (`geometry.ts` splits walls into piers, sills and heads with world-scale UVs), steel-framed window with sill, curtains and outdoor view, interior door with architrave and lever, skirting, floor slab, ceiling with downlights.
- **Cutaway walls**: a wall between the camera and the room drops to a low stub; the ceiling hides unless the camera is inside. Hidden surfaces are *ghosted* (`colorWrite`/`depthWrite` off, see `room/ghost.ts`) so they still cast shadows — the sun only ever enters through the window. Modes: Cutaway / Full / Low.
- Camera (`three/controls/StudioCamera.tsx`): drei OrbitControls with damping, distance and polar limits, pan clamped to the room; a director that answers store commands with arc-interpolated transitions (also eases the field of view): presets 3D / Front / Side / Top / Eye level, focus-on-piece (double-click in 3D or the sidebar list), zoom buttons; intro swing-in; turntable preview.
- Room settings: width 4.4–9 m, depth 4.2–8 m, ceiling 2.5–3.6 m. Furniture is placed relative to walls (`lib/studio/room.ts` → `resolvePosition`) so it stays put when the room resizes; windows/doors re-derive from the size.
- Dimension guides (width, depth, height), hover labels, PNG snapshot export (`lib/studio/snapshot.ts`).
- Zustand `studioStore` introduced now (room, layout, view state, camera commands) — Phase 5 adds edits + history to it.
- New catalogue item + model: Linea Media Console (with styled screen). `three/models/registry.tsx` maps `modelId` → component.
- Loading overlay, WebGL-unsupported fallback, error boundary and context-lost recovery screen.

**Verified**: all five presets on desktop and a 390 px phone; mouse orbit, right-drag pan (clamped), wheel zoom; touch one-finger orbit and two-finger pinch (CDP touch events); room resize re-frames the camera; wall modes; dimensions; list + double-click focus; preview + Esc; PNG download. `tsc`, `eslint`, `next build` clean.

**Carry into Phase 3**
- Selection and editing should build on `FurnitureLayer` (it already registers each piece's root object and handles pointer events) and turn `LayoutItem` positions into absolute, user-editable coordinates clamped to the room.
- The hero still uses its own `RoomShell`; consider moving it to `three/room/` once the studio room is feature-complete.

### Phase 3 — done (2026-11-29)

**Built**
- **Catalogue → 17 placeable pieces**, every one with a 3D model: new Haven bed, Arca wardrobe, Halo dining table + chair, Ola wingback, Atelier reading lamp, Terra vessels; Hugo leather sofa reuses the now-parametric `Sofa`. `FurnitureItem.mount` marks wall pieces (art).
- **Thumbnails rendered from the models** (`/dev/product/[modelId]` → `scripts/process-renders.mjs` → `public/images/furniture/*.jpg`, 3–9 KB each), so the panel shows exactly what lands in the room.
- **Placement rules** (`lib/studio/placement.ts`): footprints from catalogue dimensions × scale, rotated AABB clamping to the walls, 5 cm grid, 12 cm "magnetic" walls, 15° rotation steps (Shift = free), smart spot-finding for new pieces (nearest free floor spot to the centre, rugs ignored; wall pieces go to the clearest stretch of wall, avoiding windows/doors/other art).
- **Direct manipulation** (`three/components/FurnitureLayer.tsx`): click selects, double-click focuses; dragging the *selected* piece moves it on the floor (or along/up its wall for art) — dragging anything else still orbits, so rugs don't hijack the camera. A handle in front of the piece rotates it. Drags mutate the object directly and commit to the store once on release. Art hides with its wall in cut-away mode.
- **Store actions**: select, add, remove, duplicate, move, moveWallItem, setWall, setRotation/rotateBy, setScale (80–125 %, re-validated against the walls), setColor, nudge.
- **UI**: Room / Furniture tabs; catalogue with category filters; "In this room" list; inspector (finish swatches, scale, rotation buttons + angle slider, distances to walls, wall + height for art, focus / duplicate / remove); floating selection bar; phone bottom sheet shows the inspector via the bar's Edit button.
- **Shortcuts**: arrows nudge 5 cm (Shift 25 cm) relative to the camera view, R / Shift+R rotate, Delete, Ctrl/Cmd+D duplicate, Esc deselect.
- Dev-only `window.__studio` probe (projects a piece's local point to screen coordinates) for browser tests.

**Verified** (real pointer + keyboard input in Chromium): select; drag sofa (0.20, −2.00) → (1.15, −0.90) snapped; handle rotation to 75°; Terracotta + 120 % → 276 × 114 × 98 cm; camera-relative nudge and R; Ctrl+D then Delete; add bed and wardrobe to free spots; drag art along the back wall, move it to the right wall clear of the door; phone tap-select → Edit → finish change → add from catalogue. `tsc`, `eslint`, `next build` clean; homepage hero unchanged.

**Known limits (by design for now)**: no collision between pieces (overlaps are allowed); price does not change with scale; undo/redo arrives in Phase 5 — until then Reset restores the default room.

### Phase 4 — done (2026-11-29)

**Built**
- **Finish catalogue** (`lib/data/materials.ts`): 9 floors (natural / smoked oak planks, oak chevron, Carrara, Nero Marquina, porcelain, terracotta, terrazzo, polished concrete) and 5 wall materials (paint, limewash, microcement, timber panelling, brick slips), each with two texture variants and an installed price per m²; an 11-colour palette.
- **Painters split from three.js** (`three/materials/painters.ts`): every surface is painted on a seeded canvas once; `textures.ts` wraps the canvases for the GPU, and the UI turns the very same canvases into swatch previews (`previewOf`) — no three.js in the interface bundle, and previews always match the scene. Wall textures are neutral and tinted by the chosen colour. The homepage floor is still the identical seed/painter.
- **Walls**: finish per wall (`walls: Record<WallSide, WallFinish>`), edited for all walls or one (accent wall). Texture/bump/roughness swap on the existing ghostable material; colour eases in over ~0.6 s.
- **Floor**: physical material per finish (clearcoat for stone/terrazzo/concrete), tiled to real-world size.
- **Lighting presets** (`three/components/StudioLighting.tsx`): Daylight, Warm (low golden sun, lamps half on), Cool (high, soft, blue-white overcast light with wider shadow blur), Night (moonlight, dark sky, lamps + four ceiling spotlights) and a brightness (exposure) slider. All values ease together; lamps, downlights, ceiling bounce and window sky follow via the shared `Mood`.
- **Budget** (`lib/calculations/budget.ts`, pure): furniture grouped by product, floor area × rate, net wall areas (minus window/door) × rate grouped by finish, delivery & assembly (6 %, min $150). Live total in the top bar (animated), Budget tab with breakdown bar, line items and an optional target ("$588 over budget").
- Sidebar now has six icon tabs: Room, Walls, Floor, Furniture, Light, Budget.

**Verified (Phase 4)**: walls → sage paint + natural-oak slatted back wall (estimate $18,128 → $18,938); floors Carrara / terracotta / chevron with exact deltas (e.g. +30 m² × ($230 − $95)); Nero at eye level; all four presets; target $20,000 → "$588 over budget"; breakdown reconciles (furniture $11,270 + floor $4,500 + walls $4,142 + delivery $676 = $20,588); phone: Walls tab in the sheet, brick applied, sheet shows the live estimate. `tsc`, `eslint`, `next build` clean; homepage hero day/evening unchanged.

### Phase 5 — done (2026-11-29)

**Built**
- **`StudioDesign`** (`types/index.ts`): the serialisable design — name, room, layout, wall finishes, floor, lighting, budget target. View state (camera, selection, panels) is never part of it. Phase 6 saves exactly this to Supabase.
- **Undo / redo** (`store/studioStore.ts`): every design action goes through one `commit(label, key, recipe)` that
  - records the previous design with a human label ("Move Sorrento Sofa", "Floor: Terrazzo"),
  - **coalesces** bursts with the same key inside 900 ms (slider drags, typing the name, held arrow keys) into one step — drags already commit once on release,
  - skips no-ops, clears the redo stack, and caps history at 80 steps.
  Undo/redo swap whole designs (structural sharing keeps snapshots cheap), drop a selection that no longer exists and announce "Undone: …". Reset, Start new and Open file are undoable too, so nothing destructive needs a confirm dialog.
- **Autosave** (`lib/studio/useAutosave.ts`): restores the last design on open (history starts empty, "Welcome back" notice) and saves 600 ms after each change (reference checks, no polling). Storage failures show "Not saved (storage blocked)".
- **Validation** (`lib/studio/persistence.ts`, Zod 4): anything read from storage or a file is parsed — unknown furniture ids are dropped, rooms are clamped, wall textures must belong to their material; invalid data is ignored (storage) or rejected with a readable message (files).
- **Design files**: download as `<name>.dreamroom.json`, open via a native file picker (a `<label htmlFor>` — no ref), start a new design.
- **UI**: undo/redo buttons whose tooltips name the step, "Saved on this device" status, a ⋯ menu (save image, download/open design, start new; on phones also reset). Shortcuts: Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z, Ctrl+Y (text inputs keep their own undo).

**Verified** (real input in Chromium): labelled steps for drag, floor, add, room-width slider (8 steps → 1 undo), rename; undo ×5 walks back each change incl. the sofa returning to (0.20, −2.00); redo ×2; reload restores sofa (1.05, −1.15) + Terrazzo with empty history; design file download → new → undo → open restores the room; invalid file → clear error; corrupted autosave → falls back to the default room without errors; Reset is undoable; phone menu fits at 390 px. `tsc`, `eslint`, `next build` clean.

### Phase 6 — done (2026-11-29)

**Built**
- **Database** (`supabase/migrations/20261129000000_dreamroom_init.sql`, seed generated from the TS catalogue by `npm run db:seed` → `supabase/seed.sql`): `profiles` (created by an `auth.users` trigger), `rooms` / `furniture` / `materials` (public read, no writes from the browser), `designs` + `design_items` (owner-only RLS on every operation), `quotations` and `consultation_bookings` (no direct access at all).
- **Functions**: `save_design` (SECURITY INVOKER — runs under the caller's RLS; updates the caller's design or inserts a new one, replacing its resolved items in one transaction), `get_shared_design` (SECURITY DEFINER, returns a design only when its owner made it public, by unguessable 16-hex `share_id`), `submit_quotation` / `submit_consultation` (SECURITY DEFINER, validated, rate-limited per email, return a reference; a quote links only to a design the requester owns). Privileges are explicitly revoked where Supabase's default grants would otherwise apply.
- **Client** (`lib/supabase/`): browser client from `@supabase/ssr` with the public anon key only; typed data layer that validates every response (Zod) and parses design JSON through the same `parseDesign` as autosave/files. Without env vars the app runs in a clearly labelled *unconfigured* mode.
- **Accounts** (`store/authStore.ts`, `components/account/AuthDialog.tsx`): email + password sign-in/sign-up, magic link, "check your email" when confirmation is on; the listener is reference-counted.
- **Studio** (`store/cloudStore.ts`): Save (Ctrl/Cmd+S) stores the design with a 480×300 JPEG thumbnail and estimate; status shows *Saved to your account* / *changes not in your account yet*; the link to the account design survives reloads for the same user only and is forgotten on New / Open file / opened copies, so a save can never target someone else's design. **Share** dialog creates/revokes the public link (saving first so the link shows what you see) with copy-to-clipboard. **My designs** lists saved designs with thumbnails, opens one (undoable), deletes with an inline confirm. **Get a quote** sends the exact design snapshot + estimate (signed in or not). Top bar rearranged: Undo/Redo · Estimate · Reset · Image · Preview · Save · Share · ⋯ · Get a quote — what doesn't fit moves into ⋯ by width.
- **Shared designs** (`/d/[shareId]`, `components/shared/SharedDesignView.tsx`): read-only 3D (`readOnly` in the studio store — clicks fly the camera to a piece instead of selecting), piece list with prices, estimate breakdown, *Open a copy* (hands the design to the studio via sessionStorage; undo returns to your own room) and *Request a quote*. `noindex`.
- **Contact** page: consultation form (React Hook Form + Zod, honeypot) → `submit_consultation` with a reference on success.
- Shared UI: native `<dialog>` `Dialog` (focus trap, Esc, backdrop click; studio shortcuts pause while one is open) and form fields with wired labels/errors.

**Decisions worth knowing**
- **Cache Components keep visited routes mounted (React `<Activity>`)**. The viewer and the studio share the studio store, so neither relies on effect ordering: the studio resets read-only mode and restores its own design when it starts (once per page load, or after the viewer used the store); the viewer re-applies its design each time it is shown.
- Without Supabase, Save/Share/My designs open an honest "Accounts aren't connected here" dialog (with design-file download), and Quote/Consultation hand a fully written request to the visitor's email app — labelled as such, never pretending to have sent anything.
- The service-role key is never needed: everything the browser does is allowed by RLS or by a narrowly scoped function.

**Verified**
- `npm run db:test`: the real migration + seed in embedded Postgres (PGlite) with Supabase-style roles — 17 checks (RLS isolation, forking instead of overwriting another user's design, sharing by id only, rate limits, constraints, cascades).
- End to end in Chromium against a local stand-in for Supabase's Auth + REST APIs backed by the same migration in PGlite (verification harness only, not shipped): sign-up from Save → saved with 9 items + 19 KB thumbnail + profile; rename → "changes not in your account yet" → Ctrl+S updates in place; share → copy link → anonymous visitor opens `/d/…` (read-only, list focus, estimate $19,778) → anonymous quote stored with the snapshot → *Open a copy* (undo returns to the default room; Save asks the visitor to sign in) → back/forward keep each page's design; signed-in quote prefilled and linked to the owned design; My designs open/delete (confirm, items cascade); sign out / wrong password / sign in restores the account link; stop sharing → visitor sees "This design isn't shared"; contact booking stored, 4th request in an hour rate-limited; email-confirmation and magic-link messages; 390 px layouts without overflow. Unconfigured mode checked separately. `tsc`, `eslint`, `next build` clean.
- Not verified here: a real Supabase project (needs your project URL + anon key) and real emails (confirmation, magic link).


### Phase 7 — done (2026-11-29)

**Built**
- **Catalogue → 23 pieces.** Six new procedural models (`three/models/Workspace.tsx`, `Kitchen.tsx`): Forma writing desk, Arc desk chair, Lattice bookcase, Fenna kitchen run (cabinets, honed Carrara worktop and upstand, sink, induction hob, oak shelf), Isola waterfall island, Halo counter stool; a new `kitchen` category. Thumbnails are rendered from the models like the others (now kept at 640 px).
- **Room templates** (`lib/studio/templates.ts`): two furnished layouts per room type, built only from catalogue pieces with anchored positions, their own room sizes, finishes and lighting. `npm run check:templates` validates each one (design schema, nothing moved by the room constraints, no overlapping floor pieces except seats tucked under tables). Stills come from the real scene via the dev rig `/dev/template/<id>` (+ `/before` for the empty room).
- **Studio intents** (`lib/studio/intents.ts`): other pages ask the studio for something once, applied after the saved design is restored and always undoable — `?template=` / `?room=` (start from a template; the query is then removed), "Open a copy" (shared designs), "Add to my design" (product pages, with the chosen finish). The studio also gains a room-type control, a "For this <room>" catalogue filter and a **Start a new design** chooser (templates per room type with rendered thumbnails and estimates, or an empty room).
- **3D view framing**: the 3D preset now searches for the distance at which every outer corner of the room fits the actual viewport (it was a fixed multiple of the longest side, which cropped near-square rooms on narrower canvases).
- **Pages**: `/furniture` (filters + sort, URL-synced), `/furniture/[id]` (23 static pages; `ProductStage` gained orbit controls and keeps the thumbnail framing, so the render doubles as the poster under the canvas), `/rooms`, `/projects` (room filter + before/after pairs with costed piece lists), `/about` (figures counted from the data). Homepage cards now link to product pages and the "layouts" count comes from the real templates. The "in production" placeholder component is gone.

**Decisions worth knowing**
- **Kept-alive pages and URL state.** With Cache Components, Next keeps visited routes mounted. The catalogue and projects filters keep local state seeded from the URL, mirror it with `history.replaceState(null, …)` (a non-null state makes Next ignore the update) and are keyed on `useRouter().bfcacheId`, so a fresh link such as `/furniture?room=kitchen` restarts from its URL while back/forward keeps what you had.
- Routes that read `params` (`/furniture/[id]`) render their body inside `<Suspense>` with a skeleton, as the instant-navigation check requires; with `generateStaticParams` they are still fully prerendered.
- Portfolio projects, team members and testimonials are illustrative demo content and say so on the page; prices, counts and before/after images come from the live data and the 3D engine.

**Verified** (Chromium, real input): catalogue room/category/material/price/search/sort, URL round-trip and reload, empty state, fresh-link reset of the kept-alive page; product page 3D load, orbit, live finish change, reset view, Add to my design (the desk lands selected in black ash, one undo step); rooms → template → studio (undo returns to the previous design); new-design chooser (template and empty room, undoable), room-type relabel, "For this home office" filter; projects filter + before/after tabs; about images; 390 px layouts without horizontal overflow (viewer overlay and card headings adjusted); templates fit the 3D view on desktop and phone. `tsc`, `eslint`, `check:templates` (8/8), `db:test` (19/19 — now also checks that the committed `supabase/seed.sql` matches the catalogue and that a design with every piece saves; the seed was regenerated for the six new pieces), `next build` clean.

### Phase 8 — done (2026-11-29)

**Performance**
- **3D starts on engagement.** The homepage hero and the product-page viewer show their still render first (identical framing, so the canvas fades in over it seamlessly) and start three.js when the visitor moves the pointer, touches, presses a key, hovers/focuses the viewer or changes a finish — or after ~3.5 s of idle time. Loading, reading and the first scroll no longer compete with three.js, procedural textures and shader compiles. Product pages also have an explicit "Explore in 3D" button.
- **Smaller startup bundles** (Turbopack analyzer, `next analyze --output` + `next analyze export`): GSAP + ScrollTrigger load on demand (`lib/motion/gsap.ts`) and Lenis runs on its own frame loop, hooked to ScrollTrigger once it arrives; the mobile menu (and Motion with it) loads on first use, prefetched on hover/focus/touch of the menu button; the testimonials load Motion's crossfade after the first story change; the contact form loads Zod + its resolver when it first validates; the Supabase SDK loads when an account feature is first used; product/shared pages hand off to the studio through a dependency-free module. Initial JS (gzip, analyzer estimate): home 329 → 261 KB, catalogue 321 → 255, contact 365 → 264, rooms 314 → 247.
- **Error page**: a friendly error boundary for the marketing pages (`(site)/error.tsx`, Next 16's `retry`).
- **Hydration**: catalogue and portfolio are prerendered with every item and hydrated as is; URL filters apply right after (previously a Suspense fallback made React render the whole grid twice). Homepage sections and the footer are separate Suspense boundaries, so hydration runs as several short tasks.
- **LCP**: page-intro and hero text animate with transform only (`animate-settle`), so the largest text is painted at first render; the first portfolio images and the About story image are preloaded.
- **Product viewer**: loads on intent only (hover, touch, focus, a finish change or the "Explore in 3D" button); GSAP warms up on the first scroll rather than at idle time.
- **Adaptive resolution** (`three/components/AdaptiveResolution.tsx`) on the studio, hero and product viewer: drei's PerformanceMonitor misreads idle gaps between on-demand frames as dropped frames, so this samples only back-to-back frames and steps the pixel ratio by 0.25 when the median frame time exceeds 24 ms (or rises back when frames hold the refresh rate), with at most three direction changes.
- **Fonts self-hosted** (`src/app/fonts`, OFL) via `next/font/local`: no build-time Google Fonts fetch (which breaks Turbopack builds on Netlify's Linux image), size-adjusted fallbacks kept.

**Accessibility** — colour tokens darkened just enough for WCAG AA text contrast (oak #a27b55 → #846445, stone #7a7067 → #736961), dim footer text lifted, the decorative footer wordmark drawn as SVG, missing h2 levels added (catalogue, portfolio), Motion animations respect `prefers-reduced-motion` (`MotionConfig reducedMotion="user"`), reveals never hide content that's already on screen at load.

**SEO** — `sitemap.xml` (all pages + 23 products), `robots.txt` (shared-design links and dev rigs excluded), schema.org JSON-LD (HomeAndConstructionBusiness on the homepage, Product with offer and dimensions on product pages), canonical URLs for products, absolute URLs from `NEXT_PUBLIC_SITE_URL` or Netlify's build-time `URL`.

**Deploy** — `netlify.toml` (build, Node 22, security headers, image caching); Netlify's Next.js adapter supports Next 16 incl. Cache Components.

**Measured** — Lighthouse 12.8 against `next start` on this machine; mobile = Lighthouse's simulated mid-range phone (slow 4G, 4× CPU), median of three runs (individual runs in brackets); "was" = the Phase 8 baseline.

| Page | Mobile perf (median of 3) | was | Mobile LCP | Mobile TBT | Desktop perf | was | A11y | Best practices | SEO |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | **75** (75/68/75) | 57 | 3.8 s | 620 ms | **100** | 63 | 99 | 100 | 100 |
| `/furniture` | **73** (77/73/73) | 69 | 3.6 s | 690 ms | **100** | 99 | 100 | 100 | 100 |
| `/furniture/sorrento-sofa` | **81** (81/84/79) | 49 | 3.4 s | 420 ms | **100** | 84 | 100 | 100 | 100 |
| `/rooms` | **85** (85/90/83) | 92 | 2.9 s | 390 ms | **99** | 99 | 100 | 100 | 100 |
| `/projects` | **81** (81/78/82) | 74 | 3.5 s | 420 ms | **100** | 100 | 100 | 100 | 100 |
| `/about` | **80** (80/87/80) | 80 | 3.3 s | 480 ms | **100** | 100 | 100 | 100 | 100 |
| `/contact` | **81** (81/90/78) | 77 | 3 s | 530 ms | **100** | 100 | 100 | 100 | 100 |

- Mobile performance is **below the 90 target** on every page (73–85 median). What remains is the cost of downloading and hydrating ~170 KB of startup JavaScript (React + Next ~110 KB of it) under Lighthouse's simulation. Real paint is fast: observed first and largest paint are 0.2–0.5 s on every page. Identical builds swing 7–10 points between runs on this machine (one late task measured 293 ms in one run, 604 ms in the next), so treat single runs with care. Blocking prefetch requests made no difference (tested in a 4×-throttled browser).
- Desktop performance 99–100 on every page; accessibility 99–100, best practices 100, SEO 100 everywhere.
- axe-core (WCAG 2.1 AA + best practice): 0 violations on all marketing pages, the studio (incl. its dialogs, menu and phone layout) and the shared-design page after the fixes above.
- Studio frame rate on this laptop's integrated GPU (Intel UHD Graphics, 1440×900, pixel ratio 1) during a continuous orbit drag and four camera flights: median frame 16.7 ms (60 fps, display-capped), p95 17.7 ms, average 55 fps.
- Regression checks: Phase 6 account flows re-run against the local Supabase stand-in with the lazily loaded client (sign-up → save with 9 items, share link, reload keeps the session, anonymous viewer + quote, contact booking); lazy mobile menu (focus, Esc), testimonials, contact validation, reveals after scrolling, file picker from the ⋯ menu; no console errors. Layouts checked at 390, 768×1024, 1024×768, 844×390 landscape, 1280 and 1440 (a clipped footer email at 1024 px was fixed).

**Not covered** — Safari/WebKit and Firefox engines (only Chromium browsers are installed here; the APIs used were reviewed for Safari 15.4+); real devices; Lighthouse on the live Netlify URL (needs the deploy). Further mobile gains would come from hydrating less (e.g. server-rendering the catalogue cards and passing them to the client filter) — a structural change left for after deployment, where real-user numbers can guide it.

### 2026-11-30 — Supabase removed (client decision)

The client doesn't want accounts, so everything that needed Supabase was taken out rather than left switched off:
- **Removed**: sign-in / sign-up, Save to account and My designs, share links and the `/d/[shareId]` viewer (with its "Open a copy" hand-off and read-only scene mode), the Supabase client and auth/cloud stores, `supabase/` (migration + seed), the `db:seed` / `db:test` scripts and the `@supabase/*` and PGlite packages.
- **Kept**: autosave in the browser ("Saved on this device"), design files (download / open from ⋯), undo/redo, templates, Add to my design from product pages.
- **Quotes and consultations** now always go by email: the form validates (Zod), then opens the visitor's email app with everything written out (for quotes: the room, every piece with its price and the estimate), and the quote dialog offers the design file to attach.
- The studio top bar lost Save and Share, so Reset and Save image now show from 1024 px.
- Site copy that promised accounts or share links was reworded (How it works, About → Services, one testimonial).
- A full snapshot of the source before this change is in `../dreamroom-3d-before-supabase-removal.zip` (next to the project folder), so the Supabase version can be restored if ever needed. The Phase 6 log above describes what it did.

### 2026-11-30 — Live on GitHub Pages

- **Where**: https://sayan30082000.github.io/DreamRoom-3D/ — the `gh-pages` branch, rebuilt by `.github/workflows/pages.yml` on every push to `main`.
- **Static build** (`npm run build:pages` → `out/`, switched by `GITHUB_PAGES=true` in `next.config.ts`): `output: "export"`, base path `/DreamRoom-3D`, `trailingSlash` (GitHub Pages can't serve `furniture.html` next to the `furniture/` folder of product pages). Cache Components and partial prefetching are off because `next build` refuses partial prerendering in export mode; nothing in the app needs them to work, only to stream on a server.
- **Images**: no optimiser on a static host, so `src/lib/utils/imageLoader.ts` asks Unsplash's CDN for each width and serves the site's own (already compressed) images under the base path. It has no `"use client"`, because the hero poster calls `getImageProps` on the server.
- **Left out of the static build** with `pageExtensions: ["tsx"]`: `robots.ts` / `sitemap.ts` (route handlers can't be exported alongside Cache Components' segment-config rules, and under `/DreamRoom-3D/` crawlers never read them) and the `/dev` render rigs, now named `page.dev.tsx` (they need `instant = false`, which needs Cache Components). The normal build lists `dev.tsx` as a page extension, so the rigs still work in `next dev`.
- **Base-path fixes**: the furniture and projects filters write their URL with `window.location.pathname` (which includes the base path) instead of `usePathname()` (which doesn't).
- **Windows export bug** (Next 16.4.6): prefetch files are written as nested folders (`__next.(site)/rooms/__PAGE__.txt`) instead of the flat names the router requests (`__next.(site).rooms.__PAGE__.txt`). `scripts/build-pages.mjs` flattens them, so a Windows build matches the Linux one CI makes. It also writes `.nojekyll`, otherwise GitHub's Jekyll step drops `_next/`.
- **Checked locally** with `npm run preview:pages` (serves `out/` the way GitHub Pages does): home, client-side navigation, furniture filters (reload included), product page + 3D viewer, Add to my design → studio, projects filter, trailing-slash redirect, the 404 page, fonts, and no failed requests.

### 2026-11-30 — Booking on the homepage, reviews

- **Consultation form on the homepage**: the closing section (`ConsultationCTA`, anchor `/#book`) now holds the booking form itself beside the pitch. `HomeConsultationForm` loads the form's code when the section is within ~1,200 px, so the homepage's first load is unchanged.
- **Write a review** (Client stories): a dialog with a 1–5 star rating (radio buttons drawn as stars), name, email (never published), project, city and the review, plus consent to publish. Zod validates it (`reviewSchema`), then it opens the visitor's email app addressed to the studio — the same hand-off as quotes and consultations. The dialog loads on first hover/focus/click.
- **Review site link**: set `site.reviewsUrl` (Google, Trustpilot…) and Client stories shows "Read all reviews ↗" next to the button; while it's `null` nothing is shown.

### 2026-11-30 — Scroll-built room, named tokens, sample stories

- **How it works is a scroll story** (`ScrollRoomStory` + `three/scenes/ScrollRoomScene`). The section is 330–380 svh tall with a sticky, full-height panel. A GSAP ScrollTrigger tween (scrub 0.6) turns the scroll into a progress value from 0 to 1, which lives in a plain object (`createStoryProgress`), so nothing re-renders per frame. The scene subscribes and calls `invalidate()`, so it draws only while the scroll moves. React state changes only when the active step or the number of landed pieces changes.
  - Timeline in `lib/homepage/roomStory.ts`, shared by the scene and the copy: boxes cleared (0.02–0.10), room fitted out (0.04–0.24), 8 pieces land from 0.26 to 0.64 (rug unrolls, art slides down the wall, the olive grows, the rest drop), evening lights at 0.80. Steps start at 0, 0.25, 0.64 and 0.80.
  - `RoomShell` takes an optional `build` value: the oak floor is laid over the concrete behind a moving clipping plane (two planes share the edge, so there's no z-fighting and no stretched texture; needs `gl.localClippingEnabled`), and the walls, ceiling and trim are tinted from the bare colours to the finished ones.
  - The camera starts at the `SHOWCASE` framing, the same as the before/after renders. So `before.jpg` is a pixel match for the first frame, and the canvas fades in over it. The camera then eases lower, closer and to the left.
  - Estimate: the [Magic UI Number Ticker](https://magicui.design/docs/components/number-ticker) (MIT), copied into `components/magicui` and loaded with the section. It springs to the new total as each piece lands, with "+ piece · price" under it.
  - No WebGL: `before.jpg` and `after.jpg` cross-fade by the `--story` CSS variable. Reduced motion: the scrub isn't smoothed, the camera stays at the before framing, and pieces appear without moving.
  - Checked at 375, 768, 1024, 1280 and 1920 px wide. `ScrollProgressLine` was removed; its hairline is now drawn from `--story`.
- **Named tokens** (`globals.css` `@theme`): status colours (error, success), photo and viewport backdrops, a title scale and an interface type scale, plus page width, gutters, header height and section spacing. 287 raw values in the components were replaced, and a computed-style diff of 7 pages before and after showed only the planned merges (9→9.5, 11→11.5, 12→12.5, 13.5→13, 16→17, 24→26, 28→30, 32→34 px). `cn()` registers the new names with tailwind-merge. Without that, `text-ui` was taken for a colour and dropped next to `text-ink`.
- **Client stories are marked as samples**: a note under the heading and a "Sample" tag next to each name, until real reviews arrive.

### 2026-11-30 — 3D interface across the site

Every major element gets its own 3D treatment while staying real HTML (accessibility, SEO and links unchanged). The pieces:

- **Shelf: live 3D product models in cards** (`lib/shelf.ts`, `components/shelf/{ModelView,ShelfHost}`, `three/shelf/ShelfCanvas`). Cards register the box they want a model in. `ShelfHost` (in the site layout) mounts one fixed, transparent canvas (z-30, under the z-50 header) the first time a card asks, and only with WebGL. For each visible card, the renderer sets the viewport to the card's box and the scissor to its on-screen part, shows only that model, and renders with that model's own camera, framed exactly like `ProductStage` (so the studio render underneath is a seamless poster). Frames are drawn on scroll, resize and cursor moves, plus continuous sway and float on the high tier without reduced motion. Category labels moved out of the picture, because the canvas draws over it. The whole card is a click target (a lifted overlay link), since the lifted text layers would otherwise shrink a stretched link.
- **CSS 3D system** (`globals.css`, `@layer components`, so utilities still win): `.tilt` (+ `.tilt-frame`, `.tilt-media`, `.lift`, `.lift-lg`, `.glare`), `.btn-3d` (Button sets `data-variant`), `.pill-3d`, `.glass`, `.icon-tile`, `.chip-3d`, `.raised`, `.recessed`, `.lift-link`, `.float`, `.depth-in` (scroll-driven), plus keyframes for 3D `rise`, `settle` and `dialog-in`.
- **`Tilt.tsx`** writes `--rx`, `--ry`, `--sx`, `--sy`, `--gx`, `--gy` and `--hover` once per frame from the pointer (fine pointers only, no reduced motion). **`PointerParallax.tsx`** writes only `--mx`/`--my` on `<html>`; CSS moves every `[data-depth="N"]` element through the `translate` property (one rule per depth value used). It never touches the elements themselves, because writing their inline styles raced React hydration when the cursor was over the page during load.
- **`Reveal`** now rises in 3D: it starts 140 px back and tipped 11°, and GSAP animates `z`, `y` and `rotationX` to 0.
- Applied to: header (glass, lifting links), logo chip, footer (lifting links, perspective wordmark), every SectionHeading and PageIntro (layered depth), hero copy, room / collection / portfolio / project / team / template / info cards (tilt), the scroll-story card (tilt and glass estimate), icons (tiles), filter tabs and contact choices (pills), dimension, stat and fact panels (raised), forms (recessed), dialogs (3D entrance), and the 404 page.
- Checked: 7 pages plus the studio at 1440 and 375 px wide; reduced motion (no tilt, drift or float; models still), no WebGL (no canvas, renders stay, no errors). No sideways scroll anywhere new (the projects filter row's 15 px in Playwright is the desktop scrollbar, the same as before).
- **Speed follow-up (same day):** Lighthouse showed the catalogue blocking the main thread for about 3 s (three.js plus every model built at once on load), and page-load text painting late. Fixes: the shelf canvas now starts on the first scroll, touch, pointer move or key press (like the hero 3D), and models are built one at a time, 80 ms apart; the page-load `settle` keyframe is back to a plain 2D move (a 3D transform there delays when Chrome counts the text as painted). Result: catalogue desktop 65 → 95 (TBT 970 → 30 ms), phone TBT about 3 s → about 0.3 s.
- **Hero 3D on interaction only (same day, user's choice):** the hero no longer auto-starts after 3.5 s idle. That start sometimes landed inside Lighthouse's window (homepage phone runs swung between 58 and 77, with TBT from 0.6 to 12 s, before and after the 3D pass). It now starts on the first pointer move, touch or key press; until then the still render (identical framing) stays.
- **Dark scroll story + 3D card (same day):** "How it works" now sits on charcoal with ivory text, oat accents and the light button variant. The room card swivels with the story (`.story-stage`: from rotateY −16°, rotateX 8° and 70 px back at the start, to facing the viewer, then on to +6° by the evening), floats, still tilts toward the cursor, and the estimate card hangs 56 px in front of it in 3D. A warm oat glow behind the card brightens with `--story`. The section uses `overflow-x: clip`, which clips the glow without breaking the pinned (sticky) panel. Netlify instructions were removed from the README.
