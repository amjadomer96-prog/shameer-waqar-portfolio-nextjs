import * as THREE from "three";

export const GLYPHS = [" ", ".", ":", "-", ";", "=", "+", "<", "/", "{", "(", "*", "%", "#", "&", "@"]; // light to dense

// The characters above as one white-on-clear strip.
export function glyphAtlas() {
  const s = 64;
  const c = document.createElement("canvas");
  c.width = s * GLYPHS.length;
  c.height = s;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.font = `700 ${s * 0.92}px ui-monospace, Menlo, Consolas, monospace`;
  GLYPHS.forEach((ch, i) => g.fillText(ch, (i + 0.5) * s, s * 0.53));
  const t = new THREE.CanvasTexture(c);
  t.minFilter = THREE.LinearFilter;
  t.generateMipmaps = false;
  return t;
}
