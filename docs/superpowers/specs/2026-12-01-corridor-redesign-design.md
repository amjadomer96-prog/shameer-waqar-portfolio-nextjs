# The Corridor: portfolio redesign

Date: 2026-12-01. Owner: Shameer Waqar. Repo: `shameer-waqar-portfolio-nextjs` (Next.js 16, JS, Tailwind 3, three.js + R3F, Motion, Lenis).
Builds on branch `add-recent-work` (15 case studies, re-recorded media), which is not merged yet.

## 1. Intent

The owner wants the portfolio to prove his taste and artistic range at first sight, to clients who will
otherwise skim and leave. In his words: "do something crazy", "client should be impressed by how good my
taste in design is", "whoever opens the portfolio easily goes through all project visuals", "add more
pages so clients spend more time", "fusion of more themes", using animos.app-style showcase animations
(his reference: the Card Tunnel preset, a corridor tiled with images receding to a vanishing point).

Success: a client opening the site sees all of the work within seconds, wants to keep exploring, and can
always find a specific project quickly. The site itself is the strongest piece in the portfolio.

## 2. Goals, non-goals, anti-goals

Goals
- One spatial idea carries the whole site: a 3D corridor built from the projects' own visuals.
- Every project's visuals are reachable from the home page in one scroll or one click.
- A second, plain way to browse is always one click away (Index).
- Each case study opens with its own showcase motion (the "fusion of themes").
- New pages that reward staying: Work index, Lab, Process, About, Archive, Contact.
- It stays fast, accessible and fully crawlable; the existing SEO work survives.

Non-goals (v1)
- Sound (no audio, no sound gate).
- A CMS; content stays in `lib/*.js`.
- Rewriting case-study copy. That is phase 2 ("content"); the redesign restyles existing copy and only
  writes new copy for the new pages.
- TrueKicks and Island case studies (blocked on the owner).

Anti-goals (a failure even if it technically works)
- The work blurred, tinted or covered while someone is trying to look at it. The active project is always
  sharp and full colour.
- A site you can't use without WebGL, on a phone, with reduced motion or without JavaScript.
- Template looks: gradient blobs, glass everywhere, bento grids, fake testimonials, logo walls, award claims.
- Thin or italic serif "AI look" display type (owner dislikes it).
- A tech demo with no clear way to the work or to contact.

## 3. Constraints

- Hosting: Vercel, amjadomer96 account. Preview branch first; `main` only after the owner's OK.
- Media exists per project in `public/work/<slug>/`: `walkthrough.webm` (AV1) + `.mp4` (H.264), 1120x700,
  ~20 s; `poster.webp` 1440x900; `m-home.webp` 390x844; `captions.vtt`. iFund has 9 phone screens;
  SafaLife has phone shots in `public/images/`.
- Performance: Lighthouse on the Vercel preview (PageSpeed Insights, not this PC, whose CPU benchmark
  is ~500) mobile ≥ 80 and desktop ≥ 90 for `/` and a case study. three.js loads only after first paint.
- Accessibility: keyboard reachable everything, visible focus, captions on videos, reduced motion honoured.
- Must keep: per-page metadata, JSON-LD, sitemap, robots, `llms.txt`, OG images, and the 107 tests in
  `tests/seo.test.mjs` (update tests only where a page legitimately changed; add tests for new pages).
- Facts only: no invented clients, numbers, quotes or awards.

## 4. Approaches considered

- **A. The Corridor (chosen, with B inside).** The tunnel is the home page and the spine of the site.
  Most memorable and closest to the owner's reference; heaviest to build, needs strong fallbacks.
- **B. The Exhibition.** Each project shown by a different animos-style preset as you walk a gallery.
  Widest range, but risks reading as a sampler with no single idea. Folded into A: each case study opens
  with its own preset.
- **C. Editorial + tunnel.** Type-led index with the tunnel as hero only. Fastest and most readable, but
  not the "crazy" the owner asked for.

The owner picked A with B inside.

## 5. Art direction

- **Thesis:** "Walk through the work." The portfolio is a lit corridor in the dark, built entirely from
  frames of the shipped projects. Colour comes only from the work; each project tints the corridor with
  its accent while you are passing it.
- **Hero focal asset:** the corridor itself, with the current project's name in very large display type
  floating at the vanishing point.
- **Type:** display **Panchang** (Fontshare, bold/extrabold, wide) for project names and page titles;
  **Geist** for body; **Geist Mono** for labels, counters, the clock. Scale contrast is extreme: names up
  to ~14vw, metadata at 11-12px mono. Load Panchang from Fontshare one family per link (it drops families
  in multi-family requests), self-host if practical.
- **Colour:** keep Night Canvas #0A0B0D, Warm Paper Ink #EDECE8, Steel Muted #9297A0. Fog fades to the
  canvas colour. One accent at a time = the current project's `accent`.
- **Chrome (every page):** top-left wordmark; top-centre or top-right a pill nav (Work, Lab, Process,
  About, Contact); a live Karachi clock (UTC+5) with "available for work"; bottom-right the view switcher
  on the home page.
- **Entry:** a short loader counting `01 → 15` that reflects real texture-loading progress, then the camera
  flies in from the corridor mouth. Skippable; never longer than the actual load; skipped for reduced
  motion and repeat visits in the same session.

## 6. The home page

### 6.1 The corridor (Tunnel view, default)
- A square-section tunnel. Walls, floor and ceiling are tiled with frames of the 15 projects, in order.
  Each project owns a "segment" of the tunnel; segments are separated by a short gap with the project's
  number.
- Tiles: 6 to 8 stills per project extracted from its walkthrough (plus iFund/SafaLife phone screens),
  ~100 tiles total, packed into a few WebP atlases. Instanced planes, one draw call per atlas.
- Scroll (Lenis) drives the camera along the tunnel. One render clock: R3F advanced from the GSAP ticker
  after Lenis (the pattern used on Boost), so camera and page never drift.
- As the camera enters a segment: the corridor's light and fog tint to the project's accent; the project's
  name, kind and year set in at the vanishing point; one tile (the one facing the camera) swaps to the
  project's live video (one `<video>` element at a time, reused). Leaving the segment swaps it back.
- Hover a tile: it lifts toward the camera slightly. Click a tile or the name: the camera flies into that
  tile and the case study opens (see 8).
- A progress rail shows `07 / 15` and the project names; clicking one flies there.
- The tunnel ends in the **Contact room**: the end wall is a large type call to action with email copy and
  links, and the route `/contact` exists as a page too.

### 6.2 View switcher: the same tiles in other layouts
The switcher morphs the same instanced tiles between layouts (each tile animates from its tunnel position
to its new one), so switching itself is a showcase:
- **Tunnel**: as above.
- **Sphere**: the tiles on the inside of a sphere; drag to look around, click to open.
- **Spiral**: a helix of tiles; scroll rotates and rises through it.
- **Index**: the WebGL canvas fades out and a full typographic list of all 15 projects appears (name,
  kind, year, stack, client/concept), with a poster preview following the pointer (the existing
  WorkIndex behaviour). This view is plain DOM.
The chosen view is remembered for the session. URL reflects it (`/?view=sphere`) so it can be shared.

### 6.3 What happens to today's home sections
About, Path (experience) and FAQ move to `/about`, with the FAQPage structured data moving with the visible
FAQ; the home keeps its Person/WebSite structured data. Skills move to `/about` too (Skills3D may go to the
Lab). The four home showcases (PhoneScrub, BrowserFlatten, IrisReveal, HorizontalDeck) are retired from the
home; the case-study media components stay. Tests move with the content. (Builder's call.)

### 6.4 Under the canvas
The home page DOM always contains the Index list and a short intro, rendered on the server. This is what
crawlers, no-JS visitors, reduced-motion visitors and failed-WebGL visitors get, styled as a complete page.

## 7. Phones, reduced motion, failures
- Phones with WebGL: the corridor runs with fewer tiles (~50), lower DPR (max 1.5), no video texture
  (poster tile instead) and touch scroll. Sphere/Spiral available; drag works with touch.
- Reduced motion: Index view only, no loader, no camera flight.
- No WebGL / context lost, or the corridor running below ~20 fps for the first 2 seconds: Index view, with
  a note in the switcher that 3D views are off. The budget (tiles, texture size, no heavy post-processing)
  is set so the corridor runs smoothly on the owner's own PC, which is the checkpoint machine. `?view=tunnel`
  forces the corridor for review. (Builder's call.)
- No JavaScript: the server-rendered Index page, fully usable.

## 8. Case studies (`/work/[slug]`)
- **Transition in:** from the corridor, the clicked tile scales to fill the screen and becomes the case
  study's opening showcase (View Transitions where supported, a plain cross-fade otherwise).
- **Opening showcase (the "B inside"):** the first screen of each case study is an animos-style preset
  built from that project's tiles, with the name in display type. One preset per project, chosen to fit:
  - Cover Ring: KRAVE, Crumble
  - Sphere Wall: Elysium 3D Store
  - Card Tunnel (short): Boost Drink, Flonk office
  - Spiral Stream: Revocalize
  - Iso Cascade: LDS HRMS, A&A Communication
  - Stairway: Stonebridge
  - Orbit: W Authority Group, Amariya
  - Fan Shuffle / Deck: iFund, SafaLife (phone screens)
  - Grid Dive: LDS Library, Elysium Scent
  The builder may reassign presets for visual balance; each preset is a layout function over the same
  tile component, so presets share one implementation.
- **Below the showcase:** the existing content (role, year, platform, live link, the site recording in its
  browser frame with phone beside it, brief/outcome, features, stack), restyled to the new type and chrome.
- **Next project:** the page ends with the next project's tiles receding as a short tunnel; scrolling into
  it opens the next case study, so a visitor can walk the whole portfolio case study to case study.
- The current particle-field background is retired from all pages. Its shapes move to the Lab.

### 8.1 Amariya: the flagship product case study (owner's request)
The owner designed, developed and shipped Amariya end to end. Its case study shows the whole product, not
one page, as a sequence of chapters, each with its own captures (recorded like the other walkthroughs):
1. **The sales site** (amariya.legitdesign.studio): home and the three niche pages, Hotels & restaurants,
   Clinics, Dental, each shown and named.
2. **The receptionist at work, per niche:** the live demos `/demo` (hotel), `/demo/clinic`, `/demo/dental`:
   the 3D reception, the voice orb, the transcript, a booking being made.
3. **The widget:** one script tag puts Amariya on any business's site, themed to it.
4. **The AI automation, start to end:** a diagram of a call: guest speaks → ElevenLabs agent → tools
   (check availability, book, find, change, cancel, hand over, practice info) → the Postgres booking
   database (a room night can't be sold twice) → confirmation → the post-call webhook saves the
   conversation → staff see it in the dashboard.
5. **The staff dashboard:** today's view, bookings, appointments, rates and rooms, hand-overs and
   conversations, captured from a demo business with demo data only.
6. **What was shipped:** languages, niches, the stack, tests.
Facts come from the `amariya-receptionist` repo and the live site; anything unverified (for example email
confirmation, multi-language claims) is checked before it is written. Live link: amariya.legitdesign.studio.
The Amariya role line becomes "A Legit Design Studio product. I designed, developed and shipped it end to
end." (FAQ copy follows in phase 2.)

## 9. New pages
All have real, factual copy (drafted by the builder from the repo, the existing `lib/profile.js`,
`lib/projects.js` and the studio site; owner reviews in phase 2).
- **/work**: the full Index as its own page, filterable by type (Web, App, 3D, Store, Internal; a project can
  have several) and by origin (Client / Studio / Concept), with a grid/list toggle. Each project gets an
  `origin` and a `types` field in `lib/projects.js`. Client: iFund (an LDS client), KRAVE, A&A,
  Elysium Scent, Elysium 3D, W Authority. Studio (Legit Design Studio products): LDS Library, Amariya, HRMS,
  SafaLife, Flonk. Concept: Crumble, Stonebridge, Boost, Revocalize. Every project, plus Also shipped.
- **/lab**: live experiments built from the same tiles and shapes: Image Trail (posters follow the cursor),
  Vortex, Mosaic Wipe, the old particle shapes (morph between them), and one shader piece. Each has a short
  note on how it is made. This is where the "how good my taste is" range lives.
- **/process**: how a project goes from brief to Figma to live: steps, tools, what the client gets, with
  real examples from the case studies (no invented timelines or prices).
- **/about**: who Shameer is, the studio with Ubaid Qureshi (designdev.net), experience and education
  (from `lib/profile.js`), skills, a real photo if the owner provides one (no generated faces).
- **/archive**: Island, LDS Live Status, designdev.net, the portfolio itself and other smaller builds.
- **/contact**: the corridor's end room as a page: email, LinkedIn, GitHub, availability, time zone.
- Navigation between pages uses the same transition language (a quick corridor flash or tile wipe).

## 10. Motion system
- GSAP (core + ScrollTrigger) is the motion system for scroll choreography, intros and page transitions.
  Lenis stays the only smooth-scroll engine (already installed), wired to ScrollTrigger.
- Motion (framer) stays only where it already drives small UI (command palette, nav marker) and is not
  used for anything new; no property is driven by both.
- Headings reveal word by word with an accessible unsplit name.
- Curves: keep `land` and `snap` from DESIGN.md.

## 11. Decided by the owner
- Direction A with B inside; full creative freedom on everything else.
- Origins: iFund is an LDS client, designed by Ubaid Qureshi and developed by Shameer. LDS Library, Amariya
  and HRMS are LDS projects designed and developed by Shameer; SafaLife is an LDS product developed by him.

## 12. Left to the builder
- Tunnel geometry, tile sizes, camera speed, fog values, how many stills per project.
- Exact preset per case study (balance), the Lab's experiment list beyond the ones named.
- Whether atlases are WebP or KTX2.
- Loader design within section 5's rules.
- Component structure and file layout.

## 13. Delivery
- Branch `redesign/corridor` from `add-recent-work`; Vercel preview; the owner checks; merge to `main`
  only with the owner's OK.
- Checkpoint 1: the home corridor with real tiles and the view switcher, on a preview, before the
  case studies and new pages are built.
