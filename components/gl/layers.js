import * as THREE from "three";
import { startStage } from "./stage";
import { isLight } from "@/lib/scheme";

// What a product is made of, top to bottom, each with a line of its code.
const LAYERS = [
  ["interface.jsx", [["k", "export default "], ["f", "function "], ["t", "Store() {"]], [["k", "  return "], ["f", "<Checkout "], ["s", "total={cart.total}"], ["f", " />"]]],
  ["logic.ts", [["k", "const "], ["t", "price = "], ["f", "applySale"], ["t", "(cart)"]], [["k", "if "], ["t", "(!stock) "], ["f", "notify"], ["t", "(owner)"]]],
  ["api/orders.ts", [["k", "export async "], ["f", "function POST"], ["t", "(req) {"]], [["k", "  await "], ["f", "save"], ["t", "(order)"]]],
  ["schema.sql", [["k", "create table "], ["t", "bookings ("]], [["t", "  night "], ["s", "date"], ["t", ", room "], ["s", "int"], ["k", " unique"]]],
  ["agent.ts", [["f", "agent"], ["t", ".tools = ["]], [["s", "  \"availability\""], ["t", ", "], ["s", "\"book\""], ["t", " ]"]]],
];
const DARK = { k: "#ff8a4c", f: "#7fe0b0", s: "#f3c98b", t: "#f1eee4", d: "#98a39b", top: "rgba(27,36,32,0.96)", under: "rgba(19,26,23,0.92)", line: "rgba(241,238,228,0.28)" };
const LIGHT = { k: "#b8420e", f: "#0c6842", s: "#8a5208", t: "#0f1814", d: "#525e57", top: "rgba(255,255,255,0.97)", under: "rgba(238,242,236,0.94)", line: "rgba(15,24,20,0.24)" };

function sheet([file, ...lines], i) {
  const INK = isLight() ? LIGHT : DARK;
  const c = document.createElement("canvas");
  c.width = 1024;
  c.height = 640;
  const g = c.getContext("2d");
  g.fillStyle = i === 0 ? INK.top : INK.under;
  g.beginPath();
  g.roundRect(4, 4, 1016, 632, 36);
  g.fill();
  g.lineWidth = 4;
  g.strokeStyle = i === 0 ? INK.k : INK.line;
  g.stroke();
  const mono = getComputedStyle(document.documentElement).getPropertyValue("--font-geist-mono") || "monospace";
  g.font = `500 34px ${mono}, monospace`;
  g.fillStyle = INK.d;
  g.fillText(file, 56, 84);
  g.font = `500 42px ${mono}, monospace`;
  lines.forEach((line, n) => {
    let x = 56;
    for (const [kind, text] of line) {
      g.fillStyle = INK[kind];
      g.fillText(text, x, 470 + n * 72);
      x += g.measureText(text).width;
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// The layers of a product as sheets of glass, pulling apart as the page
// scrolls and turning a little with the pointer.
export default function layers(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera }) => {
      const group = new THREE.Group();
      const maps = LAYERS.map(sheet);
      const sheets = maps.map((map, i) => {
        const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 2), new THREE.MeshBasicMaterial({ map, transparent: true, side: THREE.DoubleSide, depthWrite: false }));
        m.rotation.x = -Math.PI / 2;
        m.renderOrder = LAYERS.length - i;
        group.add(m);
        return m;
      });
      scene.add(group);
      camera.fov = 30;
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        aim.x = e.clientX / window.innerWidth - 0.5;
        aim.y = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", move, { passive: true });
      let gap = opts?.still ? 0.62 : 0.12;
      return {
        resize(w, h) {
          const d = Math.max(9.2, (9.2 * 1.05 * h) / w);
          camera.position.set(0, d * 0.5, d * 0.87);
          camera.lookAt(0, 0, 0);
        },
        frame(dt, t) {
          const want = 0.55 + Math.min(0.3, window.scrollY / 1600);
          gap += (want - gap) * dt * 2.4;
          group.rotation.y += (-0.62 + aim.x * 0.5 - group.rotation.y) * (dt ? dt * 3 : 1);
          group.rotation.x += (aim.y * 0.14 - group.rotation.x) * dt * 3;
          sheets.forEach((m, i) => (m.position.y = ((LAYERS.length - 1) / 2 - i) * gap + Math.sin(t * 0.9 + i * 0.7) * 0.03));
        },
        dispose() {
          window.removeEventListener("pointermove", move);
          maps.forEach((m) => m.dispose());
        },
      };
    },
    opts
  );
}
