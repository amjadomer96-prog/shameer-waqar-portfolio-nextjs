// Writes teaser.vtt for every visible project: what is on screen, since the
// films have no sound. (reel.mjs writes the showreel's own.)
import fs from "node:fs";
import { PROJECTS } from "../../lib/projects.js";

const stamp = (s) => `00:${s.toFixed(3).padStart(6, "0")}`;
const vtt = (cues) => `WEBVTT\n\n${cues.map(([a, b, t]) => `${stamp(a)} --> ${stamp(b)}\n${t}\n`).join("\n")}`;
for (const p of PROJECTS) {
  fs.writeFileSync(
    `public/work/${p.slug}/teaser.vtt`,
    vtt([[0, 2.1, `[No sound] Close on ${p.name} on a screen: ${p.kind}.`], [2.1, 6.1, "The camera moves round the machine while the pages scroll by."], [6.1, 8, "It comes back in to the screen."]])
  );
}
