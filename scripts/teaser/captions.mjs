// Writes teaser.vtt for every visible project, and reel.vtt: what is on screen,
// since the films have no sound.
import fs from "node:fs";
import { PROJECTS } from "../../lib/projects.js";

const stamp = (s) => `00:${s.toFixed(3).padStart(6, "0")}`;
const vtt = (cues) => `WEBVTT\n\n${cues.map(([a, b, t]) => `${stamp(a)} --> ${stamp(b)}\n${t}\n`).join("\n")}`;
for (const p of PROJECTS) {
  fs.writeFileSync(
    `public/work/${p.slug}/teaser.vtt`,
    vtt([[0, 1.5, `[No sound] Close on a screen showing ${p.name}.`], [1.5, 4.1, `The view pulls back to the whole device, with the name ${p.name} in solid letters: ${p.kind}.`], [4.1, 6.8, "More of its screens fly out of the display and hang around it."], [6.8, 8, "They fold back in, and the view returns to the screen."]])
  );
}
fs.writeFileSync("public/reel.vtt", vtt(PROJECTS.map((p, i) => [i * 1.9, (i + 1) * 1.9, `${i ? "" : "[No sound] "}${p.name}: ${p.kind}.`])));
