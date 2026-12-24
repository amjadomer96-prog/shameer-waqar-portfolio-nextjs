// Renders public/work/<slug>/teaser.webm, .mp4 and teaser.webp for every
// visible project (or the slugs given): an eight second product film (film.js)
// made from its own recording and screens.
//   node scripts/teaser/render.mjs [slug ...] [--still 0.8,2.6]
// Needs ffmpeg (FFMPEG=path), playwright-core (PLAYWRIGHT=path to it) and Chrome
// with a real graphics card.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn } from "node:child_process";
import { createRequire } from "node:module";
import { PROJECTS } from "../../lib/projects.js";

const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT);
const FF = process.env.FFMPEG ?? "ffmpeg";
const FPS = 24;
const SECONDS = 8;
// what each project is shown on; a laptop unless it says otherwise
const MACHINE = { safalife: "phone", hrms: "monitor", island: "monitor" };
// Amariya's own site is mostly night sky: show the hotel demo and dashboard too
const PLAYS = { amariya: "/work/amariya/ch-demo/walkthrough.mp4" };
const BOARDS = { amariya: ["demo-hotel-2", "dash-hotel-rates", "demo-clinic", "demo-dental", "widget", "dash-hotel-bookings"].map((f) => `/work/amariya/ch/${f}.webp`) };
const FACE = { safalife: "/images/desk/app.webp" };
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

// The page needs modules, public/ and the extracted frames. They are handed to
// it in-process (no server, no open port), and only from these folders.
const ROOT = process.cwd();
const TMP = path.join(os.tmpdir(), `films-${process.pid}`);
const HOST = "http://films.test";
const OPEN = ["scripts/teaser", "components/gl", "lib", "node_modules/three", "public"].map((d) => path.join(ROOT, d) + path.sep).concat(TMP + path.sep);
const TYPES = { ".js": "text/javascript", ".html": "text/html", ".json": "application/json", ".jpg": "image/jpeg", ".webp": "image/webp" };
const serve = (route) => {
  const p = decodeURIComponent(new URL(route.request().url()).pathname);
  const tries = p.startsWith("/tmp/") ? [path.join(TMP, p.slice(5))] : [path.join(ROOT, p), path.join(ROOT, `${p}.js`), pub(p)];
  const f = tries.find((x) => OPEN.some((d) => x.startsWith(d)) && fs.existsSync(x) && fs.statSync(x).isFile());
  return f ? route.fulfill({ body: fs.readFileSync(f), contentType: TYPES[path.extname(f)] ?? "application/octet-stream" }) : route.fulfill({ status: 404 });
};

async function make(browser, p) {
  const tmp = path.join(TMP, p.slug);
  fs.mkdirSync(tmp, { recursive: true });
  const mine = (f) => `/tmp/${p.slug}/${f}`;
  let rec = [];
  let stills;
  if (p.video) {
    const v = pub(PLAYS[p.slug] ?? p.video);
    await run(["-ss", "0.6", "-i", v, "-vf", "setpts=PTS/1.8,fps=24", "-frames:v", "168", "-q:v", "3", path.join(tmp, "r%03d.jpg")]);
    await run(["-ss", "2.5", "-i", v, "-vf", "fps=1", "-frames:v", "20", "-q:v", "3", path.join(tmp, "s%02d.jpg")]);
    const ls = fs.readdirSync(tmp).sort();
    rec = ls.filter((f) => /r\d+\.jpg$/.test(f)).map(mine);
    // six moments across the whole recording: from each sixth of it, the
    // second with the most to see (the biggest picture)
    const size = (f) => fs.statSync(path.join(tmp, f)).size;
    const all = ls.filter((x) => /s\d+\.jpg$/.test(x));
    const pick = Array.from({ length: 6 }, (_, i) => all.slice(Math.floor((i * all.length) / 6), Math.floor(((i + 1) * all.length) / 6)).sort((x, y) => size(y) - size(x))[0]);
    stills = [p.poster, ...(BOARDS[p.slug] ?? pick.map(mine))];
  } else {
    stills = (p.screens ?? p.deck).map((s) => s.src);
  }
  const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1.5, colorScheme: "dark" });
  page.on("pageerror", (e) => console.error(p.slug, e.message));
  page.on("console", (m) => m.type() === "error" && console.error(p.slug, m.text()));
  await page.route(`${HOST}/**`, serve);
  await page.goto(`${HOST}/scripts/teaser/index.html`);
  await page.waitForFunction(() => window.ready);
  await page.evaluate((d) => window.setup(d), { name: p.name, accent: p.accent, variant: PROJECTS.indexOf(p) % 3, machine: MACHINE[p.slug] ?? "laptop", face: FACE[p.slug], stills, rec });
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
    await run(["-i", master, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "30", "-pix_fmt", "yuv420p", "-movflags", "+faststart", path.join(dir, "teaser.mp4")]);
    await run(["-i", master, "-an", "-c:v", "libaom-av1", "-crf", "44", "-b:v", "0", "-cpu-used", "6", "-row-mt", "1", "-threads", "4", "-pix_fmt", "yuv420p", path.join(dir, "teaser.webm")]);
    await run(["-ss", "3.3", "-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", path.join(dir, "teaser.webp")]);
    console.log(p.slug, ["mp4", "webm", "webp"].map((x) => `${x} ${Math.round(fs.statSync(path.join(dir, `teaser.${x}`)).size / 1024)}KB`).join("  "));
  }
  await page.close();
  fs.rmSync(tmp, { recursive: true, force: true });
}

const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const todo = PROJECTS.filter((p) => !only.length || only.includes(p.slug));
// two at a time: enough to keep the encoder busy without swamping the machine
await Promise.all([0, 1].map(async () => { while (todo.length) await make(browser, todo.shift()); }));
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
