// Renders public/work/<slug>/teaser.webm, .mp4 and teaser.webp for every
// visible project (or the slugs given): a six second motion piece made from its
// own recording and screens.
//   node scripts/teaser/render.mjs [slug ...] [--still 0.8,2.6]
// Needs ffmpeg (FFMPEG=path) and playwright-core (PLAYWRIGHT=path to it).
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { pathToFileURL } from "node:url";
import { PROJECTS } from "../../lib/projects.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const FF = process.env.FFMPEG ?? "ffmpeg";
const FPS = 24;
const SECONDS = 6;
const args = process.argv.slice(2);
const at = args.indexOf("--still");
const stillsAt = at < 0 ? null : args[at + 1].split(",").map(Number);
const only = (at < 0 ? args : args.slice(0, at)).filter(Boolean);
const pub = (p) => path.join(process.cwd(), "public", p);
const run = (a, stdin) =>
  new Promise((ok, no) => {
    const p = spawn(FF, ["-hide_banner", "-loglevel", "error", "-y", ...a], { stdio: [stdin ? "pipe" : "ignore", "inherit", "inherit"] });
    if (stdin) stdin(p.stdin);
    p.on("close", (c) => (c ? no(new Error(`ffmpeg ${c}`)) : ok()));
  });
const url = (f) => pathToFileURL(f).href;

async function make(browser, p) {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "teaser-"));
  let rec = [];
  let stills;
  if (p.video) {
    const v = pub(p.video);
    await run(["-ss", "0.6", "-i", v, "-vf", "setpts=PTS/1.6,fps=24,scale=960:-2", "-frames:v", "84", "-q:v", "3", path.join(tmp, "r%03d.jpg")]);
    await run(["-ss", "1", "-i", v, "-vf", "fps=1/2,scale=960:-2", "-frames:v", "10", "-q:v", "3", path.join(tmp, "s%02d.jpg")]);
    const ls = fs.readdirSync(tmp).sort().map((f) => path.join(tmp, f));
    rec = ls.filter((f) => /r\d+\.jpg$/.test(f)).map(url);
    stills = [url(pub(p.poster)), ...ls.filter((f) => /s\d+\.jpg$/.test(f)).map(url)];
  } else {
    stills = (p.screens ?? p.deck).map((s) => url(pub(s.src)));
  }
  const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1.5 });
  page.on("pageerror", (e) => console.error(p.slug, e.message));
  await page.goto(url(path.resolve("scripts/teaser/index.html")));
  await page.evaluate((d) => window.setup(d), { name: p.name, kind: p.kind, accent: p.accent, variant: PROJECTS.indexOf(p) % 3, stills, rec });
  const shot = async (t) => {
    await page.evaluate((x) => window.seek(x), t);
    return page.screenshot({ type: "jpeg", quality: 93 });
  };
  if (stillsAt) {
    for (const t of stillsAt) fs.writeFileSync(path.join(os.tmpdir(), `teaser-${p.slug}-${t}.jpg`), await shot(t));
  } else {
    const master = path.join(tmp, "master.mp4");
    await run(["-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p", master], async (pipe) => {
      for (let f = 0; f < FPS * SECONDS; f++) if (!pipe.write(await shot(f / FPS))) await new Promise((r) => pipe.once("drain", r));
      pipe.end();
    });
    const dir = pub(`work/${p.slug}`);
    await run(["-i", master, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(dir, "teaser.mp4")]);
    await run(["-i", master, "-an", "-c:v", "libaom-av1", "-crf", "44", "-b:v", "0", "-cpu-used", "6", "-row-mt", "1", "-threads", "4", "-pix_fmt", "yuv420p", path.join(dir, "teaser.webm")]);
    await run(["-ss", "2.9", "-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", path.join(dir, "teaser.webp")]);
    console.log(p.slug, ["mp4", "webm", "webp"].map((x) => `${x} ${Math.round(fs.statSync(path.join(dir, `teaser.${x}`)).size / 1024)}KB`).join("  "));
  }
  await page.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || undefined });
const todo = PROJECTS.filter((p) => !only.length || only.includes(p.slug));
// two at a time: enough to keep the encoder busy without swamping the machine
await Promise.all([0, 1].map(async () => { while (todo.length) await make(browser, todo.shift()); }));
await browser.close();
