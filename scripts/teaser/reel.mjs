// The showreel: public/reel.webm, reel.mp4, reel.webp and reel.vtt, drawn by
// reel.js from every project's film. Run after render.mjs (it reads the masters
// that leaves in node_modules/.cache/films).
//   node scripts/teaser/reel.mjs [--still 0,3.2] [--plan]
// The camera is a Theatre.js sheet, lib/theatre/reel.json. --plan writes it
// again from the timings below (needed when a project is added); otherwise the
// file is used as it is, so an edit made in Theatre Studio is kept.
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawn, spawnSync } from "node:child_process";
import { createRequire } from "node:module";
import { PROJECTS } from "../../lib/projects.js";
import { theatreState } from "./theatre.mjs";

const require = createRequire(import.meta.url);
const { getProject } = require("@theatre/core");
const { chromium } = require(process.env.PLAYWRIGHT);
const FF = process.env.FFMPEG ?? "ffmpeg";
const ROOT = process.cwd();
const CACHE = path.join(ROOT, "node_modules/.cache/films");
const PLAN = "lib/theatre/reel.json";
const FPS = 24;
const N = PROJECTS.length;
// seconds: the rings, then so long on each project, then so long back out
const [OPEN, EACH, MOVE, CLOSE] = [2.8, 1.45, 0.5, 2.4];
export const LENGTH = OPEN + N * EACH + CLOSE;
const FROM = 2.6; // where in its film a project's clip starts

if (process.argv.includes("--plan") || !fs.existsSync(PLAN)) {
  const turn = [[0, -1.6, 0.35]];
  for (let i = 0; i < N; i++) {
    turn.push([OPEN + i * EACH, i - 0.02, 0.03], [OPEN + (i + 1) * EACH - MOVE, i + 0.02, 0.03]);
  }
  turn.push([LENGTH, N - 1.6, 0.35]);
  const roll = [[0, 0.1], [OPEN, 0], [OPEN + N * EACH - MOVE, 0], [LENGTH, 0.1]];
  const out = [[0, 1], [0.7, 0.97, -0.12], [OPEN - 0.1, 0], [OPEN + N * EACH - MOVE + 0.1, 0], [LENGTH, 1]];
  fs.mkdirSync("lib/theatre", { recursive: true });
  fs.writeFileSync(PLAN, JSON.stringify(theatreState("Reel", LENGTH, { Wheel: { turn, out, roll } }), null, 1) + "\n");
}
const sheet = getProject("Reel", { state: JSON.parse(fs.readFileSync(PLAN)) }).sheet("Reel");
const wheel = sheet.object("Wheel", { turn: 0, out: 0, roll: 0 });
const read = (t) => {
  sheet.sequence.position = ((t % LENGTH) + LENGTH) % LENGTH;
  return { ...wheel.value };
};

const ff = (a) => {
  const r = spawnSync(FF, ["-hide_banner", "-loglevel", "error", "-y", ...a], { stdio: "inherit" });
  if (r.status) throw new Error(`ffmpeg ${r.status}`);
};
const TMP = path.join(os.tmpdir(), `reel-${process.pid}`);
fs.mkdirSync(TMP, { recursive: true });
const CLIP = Math.ceil((EACH + MOVE) * FPS) + 4;
for (const p of PROJECTS) ff(["-ss", String(FROM), "-i", path.join(CACHE, `${p.slug}.mp4`), "-frames:v", String(CLIP), "-vf", "scale=1296:-1:flags=lanczos", "-q:v", "2", path.join(TMP, `${p.slug}-%03d.jpg`)]);

const SHUTTER = 30; // frames blended into each one: fewer show as steps in the swings
const HOST = "http://films.test";
const OPENED = ["scripts/teaser", "node_modules/three"].map((d) => path.join(ROOT, d) + path.sep).concat(TMP + path.sep);
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: 960, height: 600 }, deviceScaleFactor: 1.5 });
page.on("pageerror", (e) => console.error(e.message));
page.on("console", (m) => m.type() === "error" && console.error(m.text()));
await page.route(`${HOST}/**`, (route) => {
  const p = decodeURIComponent(new URL(route.request().url()).pathname);
  const f = p.startsWith("/tmp/") ? path.join(TMP, p.slice(5)) : path.join(ROOT, p);
  if (!OPENED.some((d) => f.startsWith(d)) || !fs.existsSync(f)) return route.fulfill({ status: 404 });
  const type = { ".js": "text/javascript", ".html": "text/html", ".jpg": "image/jpeg" }[path.extname(f)];
  return route.fulfill({ body: fs.readFileSync(f), contentType: type });
});
await page.goto(`${HOST}/scripts/teaser/index.html?reel`);
await page.waitForFunction(() => window.ready);
const pics = (p) => Array.from({ length: CLIP }, (_, i) => `/tmp/${p.slug}-${String(i + 1).padStart(3, "0")}.jpg`);
await page.evaluate((d) => window.setup(d), { stills: PROJECTS.map((p) => pics(p)[0]), films: PROJECTS.map(pics), back: "#0c110f", samples: SHUTTER });
const shot = async (t) => {
  const values = Array.from({ length: SHUTTER }, (_, i) => read(t + ((i + 0.5) / SHUTTER - 0.5) * (0.5 / FPS)));
  // the films either side start before they arrive and finish after they leave
  const clip = [];
  for (let i = 0; i < N; i++) {
    const f = Math.floor((t - (OPEN + i * EACH - MOVE)) * FPS);
    if (f > 0 && f < CLIP + 14) clip.push([i, Math.min(CLIP - 1, f)]);
  }
  await page.evaluate(([v, c]) => window.seek(v, c), [values, clip]);
  return page.screenshot({ type: "jpeg", quality: 94 });
};
const at = process.argv.indexOf("--still");
if (at > 0) {
  for (const t of process.argv[at + 1].split(",").map(Number)) fs.writeFileSync(path.join(os.tmpdir(), `reel-${t}.jpg`), await shot(t));
} else {
  const master = path.join(CACHE, "reel.mp4");
  const p = spawn(FF, ["-hide_banner", "-loglevel", "error", "-y", "-f", "image2pipe", "-framerate", String(FPS), "-c:v", "mjpeg", "-i", "-", "-c:v", "libx264", "-preset", "veryfast", "-crf", "12", "-pix_fmt", "yuv420p", master], { stdio: ["pipe", "inherit", "inherit"] });
  const done = new Promise((r) => p.on("close", r));
  for (let f = 0; f < Math.round(LENGTH * FPS); f++) if (!p.stdin.write(await shot(f / FPS))) await new Promise((r) => p.stdin.once("drain", r));
  p.stdin.end();
  await done;
  ff(["-i", master, "-an", "-c:v", "libx264", "-preset", "slow", "-crf", "27", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "public/reel.mp4"]);
  ff(["-i", master, "-an", "-c:v", "libaom-av1", "-crf", "40", "-b:v", "0", "-cpu-used", "6", "-row-mt", "1", "-threads", "6", "-pix_fmt", "yuv420p", "public/reel.webm"]);
  ff(["-i", master, "-frames:v", "1", "-c:v", "libwebp", "-quality", "80", "public/reel.webp"]);
  const stamp = (s) => `00:${s.toFixed(3).padStart(6, "0")}`;
  const cues = PROJECTS.map((x, i) => [OPEN + i * EACH, OPEN + (i + 1) * EACH, `${x.name}: ${x.kind}.`]);
  fs.writeFileSync("public/reel.vtt", `WEBVTT\n\n${[[0, OPEN, `[No sound] Rings of screens from ${N} projects turn, and the view drops to the rim.`], ...cues, [OPEN + N * EACH, LENGTH, "The view climbs back out to all of them."]].map(([a, b, t]) => `${stamp(a)} --> ${stamp(b)}\n${t}\n`).join("\n")}`);
  console.log(["mp4", "webm", "webp"].map((x) => `${x} ${Math.round(fs.statSync(`public/reel.${x}`).size / 1024)}KB`).join("  "));
}
await browser.close();
fs.rmSync(TMP, { recursive: true, force: true });
