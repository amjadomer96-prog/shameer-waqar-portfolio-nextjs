// Pure unit tests for the corridor: the tile manifest and the maths behind the
// home page's 3D views. No server needed: npm run test:unit

import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { PROJECTS } from "../lib/projects.js";

const manifest = () => JSON.parse(fs.readFileSync(new URL("../lib/corridor/manifest.json", import.meta.url), "utf8"));

test("manifest covers every project with 4 to 9 tiles", () => {
  const { tiles } = manifest();
  for (const p of PROJECTS) {
    const n = tiles.filter((t) => t.slug === p.slug).length;
    assert.ok(n >= 4 && n <= 9, `${p.slug} has ${n} tiles`);
  }
});

test("every tile UV rect is inside 0..1 and its atlas exists", () => {
  const { tiles, atlases } = manifest();
  for (const t of tiles) {
    assert.ok(t.u >= 0 && t.v >= 0 && t.u + t.uw <= 1 + 1e-9 && t.v + t.vh <= 1 + 1e-9, `bad rect for ${t.slug}#${t.n}`);
    const a = atlases[t.atlas];
    assert.ok(a, `no atlas ${t.atlas}`);
    for (const src of [a.src, a.srcMobile]) assert.ok(fs.existsSync(new URL(`../public${src}`, import.meta.url)), `missing ${src}`);
  }
});

// ---- layouts, scroll segments, view choice ----
import { buildInstances, tunnelLength } from "../lib/corridor/layout.js";
import { segmentAt } from "../lib/corridor/scroll.js";
import { chooseView } from "../lib/corridor/view.js";

const tiles = () => manifest().tiles;
const finite = (arr) => Array.from(arr).every(Number.isFinite);
const HALF = 1.6;
const DEPTH = 9;

test("the corridor's walls are tiled solid: every instance sits on a wall, inside its project's stretch", () => {
  const t = tiles();
  const inst = buildInstances(t, { half: HALF, depthPerProject: DEPTH });
  const { pos } = inst.tunnel;
  assert.ok(inst.count >= t.length * 4, `only ${inst.count} instances`);
  for (let i = 0; i < inst.count; i++) {
    const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    assert.ok(Math.abs(Math.abs(x) - HALF) < 1e-6 || Math.abs(Math.abs(y) - HALF) < 1e-6, `instance ${i} is off the walls`);
    const s = inst.seg[i];
    assert.ok(-z >= s * DEPTH - 1e-6 && -z <= (s + 1) * DEPTH + 1e-6, `instance ${i} is outside segment ${s}`);
    assert.equal(t[inst.tile[i]].slug, [...new Set(t.map((x) => x.slug))][s], `instance ${i} shows another project's frame`);
  }
  assert.equal(tunnelLength(15, DEPTH), 15 * DEPTH);
});

test("every frame of every project appears in the corridor", () => {
  const t = tiles();
  const inst = buildInstances(t, { half: HALF, depthPerProject: DEPTH });
  const shown = new Set(inst.tile);
  t.forEach((_, i) => assert.ok(shown.has(i), `tile ${i} (${t[i].slug}) never shown`));
});

test("all three layouts give finite poses for every instance", () => {
  const inst = buildInstances(tiles(), { half: HALF, depthPerProject: DEPTH });
  for (const view of ["tunnel", "sphere", "spiral"]) {
    const { pos, rot, scale } = inst[view];
    assert.equal(pos.length, inst.count * 3);
    assert.equal(rot.length, inst.count * 3);
    assert.equal(scale.length, inst.count);
    assert.ok(finite(pos) && finite(rot) && finite(scale), `${view} has a non-finite value`);
  }
});

test("segmentAt maps progress to a project and clamps the end", () => {
  assert.deepEqual(segmentAt(0, 15), { index: 0, local: 0 });
  assert.equal(segmentAt(1, 15).index, 14);
  assert.equal(segmentAt(1, 15).local, 1);
  assert.equal(segmentAt(1 / 15, 15).index, 1);
  assert.equal(segmentAt(0.999999, 15).index, 14);
  assert.equal(segmentAt(-0.2, 15).index, 0);
});

test("chooseView picks the safe view first, then the visitor's choice", () => {
  const base = { reduce: false, webgl: true, slowFps: false, query: null, stored: null };
  assert.equal(chooseView({ ...base, reduce: true, query: "sphere" }), "index");
  assert.equal(chooseView({ ...base, webgl: false }), "index");
  assert.equal(chooseView({ ...base, query: "tunnel", slowFps: true }), "tunnel");
  assert.equal(chooseView({ ...base, slowFps: true }), "index");
  assert.equal(chooseView({ ...base, slowFps: true, query: "tunnel" }), "tunnel");
  assert.equal(chooseView({ ...base, stored: "index" }), "index");
  assert.equal(chooseView({ ...base, query: "junk" }), "tunnel");
});

// ---- chrome ----
import { karachiTime } from "../lib/clock.js";

test("karachiTime shows Karachi's 24-hour time", () => {
  assert.equal(karachiTime(new Date("2026-12-01T16:40:00Z")), "21:40");
  assert.equal(karachiTime(new Date("2026-12-01T19:05:00Z")), "00:05");
});

test("every project says whether it is client, studio, own or concept work", () => {
  const want = {
    ifund: "client", krave: "client", "aa-communication": "client", "elysium-scent": "client",
    "elysium-3d-store": "client", "w-authority-group": "client",
    "lds-library": "studio", amariya: "studio", hrms: "studio", safalife: "studio", "flonk-office": "studio",
    crumble: "concept", stonebridge: "concept", "boost-drink": "concept", revocalize: "concept",
    island: "own", "rute-health": "client", "legit-design-studio": "studio",
  };
  for (const p of PROJECTS) assert.equal(p.origin, want[p.slug], `${p.slug} origin`);
});

// ---- case study showcases ----
import { PRESETS, PRESET_FOR, presetPose } from "../lib/corridor/presets.js";

test("every project has a showcase preset", () => {
  for (const p of PROJECTS) assert.ok(PRESETS.includes(PRESET_FOR[p.slug]), `${p.slug} has no preset`);
});

test("every preset gives finite poses and a camera, at any time", () => {
  for (const name of PRESETS) {
    for (const t of [0, 1.7, 20]) {
      const { pos, rot, scale, camera } = presetPose(name, 28, t);
      assert.equal(pos.length, 28 * 3, `${name} pos`);
      assert.equal(rot.length, 28 * 3, `${name} rot`);
      assert.equal(scale.length, 28, `${name} scale`);
      assert.ok(finite(pos) && finite(rot) && finite(scale), `${name} at ${t} is not finite`);
      assert.ok([...camera.pos, ...camera.look].every(Number.isFinite), `${name} camera`);
    }
  }
});

// ---- Amariya, the full product ----
import { AMARIYA_CHAPTERS } from "../lib/amariya.js";

test("Amariya has six chapters and every picture and clip they use exists", () => {
  assert.equal(AMARIYA_CHAPTERS.length, 6);
  for (const ch of AMARIYA_CHAPTERS) {
    for (const m of ch.media ?? []) {
      for (const src of [m.src, m.video, m.video?.replace(/\.mp4$/, ".webm")].filter(Boolean))
        assert.ok(fs.existsSync(new URL(`../public${src}`, import.meta.url)), `${ch.id}: missing ${src}`);
    }
  }
});

test("every project is tagged with what kind of work it is", () => {
  const KINDS = ["Web", "App", "Desktop", "3D", "Store", "AI", "Internal"];
  for (const p of PROJECTS) {
    assert.ok(Array.isArray(p.types) && p.types.length > 0, `${p.slug} has no types`);
    for (const t of p.types) assert.ok(KINDS.includes(t), `${p.slug}: unknown type ${t}`);
  }
});

test("presetPose can fill the same arrays every frame instead of allocating", () => {
  const first = presetPose("orbit", 12, 0);
  const again = presetPose("orbit", 12, 3.2, first);
  assert.equal(again.pos, first.pos, "positions reused");
  assert.equal(again.rot, first.rot, "rotations reused");
  assert.ok(finite(again.pos) && finite(again.rot));
});

test("every project has a small trail thumbnail", async () => {
  const { thumbOf } = await import("../lib/projects.js");
  for (const p of PROJECTS) {
    const src = thumbOf(p);
    const file = new URL(`../public${src}`, import.meta.url);
    assert.ok(fs.existsSync(file), `${p.slug}: ${src} missing`);
    const kb = fs.statSync(file).size / 1024;
    assert.ok(kb < 30, `${p.slug}: thumbnail is ${kb.toFixed(1)} KB`);
  }
});

// Runs the inline pre-paint script against a fake page
const runEarly = async ({ search = "", stored = null, reduce = false, blocked = false }) => {
  const { EARLY_VIEW_SCRIPT } = await import("../lib/corridor/view.js");
  const main = { dataset: { view: "tunnel" } };
  const doc = { querySelector: (s) => (s === "main[data-corridor]" ? main : null) };
  const win = {
    location: { search },
    matchMedia: () => ({ matches: reduce }),
    get sessionStorage() {
      if (blocked) throw new Error("blocked");
      return { getItem: () => stored };
    },
  };
  new Function("window", "document", EARLY_VIEW_SCRIPT)(win, doc);
  return main.dataset.view;
};

test("pre-paint script applies the remembered view before the page shows", async () => {
  assert.equal(await runEarly({ stored: "index" }), "index");
  assert.equal(await runEarly({ search: "?view=tunnel", stored: "index" }), "tunnel");
  assert.equal(await runEarly({ reduce: true, stored: "sphere" }), "index");
  assert.equal(await runEarly({ stored: "bogus" }), "tunnel");
  assert.equal(await runEarly({ blocked: true }), "tunnel");
});

test("every process step has a motion graphic made from media that exists", async () => {
  const { STEPS, GRAPHICS } = await import("../lib/process.js");
  assert.equal(STEPS.length, 6);
  for (const s of STEPS) {
    assert.ok(GRAPHICS.includes(s.graphic), `${s.title}: unknown graphic ${s.graphic}`);
    assert.ok(s.media.length > 0, `${s.title}: no media`);
    for (const m of s.media) assert.ok(fs.existsSync(new URL(`../public${m}`, import.meta.url)), `${s.title}: ${m} missing`);
    for (const [, slug] of s.examples) if (slug) assert.ok(PROJECTS.some((p) => p.slug === slug), `${s.title}: ${slug}`);
  }
});

test("every service names what it covers and links to shipped proof where there is some", async () => {
  const { SERVICES } = await import("../lib/services.js");
  assert.ok(SERVICES.length >= 8, `${SERVICES.length} services`);
  for (const s of SERVICES) {
    assert.ok(s.id && s.title && s.line && s.covers.length >= 3, `${s.title}: incomplete`);
    for (const slug of s.proof) assert.ok(PROJECTS.some((p) => p.slug === slug), `${s.title}: unknown project ${slug}`);
  }
});

test("the portfolio's stated project count matches the projects", async () => {
  const { ABOUT } = await import("../lib/profile.js");
  const fact = ABOUT.facts.find((f) => /projects in this portfolio/.test(f.label));
  assert.equal(Number(fact.value), PROJECTS.length);
});

test("the corridor's tiles are exactly the visible projects (hidden ones leave no frames)", () => {
  const slugs = new Set(manifest().tiles.map((t) => t.slug));
  assert.deepEqual([...slugs].sort(), PROJECTS.map((p) => p.slug).sort());
});

test("the contact terminal answers its commands and never throws on odd input", async () => {
  const { run, HELP } = await import("../lib/terminal.js");
  const data = { projects: PROJECTS, services: ["Design"], skills: ["Web: React"], email: "a@b.c" };
  assert.equal(run("help", data).lines.length, HELP.length);
  assert.equal(run("  OPEN krave ", data).href, "/work/krave");
  assert.equal(run("open", data).href, undefined);
  assert.equal(run("open ifund", data).href, undefined);
  assert.equal(run("email", data).href, "mailto:a@b.c");
  assert.equal(run("clear", data).clear, true);
  assert.deepEqual(run("   ", data).lines, []);
  assert.match(run("<script>", data).lines[0], /not a command/);
});

test("every visible project has its motion teaser, and none is heavy", async () => {
  const { teaserOf } = await import("../lib/projects.js");
  for (const p of PROJECTS) {
    const { src, poster } = teaserOf(p);
    for (const [f, max] of [[src, 1600], [src.replace(".mp4", ".webm"), 1000], [poster, 120]]) {
      const file = new URL(`../public${f}`, import.meta.url);
      assert.ok(fs.existsSync(file), `${f} missing`);
      assert.ok(fs.statSync(file).size / 1024 < max, `${f} is ${Math.round(fs.statSync(file).size / 1024)} KB`);
    }
  }
});

test("every project's colour can be read as text on both themes' pages", async () => {
  const { accentVars, contrast, PAPER, PINE } = await import("../lib/field.js");
  for (const p of PROJECTS) {
    const v = accentVars(p.accent);
    for (const [key, page] of [["--a", PINE], ["--a-light", PAPER]]) {
      const ratio = contrast(v[key].split(" ").map(Number), page);
      assert.ok(ratio >= 4.5, `${p.slug} ${key} is ${ratio.toFixed(2)}:1`);
    }
  }
});

test("the showreel stops once at every visible project", async () => {
  const { PROJECTS } = await import("../lib/projects.js");
  const reel = JSON.parse(fs.readFileSync("lib/theatre/reel.json", "utf8"));
  const wheel = reel.sheetsById.Reel.sequence.tracksByObject.Wheel;
  const keys = wheel.trackData[wheel.trackIdByPropPath['["turn"]']].keyframes;
  assert.equal(keys.length, PROJECTS.length * 2 + 2, "a project was added or hidden: run scripts/teaser/reel.mjs --plan");
});
