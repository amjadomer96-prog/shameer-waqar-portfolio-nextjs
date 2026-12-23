import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { startStage } from "./stage";
import { gloss, studio } from "./studio";

export const BG = "#0c110f";
const INK = { k: "#ff8a4c", f: "#7fe0b0", s: "#f3c98b", t: "#f1eee4", d: "#6f7d75" };
export const LID = 0.36; // how far the open lid leans back, in radians

// Code that types itself onto a texture. lines: [[kind, text], ...] per line.
export function typedScreen(lines, title) {
  const c = document.createElement("canvas");
  c.width = 1280;
  c.height = 800;
  const g = c.getContext("2d");
  const map = new THREE.CanvasTexture(c);
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 8;
  const total = lines.reduce((n, l) => n + l.reduce((m, [, t]) => m + t.length, 0) + 4, 0);
  let was = -1;
  return {
    map,
    total,
    draw(chars, blink) {
      const key = Math.floor(chars) * 2 + (blink ? 1 : 0);
      if (key === was) return;
      was = key;
      g.fillStyle = "#101715";
      g.fillRect(0, 0, 1280, 800);
      g.fillStyle = "#1b2420";
      g.fillRect(0, 0, 1280, 64);
      g.font = "500 26px ui-monospace, Menlo, Consolas, monospace";
      g.fillStyle = INK.d;
      g.fillText(title, 44, 42);
      g.font = "500 34px ui-monospace, Menlo, Consolas, monospace";
      let left = Math.floor(chars);
      let x = 0;
      let y = 0;
      lines.some((line, n) => {
        x = 118;
        y = 132 + n * 54;
        g.fillStyle = "#4c5852";
        g.fillText(String(n + 1).padStart(2, " "), 44, y);
        for (const [kind, text] of line) {
          const part = text.slice(0, Math.max(0, left));
          g.fillStyle = INK[kind];
          g.fillText(part, x, y);
          x += g.measureText(part).width;
          left -= text.length;
          if (left <= 0) return true;
        }
        left -= 4;
        return left <= 0;
      });
      if (blink) {
        g.fillStyle = INK.k;
        g.fillRect(x + 3, y - 29, 17, 36);
      }
      map.needsUpdate = true;
    },
  };
}

// The real layout, row by row: [label, width in key units]; user's left first.
const LAYOUT = [
  [["esc", 1.5], ..."F1 F2 F3 F4 F5 F6 F7 F8 F9 F10 F11 F12".split(" ").map((k) => [k, 1]), ["", 1]],
  [..."` 1 2 3 4 5 6 7 8 9 0 - =".split(" ").map((k) => [k, 1]), ["delete", 1.5]],
  [["tab", 1.5], ..."Q W E R T Y U I O P [ ] \\".split(" ").map((k) => [k, 1])],
  [["caps", 1.75], ..."A S D F G H J K L ; '".split(" ").map((k) => [k, 1]), ["return", 1.75]],
  [["shift", 2.25], ..."Z X C V B N M , . /".split(" ").map((k) => [k, 1]), ["shift", 2.25]],
  [["fn", 1], ["ctrl", 1], ["opt", 1], ["cmd", 1.25], ["", 5], ["cmd", 1.25], ["opt", 1], ["\u2190", 1], ["\u2195", 1], ["\u2192", 1]],
];
const UNIT = 0.0765;
const APPLE = "M128.23,30A40,40,0,0,1,167,0h1a8,8,0,0,1,0,16h-1a24,24,0,0,0-23.24,18,8,8,0,1,1-15.5-4ZM223.3,169.59a8.07,8.07,0,0,0-2.8-3.4C203.53,154.53,200,134.64,200,120c0-17.67,13.47-33.06,21.5-40.67a8,8,0,0,0,0-11.62C208.82,55.74,187.82,48,168,48a72.23,72.23,0,0,0-40,12.13,71.56,71.56,0,0,0-90.71,9.09A74.63,74.63,0,0,0,16,123.4a127,127,0,0,0,40.14,89.73A39.8,39.8,0,0,0,83.59,224h87.68a39.84,39.84,0,0,0,29.12-12.57,125,125,0,0,0,17.82-24.6C225.23,174,224.33,172,223.3,169.59Z";

function legends() {
  const c = document.createElement("canvas");
  c.width = 1450;
  c.height = 600;
  const g = c.getContext("2d");
  g.fillStyle = "#e9ece9";
  g.textAlign = "center";
  g.textBaseline = "middle";
  LAYOUT.forEach((row, r) => {
    let x = 0;
    for (const [label, w] of row) {
      g.font = `500 ${label.length > 1 ? 21 : 36}px system-ui, -apple-system, Segoe UI, sans-serif`;
      g.fillText(label, (x + w / 2) * 100, (r + 0.5) * 100);
      x += w;
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

// A row of drilled dots, for the speakers either side of the keys.
function grille() {
  const c = document.createElement("canvas");
  c.width = c.height = 16;
  const g = c.getContext("2d");
  g.fillStyle = "#17191a";
  g.arc(8, 8, 3.6, 0, 7);
  g.fill();
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(6, 48);
  return t;
}

export const SCREEN = [1.29, 0.806];

// A silver MacBook, 1.34 units wide, hinge at its origin, screen facing -z.
// lid turns to open (LID) and close (-PI / 2 folds it onto the keys).
export function makeLaptop(screenMap, { hole = false } = {}) {
  const root = new THREE.Group();
  const metal = new THREE.MeshStandardMaterial({ color: "#b9bdc0", metalness: 0.88, roughness: 0.36 });
  const dark = new THREE.MeshStandardMaterial({ color: "#060707", metalness: 0.1, roughness: 0.5 });
  const base = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.044, 0.92, 6, 0.02), metal);
  base.position.set(0, 0.022, -0.46);
  const wide = 14.5 * UNIT;
  const well = new THREE.Mesh(new RoundedBoxGeometry(wide + 0.014, 0.008, 6 * UNIT + 0.014, 3, 0.004), dark);
  well.position.set(0, 0.0415, -0.075 - 3 * UNIT);
  const pad = new THREE.Mesh(new RoundedBoxGeometry(0.54, 0.004, 0.31, 3, 0.002), new THREE.MeshStandardMaterial({ color: "#a9adb0", metalness: 0.7, roughness: 0.3 }));
  pad.position.set(0, 0.0435, -0.735);
  root.add(base, well, pad);
  const holes = new THREE.MeshBasicMaterial({ map: grille(), transparent: true });
  for (const side of [-1, 1]) {
    const g = new THREE.Mesh(new THREE.PlaneGeometry(0.055, 6 * UNIT), holes);
    g.rotation.x = -Math.PI / 2;
    g.position.set(side * (wide / 2 + 0.054), 0.0446, -0.075 - 3 * UNIT);
    root.add(g);
  }
  const spots = [];
  LAYOUT.forEach((row, r) => {
    let x = 0;
    for (const [, w] of row) {
      spots.push([wide / 2 - (x + w / 2) * UNIT, -0.075 - (r + 0.5) * UNIT, w * UNIT - 0.008]);
      x += w;
    }
  });
  const keys = new THREE.InstancedMesh(new RoundedBoxGeometry(1, 0.012, UNIT - 0.008, 2, 0.005), new THREE.MeshStandardMaterial({ color: "#131516", roughness: 0.62 }), spots.length);
  keys.frustumCulled = false;
  const down = new Float32Array(spots.length);
  const m = new THREE.Matrix4();
  const print = new THREE.Mesh(new THREE.PlaneGeometry(wide, 6 * UNIT), new THREE.MeshBasicMaterial({ map: legends(), transparent: true, opacity: 0.85, depthWrite: false }));
  print.rotation.set(-Math.PI / 2, 0, Math.PI);
  print.position.set(0, 0.0535, -0.075 - 3 * UNIT);
  root.add(keys, print);

  const lid = new THREE.Group();
  const shell = new THREE.Mesh(new RoundedBoxGeometry(1.34, 0.89, 0.02, 6, 0.0095), metal);
  shell.position.set(0, 0.445, 0.011);
  const glass = (w, h, r) => {
    const s = new THREE.Shape();
    s.moveTo(-w / 2 + r, -h / 2).lineTo(w / 2 - r, -h / 2).quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r).lineTo(w / 2, h / 2 - r).quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2);
    s.lineTo(-w / 2 + r, h / 2).quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r).lineTo(-w / 2, -h / 2 + r).quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2);
    return new THREE.ShapeGeometry(s, 8);
  };
  const bezel = new THREE.Mesh(glass(1.326, 0.866, 0.03), dark);
  bezel.position.set(0, 0.446, -0.0005);
  bezel.rotation.y = Math.PI;
  const face = new THREE.PlaneGeometry(...SCREEN);
  const screen = new THREE.Mesh(face, new THREE.MeshBasicMaterial({ map: screenMap, transparent: hole, toneMapped: false }));
  screen.position.set(0, 0.452, -0.003);
  screen.rotation.y = Math.PI;
  screen.renderOrder = 3;
  const notch = new THREE.Mesh(glass(0.17, 0.05, 0.012), new THREE.MeshBasicMaterial({ color: "#000", transparent: true }));
  notch.position.set(0, 0.452 + SCREEN[1] / 2, -0.004);
  notch.rotation.y = Math.PI;
  notch.renderOrder = 4;
  const shine = new THREE.Mesh(face, gloss());
  shine.position.set(0, 0.452, -0.0045);
  shine.rotation.y = Math.PI;
  shine.renderOrder = 5;
  lid.add(shell, bezel, screen, notch, shine);
  let cut = null;
  if (hole) {
    // writes nothing at all, so whatever is behind the canvas shows through
    cut = new THREE.Mesh(face, new THREE.ShaderMaterial({ blending: THREE.NoBlending, vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}", fragmentShader: "void main(){gl_FragColor=vec4(0.0);}" }));
    cut.position.set(0, 0.452, -0.002);
    cut.rotation.y = Math.PI;
    lid.add(cut);
  }
  // the mark on the back, polished
  const mark = new THREE.Mesh(
    new THREE.ShapeGeometry(new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${APPLE}"/></svg>`).paths.flatMap((p) => p.toShapes()), 16),
    new THREE.MeshStandardMaterial({ color: "#f4f6f7", metalness: 0.35, roughness: 0.18, emissive: "#dfe6ea", emissiveIntensity: 0.35, side: THREE.DoubleSide })
  );
  mark.geometry.translate(-128, -118, 0);
  mark.scale.set(0.00068, -0.00068, 1);
  mark.position.set(0, 0.45, 0.0214);
  lid.add(mark);
  lid.position.set(0, 0.04, 0);
  lid.rotation.x = LID;
  root.add(lid);
  const glow = new THREE.PointLight("#dfeee8", 0.14, 3.4, 1.4);
  glow.position.set(0, 0.72, -0.5);
  root.add(glow);

  for (const o of [base, shell, keys]) o.castShadow = o.receiveShadow = true;

  return {
    root, lid, screen, shine, glow, cut,
    type(dt, busy = 1) {
      if (Math.random() < dt * 11 * busy) down[(14 + Math.random() * (down.length - 14)) | 0] = 1;
      for (let i = 0; i < down.length; i++) {
        down[i] = Math.max(0, down[i] - dt * 9);
        m.makeScale(spots[i][2], 1, 1).setPosition(spots[i][0], 0.047 - down[i] * 0.006, spots[i][1]);
        keys.setMatrixAt(i, m);
      }
      keys.instanceMatrix.needsUpdate = true;
    },
    dispose() {
      holes.map.dispose();
      print.material.map.dispose();
    },
  };
}

const LAST = [
  [["d", "// your project starts here"]],
  [["k", "const "], ["t", "idea = "], ["s", '"yours"'], ["t", ";"]],
  [],
  [["k", "const "], ["t", "site = "], ["k", "await "], ["f", "shameer"], ["t", "."], ["f", "build"], ["t", "(idea);"]],
  [["t", "site."], ["f", "launch"], ["t", "();"]],
];

// The last scene: the laptop opens as it comes into view and types a line for
// whoever is reading.
export default function closing(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera, renderer }) => {
      const clean = studio(scene, renderer, 0.8);
      const code = typedScreen(LAST, "next-project.ts");
      const laptop = makeLaptop(code.map);
      const turn = new THREE.Group();
      laptop.root.position.set(0, -0.3, 0.42);
      turn.add(laptop.root);
      turn.rotation.y = Math.PI - 0.5;
      scene.add(turn);
      const warm = new THREE.PointLight("#ff9a62", 5, 8);
      warm.position.set(2, 1.6, 1.4);
      scene.add(warm);
      camera.fov = 30;
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        aim.x = e.clientX / window.innerWidth - 0.5;
        aim.y = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", move, { passive: true });
      let open = opts?.still ? 1 : 0;
      let chars = opts?.still ? 1e4 : 0;
      return {
        resize(w, h) {
          camera.position.set(0, 0.85, 3.3 * Math.max(1, (1.05 * h) / w));
          camera.lookAt(0, 0.02, 0);
        },
        frame(dt, t) {
          const r = canvas.getBoundingClientRect();
          const want = Math.max(0, Math.min(1, (window.innerHeight * 0.92 - r.top) / (window.innerHeight * 0.6)));
          open += (want - open) * Math.min(1, dt * 4);
          laptop.lid.rotation.x = -Math.PI / 2 + (Math.PI / 2 + LID) * open;
          laptop.glow.intensity = 0.14 * open;
          if (open > 0.75) chars = Math.min(code.total, chars + dt * 17);
          code.draw(chars, Math.floor(t * 2) % 2 === 0);
          laptop.type(dt, chars < code.total ? 1 : 0);
          turn.rotation.y += (Math.PI - 0.5 + aim.x * 0.5 - turn.rotation.y) * Math.min(1, dt * 3 || 1);
          turn.rotation.x += (aim.y * 0.12 - turn.rotation.x) * Math.min(1, dt * 3);
          turn.position.y = Math.sin(t * 0.8) * 0.02;
        },
        dispose() {
          window.removeEventListener("pointermove", move);
          code.map.dispose();
          laptop.dispose();
          clean();
        },
      };
    },
    opts
  );
}
