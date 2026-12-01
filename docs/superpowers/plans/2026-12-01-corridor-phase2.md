# The Corridor, Phase 2 (case studies) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Every case study opens with its own animos-style 3D showcase of that project's frames, the case pages take the Corridor look, each ends in a short tunnel into the next project, and Amariya becomes a full product case study in chapters.

**Architecture:** Pure preset layouts (`lib/corridor/presets.js`, unit-tested) place N instances of one project's frames and animate them with time `t`. One client component (`components/case/Showcase.js`) renders a preset with the existing tile shader and atlases in an R3F canvas inside the case hero, with the project's poster as the static fallback. Amariya's chapters are data (`lib/amariya.js`) rendered by `components/case/Chapters.js`, with fresh captures from the live product and an HTML/CSS flow diagram.

**Tech Stack:** as Phase 1 (Next 16, R3F 9, three 0.186, GSAP, Motion frame loop), Playwright for captures and checks.

**Spec:** `docs/superpowers/specs/2026-12-01-corridor-redesign-design.md` §8, §8.1

## Global Constraints
- Same as Phase 1 (branch `redesign/corridor`, facts only, sharp work, fallbacks, SEO tests green, line endings per file).
- Showcase canvases render only while on screen; DPR ≤ 1.5; poster fallback for reduced motion, no WebGL, lost context.
- Amariya dashboard captures use the demo businesses' logins locally only; never print or commit credentials; demo data only.

## Review Focus
1. A case page opened directly (no corridor visit) on a phone → showcase or poster, no blank hero, h1 visible before JS.
2. Reduced motion → poster image, no canvas, no motion.
3. Navigating case → next case → Back → no leaked canvases/videos (one WebGL context at a time).
4. Amariya page length and weight: images lazy below the fold, no layout shift.
5. Keyboard: the next-project tunnel is a real link; focus visible.

---

### Task 1: Preset layouts
**Files:** Create `lib/corridor/presets.js`; Test `tests/corridor.test.mjs`.
**Produces:** `PRESET_FOR: Record<slug, presetName>` (KRAVE, Crumble → `coverRing`; Elysium 3D → `sphereWall`; Boost, Flonk → `cardTunnel`; Revocalize → `spiralStream`; HRMS, A&A → `isoCascade`; Stonebridge → `stairway`; W Authority, Amariya → `orbit`; iFund, SafaLife → `fanDeck`; LDS Library, Elysium Scent → `gridDive`), and `presetPose(name, count, t) -> { pos, rot, scale, camera: { pos:[x,y,z], look:[x,y,z] } }` (t in seconds; motion loops).
- [ ] Failing tests: every slug in PROJECTS has a preset; every preset returns finite arrays of length count*3/count*3/count and a finite camera at t = 0, 1.7, 20.
- [ ] Implement; tests pass; commit.

### Task 2: Showcase component
**Files:** Create `components/case/Showcase.js` (client, loads `ShowcaseCanvas.js` dynamically on idle), `components/case/ShowcaseCanvas.js`.
**Consumes:** `presetPose`, `PRESET_FOR`, manifest, tile shader.
- [ ] Browser check first (scratch `case.mjs`): `/work/krave` has a canvas in the hero after load; reduced motion → no canvas and the poster image visible; no page errors; navigating to the next case and back leaves exactly one canvas.
- [ ] Implement: instanced tiles = the project's frames repeated to 28 (fanDeck 9/6 phone screens), poses from `presetPose(name, count, clock)` each frame (cheap: ≤ 40 instances), camera from the preset, fog/tint from the project's accent, IntersectionObserver pauses off screen, context loss → poster. Poster = `project.poster` (or first screen) as a `next/image` under the canvas.
- [ ] Check passes; commit.

### Task 3: Case page in the Corridor look
**Files:** Modify `app/work/[slug]/page.js`, `components/work/CaseMedia.js` (type only), remove `Field`.
- [ ] Update `tests/seo.test.mjs` first: case pages link to `/#index` in the breadcrumb (was `/#work`) and to the next case study (existing test).
- [ ] Hero = full-height showcase with the name in Panchang (h1, painted at once), headline, facts strip (role, year, platform, live, origin); then media, brief/result, features as before in the new type; then the **next-project tunnel**: a `cardTunnel` showcase of the next project's frames inside a link (`aria-label="Next case study: <name>"`).
- [ ] Suites + case.mjs pass; screenshots desktop/phone for 3 projects; commit.

### Task 4: Amariya captures
**Files:** Create `scripts/capture-amariya.mjs` (scratch-safe), `public/work/amariya/ch/*.webp`, `public/work/amariya/ch/*.webm|mp4`.
- [ ] Capture 1440x900 posters + short scroll clips (AV1 + H.264) of amariya.legitdesign.studio `/`, `/hotels`, `/clinics`, `/dental`; demos `/demo`, `/demo/clinic`, `/demo/dental` (3D reception + widget open); the dashboard (log in with a demo business locally, today / bookings / appointments / conversations / handoffs / rates). Verify each image: no real customer data, no credentials on screen.
- [ ] Commit media.

### Task 5: Amariya chapters
**Files:** Create `lib/amariya.js` (chapters as data, facts from the `amariya-receptionist` repo and live site), `components/case/Chapters.js`, `components/case/FlowDiagram.js`; Modify case page to render chapters when `project.slug === "amariya"`; update `lib/projects.js` Amariya entry (live, intro, outcome, features) from verified facts.
- [ ] Test first: unit test that every chapter's media files exist; SEO test that `/work/amariya` has the six chapter headings.
- [ ] Chapters: 1 Sales site (4 pages), 2 Receptionist per niche (3 demos), 3 Widget, 4 AI automation start to end (diagram: caller → ElevenLabs agent → tools → Postgres booking DB → confirmation → post-call webhook → dashboard), 5 Staff dashboard, 6 What shipped. Each media lazy below the fold.
- [ ] Suites pass; commit.

### Task 6: Verify and preview
- [ ] Unit + SEO suites; case.mjs; screenshots of 4 case pages + Amariya at 1440 and 390; Lighthouse on /work/krave and /work/amariya locally.
- [ ] One fresh reviewer (opus) on the phase diff; fix Critical/Important with a failing check first.
- [ ] Push; preview link to the owner.
