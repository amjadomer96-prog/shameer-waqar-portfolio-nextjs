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
import { tunnelLayout, sphereLayout, spiralLayout, tunnelLength } from "../lib/corridor/layout.js";
import { segmentAt } from "../lib/corridor/scroll.js";
import { chooseView } from "../lib/corridor/view.js";

const tiles = () => manifest().tiles;
const finite = (arr) => Array.from(arr).every(Number.isFinite);

test("tunnel tiles sit on a wall and inside their project's segment", () => {
  const t = tiles();
  const half = 1.6;
  const depth = 9;
  const { pos, seg } = tunnelLayout(t, { half, depthPerProject: depth });
  for (let i = 0; i < t.length; i++) {
    const [x, y, z] = [pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]];
    assert.ok(Math.abs(Math.abs(x) - half) < 1e-6 || Math.abs(Math.abs(y) - half) < 1e-6, `tile ${i} is off the walls`);
    assert.ok(-z >= seg[i] * depth - 1e-6 && -z <= (seg[i] + 1) * depth + 1e-6, `tile ${i} is outside segment ${seg[i]}`);
  }
  // segments follow the project order
  const order = [...new Set(t.map((x) => x.slug))];
  t.forEach((x, i) => assert.equal(seg[i], order.indexOf(x.slug)));
  assert.equal(tunnelLength(order.length, depth), order.length * depth);
});

test("layouts return finite numbers for every tile", () => {
  const t = tiles();
  for (const f of [tunnelLayout, sphereLayout, spiralLayout]) {
    const { pos, rot } = f(t, {});
    assert.equal(pos.length, t.length * 3);
    assert.equal(rot.length, t.length * 3);
    assert.ok(finite(pos) && finite(rot), `${f.name} has a non-finite value`);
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
  assert.equal(chooseView({ ...base, query: "sphere" }), "sphere");
  assert.equal(chooseView({ ...base, slowFps: true }), "index");
  assert.equal(chooseView({ ...base, slowFps: true, query: "tunnel" }), "tunnel");
  assert.equal(chooseView({ ...base, stored: "spiral" }), "spiral");
  assert.equal(chooseView({ ...base, query: "junk" }), "tunnel");
});

// ---- chrome ----
import { karachiTime } from "../lib/clock.js";

test("karachiTime shows Karachi's 24-hour time", () => {
  assert.equal(karachiTime(new Date("2026-12-01T16:40:00Z")), "21:40");
  assert.equal(karachiTime(new Date("2026-12-01T19:05:00Z")), "00:05");
});

test("every project says whether it is client, studio or concept work", () => {
  const want = {
    ifund: "client", krave: "client", "aa-communication": "client", "elysium-scent": "client",
    "elysium-3d-store": "client", "w-authority-group": "client",
    "lds-library": "studio", amariya: "studio", hrms: "studio", safalife: "studio", "flonk-office": "studio",
    crumble: "concept", stonebridge: "concept", "boost-drink": "concept", revocalize: "concept",
  };
  for (const p of PROJECTS) assert.equal(p.origin, want[p.slug], `${p.slug} origin`);
});
