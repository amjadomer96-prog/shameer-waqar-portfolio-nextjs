# The Corridor, Phase 3 (new pages) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans. Steps use checkbox (`- [ ]`) syntax.

**Goal:** Add the pages that reward staying — Work, Lab, Process, Archive, Contact — in the Corridor look, wired into the chrome, sitemap, palette and llms.txt.

**Architecture:** Server-rendered pages under `app/<page>/page.js`, sharing `Chrome`, `Footer` and a `PageHead` (label + Panchang title + lede). Project tags live in `lib/projects.js` (`types`). Interactive bits are small client components. The Lab reuses existing pieces (the particle field and its shapes, the showcase presets) as live experiments.

**Spec:** `docs/superpowers/specs/2026-12-01-corridor-redesign-design.md` §9

## Global Constraints
- As Phases 1-2. Facts only: no invented prices, timelines, clients or numbers. Every page: one h1, title 30-60 chars with suffix, description 70-155, canonical, in the sitemap.

## Review Focus
1. Filters on /work with JavaScript off → every project still listed (filters are progressive).
2. Lab experiments with reduced motion → still frames, no runaway animation; each canvas only renders on screen.
3. Keyboard through filters and the preset picker; visible focus.
4. Phone widths: no sideways scroll on any new page.
5. The chrome's nav marks the current page on every route.

---

### Task 1: Page plumbing and tags
**Files:** `lib/projects.js` (+`types` per project), `lib/pages.js` (title/description/path per new page), `components/site/PageHead.js`, `components/site/Chrome.js` (links: Work /work, Lab /lab, Process /process, About /about, Contact /contact), `app/sitemap.js`, `components/site/CommandPalette.js`, `app/llms.txt/route.js`, `tests/seo.test.mjs` (+ the five pages in PAGES), `tests/corridor.test.mjs` (every project has ≥1 type from Web/App/3D/Store/Internal/AI).
- [ ] Tests first (fail), then implement, then green; commit.

### Task 2: /work
Index of all projects: filter chips (origin: All/Client/Studio/Concept; type), grid/list toggle; each item = poster, name, kind, year, stack, link. Filters work by hiding with `data-*` attributes and a small client script; without JS all show. Also shipped below.
- [ ] Browser check first (filter to Studio shows exactly the 5 studio projects; list/grid toggle; no JS → 15 links); implement; commit.

### Task 3: /lab
Four experiments, each with a short note on how it is made:
1. **Preset playground** — pick any project and any of the nine showcase presets; renders the Showcase live.
2. **Particle shapes** — the retired particle field returns here, morphing through its shapes as you scroll (sections with `data-shape`).
3. **Image trail** — posters spawn along the pointer path in a box (pointer-fine only; touch gets a tap-to-scatter).
4. **Mosaic wipe** — two frames of a project, a grid of cells flips from one to the other on hover/scroll.
- [ ] Browser check first (picker changes the canvas preset; reduced motion → still frames; no errors); implement; commit.

### Task 4: /process, /archive, /contact
- Process: how a project goes from brief to live — Brief, Design (Figma, with Ubaid on studio work), Build, Test (the test suites in these projects), Ship (Vercel, previews, the owner's OK), Hand over (admins, content files) — each step with real examples linked to case studies.
- Archive: Also shipped (Island, designdev.net, LDS Live Status, this portfolio) plus earlier/smaller builds already named in the site's copy.
- Contact: the contact room as a page (email, copy, LinkedIn, GitHub, Karachi time, availability); the home's contact section restyled to match.
- [ ] SEO tests for the three pages first; implement; commit.

### Task 5: Verify, review, preview
- [ ] Unit + SEO suites; browser checks; screenshots desktop/phone of each new page; one fresh reviewer (opus); fix Critical/Important first-failing; push; preview.
