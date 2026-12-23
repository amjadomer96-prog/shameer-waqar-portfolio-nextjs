// Cuts the opening of every project's teaser into one showreel:
// public/reel.webm, reel.mp4 and reel.webp. Run after render.mjs.
import { execFileSync } from "node:child_process";
import { PROJECTS } from "../../lib/projects.js";

const FF = process.env.FFMPEG ?? "ffmpeg";
const run = (a) => execFileSync(FF, ["-hide_banner", "-loglevel", "error", "-y", ...a], { stdio: "inherit" });
const n = PROJECTS.length;
const cuts = PROJECTS.map((_, i) => `[${i}:v]trim=0.25:2.15,setpts=PTS-STARTPTS[v${i}]`).join(";");
const graph = `${cuts};${PROJECTS.map((_, i) => `[v${i}]`).join("")}concat=n=${n}:v=1:a=0[v]`;
const input = PROJECTS.flatMap((p) => ["-i", `public/work/${p.slug}/teaser.mp4`]);
run([...input, "-filter_complex", graph, "-map", "[v]", "-c:v", "libx264", "-preset", "slow", "-crf", "28", "-pix_fmt", "yuv420p", "-movflags", "+faststart", "public/reel.mp4"]);
run(["-i", "public/reel.mp4", "-c:v", "libaom-av1", "-crf", "46", "-b:v", "0", "-cpu-used", "6", "-row-mt", "1", "-threads", "4", "public/reel.webm"]);
run(["-ss", "0.7", "-i", "public/reel.mp4", "-frames:v", "1", "-c:v", "libwebp", "-quality", "78", "public/reel.webp"]);
