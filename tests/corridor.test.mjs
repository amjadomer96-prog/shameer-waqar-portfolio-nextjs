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
