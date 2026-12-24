import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { gloss } from "./studio";
import { isLight } from "@/lib/scheme";

export const DESK = -1.02; // height of the table top

const paint = (w, h, draw, srgb = true) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
};
const solid = (geometry, material) => {
  const m = new THREE.Mesh(geometry, material);
  m.castShadow = m.receiveShadow = true;
  return m;
};

// The dark, soft line where a thing meets the table. round: 0 to 1.
export function contact(w, d, x = 0, z = 0, round = 0.1, dark = 0.75) {
  const map = paint(256, 256, (g) => {
    g.shadowColor = "#000";
    g.shadowBlur = 34;
    g.shadowOffsetX = 1000;
    g.beginPath();
    g.roundRect(48 - 1000, 48, 160, 160, 80 * round);
    g.fill();
  });
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.6, d * 1.6), new THREE.MeshBasicMaterial({ map, transparent: true, opacity: dark, depthWrite: false }));
  m.rotation.x = -Math.PI / 2;
  m.position.set(x, 0.002, z);
  return m;
}

function wood() {
  const load = (name, srgb) => {
    const t = new THREE.TextureLoader().load(`/images/desk/${name}.webp`);
    if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(2.4, 7);
    t.rotation = Math.PI / 2; // the grain runs along the table
    t.anisotropy = 8;
    return t;
  };
  // walnut, scanned: Poly Haven, CC0
  // by day the same grain, bleached, so dark words can lie across it
  const color = isLight() ? new THREE.Color().setRGB(2.5, 3.35, 4.3) : "#8d8580";
  return new THREE.MeshStandardMaterial({ color, map: load("wood", true), normalMap: load("wood-normal"), normalScale: new THREE.Vector2(0.7, 0.7), roughnessMap: load("wood-rough"), roughness: 1.05, envMapIntensity: 0.55 });
}

function makeMug() {
  const mug = new THREE.Group();
  const speckle = paint(1024, 512, (g, w, h) => {
    g.fillStyle = "#e9743a";
    g.fillRect(0, 0, w, h);
    for (let i = 0; i < 900; i++) {
      g.fillStyle = `rgba(70,28,10,${0.12 + Math.random() * 0.45})`;
      g.beginPath();
      g.arc(Math.random() * w, Math.random() * h, 0.5 + Math.random() ** 3 * 2.6, 0, 7);
      g.fill();
    }
  });
  const glaze = new THREE.MeshPhysicalMaterial({ map: speckle, roughness: 0.42, clearcoat: 1, clearcoatRoughness: 0.12, side: THREE.DoubleSide });
  const curve = new THREE.SplineCurve([[0.082, 0.014], [0.097, 0.03], [0.104, 0.07], [0.105, 0.13], [0.104, 0.2], [0.1045, 0.226], [0.1015, 0.2305], [0.0975, 0.226], [0.0965, 0.2], [0.096, 0.08], [0.085, 0.03], [0.04, 0.022], [0.0001, 0.022]].map(([x, y]) => new THREE.Vector2(x, y)));
  const body = solid(new THREE.LatheGeometry(curve.getPoints(90), 72), glaze);
  const foot = solid(new THREE.CylinderGeometry(0.083, 0.078, 0.016, 48), new THREE.MeshStandardMaterial({ color: "#b98f6d", roughness: 0.95 }));
  foot.position.y = 0.008;
  const ear = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([[0.098, 0.192], [0.128, 0.2], [0.162, 0.178], [0.17, 0.13], [0.15, 0.082], [0.118, 0.06], [0.096, 0.062]].map(([x, y]) => new THREE.Vector3(x, y, 0))), 48, 0.0115, 16), glaze);
  ear.scale.z = 1.45;
  const coffee = new THREE.Mesh(
    new THREE.CircleGeometry(0.0965, 48),
    new THREE.MeshStandardMaterial({
      roughness: 0.4,
      envMapIntensity: 0.08,
      map: paint(256, 256, (g) => {
        const r = g.createRadialGradient(128, 128, 10, 128, 128, 128);
        r.addColorStop(0, "#23110a");
        r.addColorStop(0.8, "#2c160b");
        r.addColorStop(0.93, "#6b3d1d");
        r.addColorStop(1, "#8a5429");
        g.fillStyle = r;
        g.fillRect(0, 0, 256, 256);
      }),
    })
  );
  coffee.rotation.x = -Math.PI / 2;
  coffee.position.y = 0.186;
  coffee.receiveShadow = true;
  mug.add(body, foot, ear, coffee, contact(0.17, 0.17, 0, 0, 1, 0.85));
  return mug;
}

// A cloth-bound book, lying down, spine towards -x.
function makeBook(w, h, d, colour) {
  const book = new THREE.Group();
  const weave = paint(128, 128, (g) => {
    for (let y = 0; y < 128; y += 2) for (let x = 0; x < 128; x += 2) {
      const v = 110 + ((x + y) % 4 ? 40 : -20) + Math.random() * 60;
      g.fillStyle = `rgb(${v},${v},${v})`;
      g.fillRect(x, y, 2, 2);
    }
  }, false);
  weave.wrapS = weave.wrapT = THREE.RepeatWrapping;
  weave.repeat.set(5, 6);
  const cloth = new THREE.MeshStandardMaterial({ color: colour, roughness: 0.92, bumpMap: weave, bumpScale: 0.6, envMapIntensity: 0.5 });
  const edge = paint(64, 128, (g) => {
    g.fillStyle = "#e4dbc6";
    g.fillRect(0, 0, 64, 128);
    for (let y = 0; y < 128; y++) {
      g.fillStyle = `rgba(90,72,48,${Math.random() * 0.34})`;
      g.fillRect(0, y, 64, 1);
    }
  });
  const pages = solid(new THREE.BoxGeometry(w - 0.02, h - 0.012, d - 0.024), new THREE.MeshStandardMaterial({ map: edge, roughness: 0.95 }));
  pages.position.set(0.002, h / 2, 0);
  for (const y of [0.003, h - 0.003]) {
    const board = solid(new RoundedBoxGeometry(w, 0.006, d, 3, 0.0028), cloth);
    board.position.y = y;
    book.add(board);
  }
  const spine = solid(new THREE.CylinderGeometry(h / 2, h / 2, d, 24, 1, false, Math.PI, Math.PI), cloth);
  spine.rotation.x = Math.PI / 2;
  spine.scale.x = 0.42;
  spine.position.set(-w / 2 + 0.002, h / 2, 0);
  book.add(pages, spine);
  return book;
}

// A phone or tablet on a small aluminium stand, screen facing +z, standing at
// the origin and leaning back.
export function device(w, h, map, { r, bezel, lean, frame, wide = false }) {
  const root = new THREE.Group();
  const T = wide ? 0.026 : 0.034;
  const shape = (sw, sh, sr) => {
    const s = new THREE.Shape();
    s.absarc(sw / 2 - sr, sh / 2 - sr, sr, 0, Math.PI / 2);
    s.absarc(-sw / 2 + sr, sh / 2 - sr, sr, Math.PI / 2, Math.PI);
    s.absarc(-sw / 2 + sr, -sh / 2 + sr, sr, Math.PI, Math.PI * 1.5);
    s.absarc(sw / 2 - sr, -sh / 2 + sr, sr, Math.PI * 1.5, Math.PI * 2);
    return s;
  };
  const pane = (pw, ph, pr) => {
    const g = new THREE.ShapeGeometry(shape(pw, ph, pr), 24);
    const p = g.attributes.position;
    for (let i = 0; i < p.count; i++) g.attributes.uv.setXY(i, p.getX(i) / pw + 0.5, p.getY(i) / ph + 0.5);
    return g;
  };
  const metal = new THREE.MeshStandardMaterial({ color: frame, metalness: 0.95, roughness: 0.34 });
  const b = 0.005;
  const shell = solid(new THREE.ExtrudeGeometry(shape(w - b * 2, h - b * 2, r - b), { depth: T - b * 2, bevelEnabled: true, bevelSize: b, bevelThickness: b, bevelSegments: 5, curveSegments: 24 }), metal);
  shell.position.z = -T + b;
  const black = new THREE.Mesh(pane(w - 0.007, h - 0.007, r - 0.0035), new THREE.MeshStandardMaterial({ color: "#040404", roughness: 0.25 }));
  black.position.z = 0.0004;
  const lit = pane(w - bezel * 2, h - bezel * 2, Math.max(0.006, r - bezel));
  const face = new THREE.Mesh(lit, new THREE.MeshBasicMaterial({ map, color: "#e2e2e2", toneMapped: false }));
  face.position.z = 0.0009;
  const glass = new THREE.Mesh(pane(w - 0.007, h - 0.007, r - 0.0035), gloss());
  glass.position.z = 0.0014;
  glass.renderOrder = 5;
  const slab = new THREE.Group();
  slab.add(shell, black, face, glass);
  // side buttons
  const button = (x, y, sx, sy) => {
    const m = solid(new RoundedBoxGeometry(sx, sy, 0.011, 2, 0.0022), metal);
    m.position.set(x, y, -T / 2);
    slab.add(m);
  };
  if (wide) button(w / 2 - 0.09, h / 2 + 0.0008, 0.07, 0.005);
  else {
    button(w / 2 + 0.0008, h * 0.16, 0.005, 0.095);
    for (const y of [0.27, 0.17, 0.08]) button(-w / 2 - 0.0008, h * y, 0.005, y > 0.2 ? 0.028 : 0.05);
  }
  const lift = wide ? 0.075 : 0.085;
  slab.position.y = h / 2;
  const tilt = new THREE.Group();
  tilt.add(slab);
  tilt.position.y = lift;
  tilt.rotation.x = -lean;
  // the stand: a weighted foot, and an arm that meets the back
  const alu = new THREE.MeshStandardMaterial({ color: "#b4b8ba", metalness: 0.9, roughness: 0.3 });
  const fr = wide ? 0.21 : 0.13;
  const foot = solid(new THREE.LatheGeometry([[0, 0], [fr - 0.004, 0], [fr, 0.004], [fr, 0.014], [fr - 0.005, 0.019], [0, 0.019]].map(([x, y]) => new THREE.Vector2(x, y)), 72), alu);
  const back = -(wide ? 0.17 : 0.11);
  foot.position.z = back;
  const top = tilt.localToWorld(new THREE.Vector3(0, h * 0.5, -T)); // where the arm lands
  tilt.updateMatrixWorld();
  top.set(0, h * 0.5, -T).applyMatrix4(tilt.matrixWorld);
  const arm = solid(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0.01, back - 0.03), new THREE.Vector3(0, top.y * 0.5, back - 0.05), new THREE.Vector3(0, top.y, top.z - 0.012)]), 32, wide ? 0.017 : 0.012, 20), alu);
  const plate = solid(new THREE.CylinderGeometry(wide ? 0.1 : 0.075, wide ? 0.1 : 0.075, 0.012, 48), alu);
  plate.rotation.x = Math.PI / 2 - lean;
  plate.position.copy(top).add(new THREE.Vector3(0, 0, -0.006));
  root.add(tilt, foot, arm, plate, contact(fr * 2, fr * 2, 0, back, 1, 0.85));
  return root;
}

// The desk both halves of the story happen on, with a mug, two books and a lamp.
export function makeDesk(scene) {
  const desk = solid(new THREE.BoxGeometry(18, 0.08, 6), wood());
  desk.position.set(0, DESK - 0.04, 2.55);
  const mug = makeMug();
  mug.position.set(0.84, DESK, 0.9);
  mug.scale.setScalar(1.05);
  const books = new THREE.Group();
  const under = makeBook(0.44, 0.062, 0.6, "#4f9a7b");
  under.rotation.y = 0.32;
  const over = makeBook(0.37, 0.046, 0.52, "#d9cfb8");
  over.position.y = 0.062;
  over.rotation.y = 0.1;
  books.add(under, over, contact(0.5, 0.64, 0, 0, 0.2, 0.8));
  books.position.set(-0.98, DESK, 0.1);
  const shade = contact(1.36, 0.94, 0, 0.32, 0.1, 0.9); // under the laptop
  shade.position.y = DESK + 0.002;
  const lamp = new THREE.SpotLight(isLight() ? "#fff1e2" : "#ffd0a8", 34, 10, 0.72, 0.9);
  lamp.position.set(2.4, 2.9, 1.7);
  lamp.target.position.set(0, DESK, 0.6);
  lamp.castShadow = true;
  lamp.shadow.mapSize.set(2048, 2048);
  lamp.shadow.radius = 7;
  lamp.shadow.bias = -0.0004;
  lamp.shadow.normalBias = 0.006;
  lamp.shadow.camera.near = 1;
  lamp.shadow.camera.far = 8;
  const day = isLight();
  const rim = new THREE.PointLight(day ? "#ffffff" : "#7fe0b0", 2.2, 7);
  rim.position.set(-2.4, 0.9, -1.2);
  // across the lid, so the aluminium has a light and a dark end
  const sheen = new THREE.PointLight("#fff3e6", 5, 9);
  sheen.position.set(-1.7, 1.5, 3.4);
  scene.add(desk, mug, books, shade, lamp, lamp.target, rim, sheen);
  return { desk, mug, books };
}
