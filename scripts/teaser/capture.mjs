// Films each live site at 1920x1200 for the product films: 168 pictures of one
// slow scroll with four rests, kept in node_modules/.cache/films/<slug>.
// render.mjs prefers these to the small web recordings.
//   PLAYWRIGHT=... node scripts/teaser/capture.mjs [slug ...]
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";
import { PROJECTS } from "../../lib/projects.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const CACHE = path.join(process.cwd(), "node_modules", ".cache", "films");
const FRAMES = 168;
const only = process.argv.slice(2);
// not sites, or shown better by what was recorded
const SKIP = ["island", "hrms", "safalife", "amariya", "elysium-3d-store"];
const todo = PROJECTS.filter((p) => p.live && !SKIP.includes(p.slug) && (!only.length || only.includes(p.slug)));

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist", "--hide-scrollbars"] });
async function film(p) {
  const dir = path.join(CACHE, p.slug);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 }, deviceScaleFactor: 4 / 3, colorScheme: p.slug === "lds-library" ? "dark" : "light" });
  try {
    await page.goto(p.live, { waitUntil: "load", timeout: 45000 });
    await page.waitForTimeout(5000);
    for (const name of [/^accept/i, /^(got it|close|no thanks|dismiss)$/i]) await page.getByRole("button", { name }).first().click({ timeout: 700 }).catch(() => {});
    // a passing promotion does not belong in a lasting film
    await page.evaluate(() => {
      for (const el of document.querySelectorAll("body *")) {
        const r = el.getBoundingClientRect();
        if (r.top <= 4 && r.height > 12 && r.height < 70 && r.width > innerWidth * 0.7 && /play the|giveaway|contest/i.test(el.textContent)) el.style.setProperty("display", "none", "important");
      }
    });
    await page.mouse.move(1435, 450);
    const tall = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
    const total = Math.min(tall, 900 * 5);
    const ease = (x) => x * x * (3 - 2 * x);
    const at = (f) => { const x = Math.min(0.9999, Math.max(0, (f - 14) / (FRAMES - 20))) * 5; return ((Math.floor(x) + ease(Math.min(1, (x % 1) / 0.62))) / 5) * total; };
    let y = 0;
    for (let f = 0; f < FRAMES; f++) {
      const to = at(f);
      if (to - y >= 1) (await page.mouse.wheel(0, to - y), (y = to));
      await page.screenshot({ path: path.join(dir, `r${String(f).padStart(3, "0")}.jpg`), type: "jpeg", quality: 90 });
    }
    console.log(p.slug, "ok", tall);
  } catch (e) {
    fs.rmSync(dir, { recursive: true, force: true });
    console.log(p.slug, "failed:", e.message.split("\n")[0]);
  }
  await page.close();
}
await Promise.all([0, 1, 2].map(async () => { while (todo.length) await film(todo.shift()); }));
await browser.close();
