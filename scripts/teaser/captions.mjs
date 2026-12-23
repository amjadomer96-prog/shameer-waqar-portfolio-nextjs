// Writes teaser.vtt for every visible project, and reel.vtt: what is on screen,
// since the films have no sound.
import fs from "node:fs";
import { PROJECTS } from "../../lib/projects.js";

const stamp = (s) => `00:${s.toFixed(3).padStart(6, "0")}`;
const vtt = (cues) => `WEBVTT\n\n${cues.map(([a, b, t]) => `${stamp(a)} --> ${stamp(b)}\n${t}\n`).join("\n")}`;
for (const p of PROJECTS) {
  fs.writeFileSync(
    `public/work/${p.slug}/teaser.vtt`,
    vtt([[0, 1.2, `[No sound] The name ${p.name} in large type.`], [1.2, 4.2, `Screens of ${p.name} move past in 3D: ${p.kind}.`], [4.2, 6, "A tilted wall of its screens."]])
  );
}
fs.writeFileSync("public/reel.vtt", vtt(PROJECTS.map((p, i) => [i * 1.9, (i + 1) * 1.9, `${i ? "" : "[No sound] "}${p.name}: ${p.kind}.`])));
