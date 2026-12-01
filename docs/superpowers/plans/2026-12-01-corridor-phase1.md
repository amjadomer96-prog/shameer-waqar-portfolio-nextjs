# The Corridor, Phase 1 (Checkpoint 1) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** The home page becomes a scroll-driven 3D corridor tiled with frames of all 15 projects, with a Tunnel / Sphere / Spiral / Index view switcher, full fallbacks, and the old home sections moved to `/about`.

**Architecture:** A Python script turns each walkthrough into stills packed into WebP atlases plus a JSON manifest. Pure JS modules (`lib/corridor/*`) compute tile layouts, scroll segments and the view choice, and are unit-tested. The home page is server-rendered DOM (one section per project, the Index list, a contact room) with a fixed R3F canvas behind it; one instanced mesh draws every tile, morphing between per-instance layout attributes in the vertex shader. Lenis + Motion's frame loop stay the single clock; the canvas renders with `frameloop="never"` and is advanced in that loop after Lenis.

**Tech Stack:** Next.js 16 (App Router, JS), React 19, three 0.186 + @react-three/fiber 9, Lenis, Motion, GSAP (new, for timelines), Tailwind 3, node:test, Python 3 (Pillow, imageio-ffmpeg) for the asset script.

**Spec:** `docs/superpowers/specs/2026-12-01-corridor-redesign-design.md`

## Global Constraints

- Branch `redesign/corridor`; never push `main`. Preview on Vercel (amjadomer96).
- The active project is always sharp, full colour, unobscured (spec §2 anti-goals).
- Facts only: no invented clients, numbers, quotes or awards.
- Display type Panchang (Fontshare, self-hosted woff2), body Geist, labels Geist Mono. No thin/italic serif.
- Colours: canvas `#0A0B0D`, ink `#EDECE8`, muted `#9297A0`; one accent at a time = the project's `accent`.
- three.js loads only after first paint; DPR cap 2 desktop / 1.5 phone; render paused when hidden.
- Reduced motion, no WebGL, no JS → complete Index page.
- Keep all metadata, JSON-LD, sitemap, robots, llms.txt, OG. `tests/seo.test.mjs` keeps passing; update only where content moved.
- Repo files have mixed line endings: match each file's HEAD style before committing.

## Review Focus

1. Fast scroll or a jump from the rail mid-flight → camera, DOM name and active video agree on the same project (test: `segmentAt` boundaries; e2e jump check in Task 8).
2. Returning to `/` via Back after opening a case study → scroll position and view restore, no blank canvas (Task 7 step).
3. A tab hidden mid-video, or WebGL context lost → video paused, canvas replaced by Index, no console errors (Task 7 test).
4. Keyboard only: Tab reaches every project link in DOM order and the switcher; Enter opens; focus visible over the canvas (Task 4 test).
5. Phone in portrait with WebGL → fewer tiles, no video texture, touch scroll smooth, nothing scrolls sideways (Task 7 + Task 8 screenshots at 390px).

---

### Task 1: Tile atlases and manifest

**Files:**
- Create: `scripts/build-tiles.py`, `public/corridor/atlas-{0..n}.webp`, `public/corridor/atlas-m-{0..n}.webp`, `lib/corridor/manifest.json`
- Test: `tests/corridor.test.mjs`

**Interfaces:**
- Produces `lib/corridor/manifest.json`: `{ tile: {w:512,h:320}, atlases: [{src, srcMobile, w, h}], tiles: [{slug, n, atlas, u, v, uw, vh}] }` where `u,v,uw,vh` are 0..1 UV rect, `n` the tile's index within its project.

- [ ] **Step 1: Write failing tests** in `tests/corridor.test.mjs` (pure, no server):
  - `manifest covers every project with 4 to 8 tiles` — for each `PROJECTS` slug, `tiles.filter(t=>t.slug===slug).length` between 4 and 8.
  - `every tile UV rect is inside 0..1 and its atlas exists` — `u>=0 && v>=0 && u+uw<=1 && v+vh<=1`, `atlases[t.atlas]` defined, `fs.existsSync("public"+src)` for both `src` and `srcMobile`.
  - Add `"test:unit": "node --test tests/corridor.test.mjs"` to package.json scripts and make `npm test` keep running `tests/*.test.mjs` (seo needs a server; unit tests don't).
- [ ] **Step 2:** `npm run test:unit` → FAIL (manifest missing).
- [ ] **Step 3: Implement `scripts/build-tiles.py`** (run with `python -I`). For each project in order (read slugs and media by parsing `lib/projects.js` via `node -e` export to JSON): if `walkthrough.mp4` exists, grab 7 stills at evenly spaced times from 1 s to duration−1 s with imageio-ffmpeg, cropped/scaled to 512x320; iFund uses its 9 `screens` and SafaLife its `deck` images, each fitted on a `#111317` 512x320 tile (contain). Pack into 4096x4096 atlases, 8 columns x 12 rows (96 per atlas), 4 px gutter, WebP q 78; mobile copies at 2048 (half). Write the manifest.
- [ ] **Step 4:** run the script; `npm run test:unit` → PASS. Check total atlas weight < 3 MB desktop, < 1 MB mobile.
- [ ] **Step 5: Commit** script, atlases, manifest, test, package.json.

### Task 2: Corridor maths (layouts, segments, view choice)

**Files:**
- Create: `lib/corridor/layout.js`, `lib/corridor/scroll.js`, `lib/corridor/view.js`
- Test: `tests/corridor.test.mjs` (extend)

**Interfaces:**
- Produces:
  - `tunnelLayout(tiles, { half = 1.6, depthPerProject = 9 }) -> { pos: Float32Array(n*3), rot: Float32Array(n*3), seg: Float32Array(n) }` — each project's tiles spread over its segment on the 4 inner faces (left/right/floor/ceiling), facing inward; `seg[i]` = project index.
  - `sphereLayout(tiles, { radius = 6 }) -> { pos, rot }` — tiles on the inside of a sphere (Fibonacci distribution), facing the centre.
  - `spiralLayout(tiles, { radius = 3.2, pitch = 0.42, turns }) -> { pos, rot }` — helix, facing outward.
  - `tunnelLength(projectCount, depthPerProject = 9) -> number`
  - `segmentAt(progress /*0..1*/, count) -> { index, local /*0..1*/ }` — `index` clamped to `count-1` at progress 1.
  - `chooseView({ reduce, webgl, slowFps, query, stored }) -> "tunnel"|"sphere"|"spiral"|"index"` — `reduce || !webgl` → `"index"`; `query` wins if valid; `slowFps && query!=="tunnel"` → `"index"`; else `stored` if valid; else `"tunnel"`.

- [ ] **Step 1: Write failing tests:**
  - `tunnel tiles sit on a wall and inside their project's segment`: for every i, `Math.abs(pos.x)≈half || Math.abs(pos.y)≈half` (1e-6), and `-pos.z` within `[seg*depth, (seg+1)*depth]`.
  - `layouts return finite numbers for every tile` for all three.
  - `segmentAt boundaries`: `segmentAt(0,15)` → `{index:0,local:0}`; `segmentAt(1,15).index===14`; `segmentAt(1/15,15).index===1`; `segmentAt(0.999999,15).index===14`.
  - `chooseView`: reduce→index; no webgl→index; `query:"sphere"`→sphere; slowFps→index; slowFps+query tunnel→tunnel; stored "spiral"→spiral; junk query→tunnel.
- [ ] **Step 2:** run → FAIL.
- [ ] **Step 3:** implement the three files (plain ES modules, no three.js import so Node can test them).
- [ ] **Step 4:** run → PASS.
- [ ] **Step 5: Commit.**

### Task 3: Type and chrome

**Files:**
- Create: `public/fonts/panchang-700.woff2`, `public/fonts/panchang-800.woff2`, `components/site/Chrome.js` (replaces `Header.js` usage), `lib/clock.js`
- Modify: `app/layout.js` (add `next/font/local` Panchang as `--font-display`), `tailwind.config.js` (`fontFamily.display`), `app/globals.css`
- Test: `tests/corridor.test.mjs` (extend)

**Interfaces:**
- Produces `karachiTime(date: Date) -> "21:40"` (24 h, Asia/Karachi), and `<Chrome />` (client): wordmark → `/`, pill nav `[Work "/#index", About "/about", Contact "/#contact"]` (Lab/Process/Archive added in Phase 3), live clock "Karachi 21:40 · available for work", command palette button kept.
- [ ] **Step 1: Failing test** `karachiTime formats Karachi time`: `karachiTime(new Date("2026-12-01T16:40:00Z")) === "21:40"`.
- [ ] **Step 2:** run → FAIL. **Step 3:** implement `lib/clock.js` with `Intl.DateTimeFormat("en-GB",{timeZone:"Asia/Karachi",hour:"2-digit",minute:"2-digit",hour12:false})`; download Panchang 700/800 woff2 from Fontshare (one family per request: `https://api.fontshare.com/v2/css?f[]=panchang@700,800`, take the woff2 URLs) into `public/fonts/`; wire `next/font/local` with `display:"swap"`; build `Chrome` (clock updates every 30 s; renders server time-less placeholder `--:--` until mounted to avoid hydration mismatch). Case-study pages switch to `Chrome` too.
- [ ] **Step 4:** run → PASS; `npm run build` passes.
- [ ] **Step 5: Commit.**

### Task 4: Home page DOM, Index, contact room, /about

**Files:**
- Create: `app/about/page.js`, `components/corridor/HomeSections.js` (server), `components/corridor/IndexList.js` (client, reuses WorkIndex hover preview), `components/corridor/ContactRoom.js`
- Modify: `app/page.js`, `lib/seo.js` (`homeJsonLd()` without FAQ; new `aboutJsonLd(faq)` with FAQPage), `app/sitemap.js` (+`/about`), `components/site/ProjectRail.js` (rail labels `07 / 15`), `tests/seo.test.mjs`
- Delete from home: `PhoneScrub`, `BrowserFlatten`, `IrisReveal`, `HorizontalDeck`, `Field` usage (keep the files until Phase 3 Lab decides).

**Interfaces:**
- Produces DOM contract used by Tasks 5-7: `<main data-corridor>` containing, in order, an intro `<header>` with the single `h1` ("Shameer Waqar" + one-line role), one `<section id={slug} data-segment={i} data-accent={accent}>` per project (name in Panchang, kind, year, origin, link "Open case study" → `/work/slug`), `<section id="index">` (IndexList), `<section id="contact">` (ContactRoom). Segment sections are `min-h-[100svh]`, name centred (vanishing point), transparent background.
- [ ] **Step 1: Update tests first:** in `tests/seo.test.mjs` add `/about` to `PAGES`; move the FAQPage assertion to a new test `about page carries the FAQ and its structured data` (FAQ question text visible in HTML + FAQPage node); add `home page lists every project as a section in order` (regex `id="<slug>"` for each, indexes increasing); keep `home page links to every case study` and `hero headline is visible before JavaScript runs` (update its expected text to the new h1).
- [ ] **Step 2:** `npm run build && npm start` then `npm test` → the new tests FAIL.
- [ ] **Step 3:** implement; About page = existing `About`, `Skills3D`, `Path`, `Faq` sections + Chrome + footer, metadata title "About Shameer Waqar" (30-60 chars with suffix), description 70-155 chars.
- [ ] **Step 4:** rebuild, `npm test` → all pass (107 + new).
- [ ] **Step 5: Commit.**

### Task 5: The corridor scene

**Files:**
- Create: `components/corridor/CorridorCanvas.js` (client, dynamic-imported, `ssr:false`), `components/corridor/Tiles.js`, `components/corridor/tileShader.js`, `components/corridor/useCorridorScroll.js`
- Modify: `components/motion/SmoothScroll.js` (export the Lenis instance getter; corridor registers `frame.render` callback that calls R3F `advance(timestamp)`), `package.json` (+`gsap`)

**Interfaces:**
- Consumes: manifest (Task 1), `tunnelLayout/sphereLayout/spiralLayout/tunnelLength/segmentAt` (Task 2), DOM contract (Task 4).
- Produces: `<CorridorCanvas view onReady(progress) onSegment(index) />`; `window.__corridor = { setView(name), flyTo(slug) }` for Tasks 6-7.
- [ ] **Step 1:** Tiles: one `InstancedMesh` per atlas, `PlaneGeometry(1.6,1)`, `ShaderMaterial` with instanced attributes `aFrom/aTo` (vec3 pos), `aFromRot/aToRot`, `aUv` (vec4 rect), `aSeg`; uniforms `uMorph`, `uMap`, `uFogNear/Far`, `uFogColor`, `uTint`(accent), `uActiveSeg`, `uHover`(instance id). Fragment: atlas sample, fog to canvas colour, accent tint on the active segment's edges only (never over the image centre), hovered tile brightened 6% and pushed 0.15 toward camera in the vertex shader.
- [ ] **Step 2:** Camera: z = `-progress * tunnelLength`, slight sway from pointer (±0.08), looks down −z. Progress = scroll position of `<main data-corridor>` from its top to the start of `#index`. `onSegment` fires when `segmentAt` index changes; DOM sets `--accent` and the rail's active item.
- [ ] **Step 3:** Clock: `frameloop="never"`; register one Motion `frame.render` callback that calls `advance(timestamp)` after Lenis's `frame.update`. Pause when `document.hidden`. DPR `[1, 2]`.
- [ ] **Step 4:** Click a tile → `router.push('/work/'+slug)` after a 450 ms camera dolly into that tile (GSAP tween on camera z/x/y). Raycast on pointermove throttled to 30 Hz.
- [ ] **Step 5: Verify** with a Playwright script (scratchpad): load `/`, wait for `window.__corridor`, scroll to segment 7, screenshot; assert the DOM name visible is project 7's and no console errors. **Commit.**

### Task 6: Active video tile and loader

**Files:**
- Create: `components/corridor/VideoTile.js`, `components/corridor/Loader.js`
- Modify: `CorridorCanvas.js`

**Interfaces:**
- Consumes `onSegment(index)` (Task 5).
- [ ] **Step 1:** One hidden `<video muted playsInline loop preload="none">` reused; on segment change set its sources (`.webm` then `.mp4`), play, and show it on a separate plane at the wall slot that faces the camera mid-segment (largest tile, 2.4x1.5), crossfading from the still. Pause when the segment leaves, the tab hides or the view isn't tunnel. Phones (`pointer: coarse`): no video, the poster tile instead.
- [ ] **Step 2:** Loader: overlay counting `01 → 15` from real atlas load progress (`THREE.LoadingManager`), min 0 ms, max = actual load; skipped when `sessionStorage.corridorSeen` or reduced motion; the DOM below stays readable (overlay is `pointer-events-none` after 1.5 s even if loading continues).
- [ ] **Step 3: Verify:** Playwright — after scrolling to KRAVE, `video.currentSrc` ends with `krave/walkthrough.webm` and `!video.paused`; after `document.visibilityState` hidden (emulate via `page.evaluate` dispatch + CDP `Emulation.setFocusEmulationEnabled`), video paused. **Commit.**

### Task 7: View switcher and fallbacks

**Files:**
- Create: `components/corridor/ViewSwitcher.js`, `components/corridor/useCapabilities.js`
- Modify: `app/page.js`, `CorridorCanvas.js`

**Interfaces:**
- Consumes `chooseView` (Task 2), `__corridor.setView` (Task 5).
- [ ] **Step 1:** Switcher pill bottom-right: Tunnel / Sphere / Spiral / Index, `role="radiogroup"`, arrow keys move, URL `?view=` updated with `history.replaceState`, choice stored in `sessionStorage.corridorView`. Morph: GSAP tween `uMorph` 0→1 over 1.1 s (`land` ease) after swapping `aFrom/aTo`. Sphere: OrbitControls-like drag rotate (no zoom), scroll disabled for the canvas, DOM sections hidden (`data-view` on `<main>`), project label follows hovered tile. Spiral: scroll rotates (angle = progress × turns × 2π) and rises. Index: canvas fades out and unmounts after 600 ms; `#index` becomes the first thing under the intro.
- [ ] **Step 2:** Capabilities: `webgl` (canvas `getContext("webgl2")`), `reduce` (media query), `slowFps` (median frame time of the first 120 frames > 50 ms), `coarse`. Phones: half-res atlases, ≤ 4 tiles per project, DPR ≤ 1.5. Context loss → `setView("index")` and a one-line note in the switcher ("3D views are off on this device"). Back navigation: restore view from `sessionStorage`, Lenis `scrollTo` saved position.
- [ ] **Step 3: Verify:** Playwright runs — reduced-motion emulation → no canvas, index visible; `?view=sphere` → canvas + `data-view="sphere"`; switching with keyboard works; force context loss (`WEBGL_lose_context`) → index view, no uncaught errors. **Commit.**

### Task 8: Checkpoint verification and preview

- [ ] **Step 1:** `npm run test:unit` and (`npm run build && npm start`) `npm test` → all pass.
- [ ] **Step 2:** Playwright screenshots at 1440x900 and 390x844: intro, segment 1, 7, 15, contact room, each view; check the active project is sharp; check no horizontal scroll at 390.
- [ ] **Step 3:** Lighthouse on the local build for `/` (record numbers; the real check is PageSpeed on the preview), and confirm three.js chunk is not in the initial JS.
- [ ] **Step 4:** One fresh reviewer (most capable model) on the branch diff: corridor scene, fallbacks, SEO moves. Fix findings.
- [ ] **Step 5:** Push `redesign/corridor`; wait for the Vercel preview; send the owner the link, screenshots and what to try.
