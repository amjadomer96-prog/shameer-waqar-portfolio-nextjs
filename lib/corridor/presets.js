// The opening showcase of each case study: one project's frames arranged and
// moving in one of nine ways, after the presets of motion-design tools
// (cover ring, sphere wall, card tunnel ...). Pure maths, so it runs in tests.
//
// presetPose(name, count, t) gives every tile its pose at time t (seconds;
// every motion loops or drifts forever) plus where the camera sits and looks.
// Rotations are (x = pitch, y = yaw, z = roll), applied Y, then X, then Z, to a
// 1.6 x 1 tile that faces +z.

export const PRESETS = ["coverRing", "sphereWall", "cardTunnel", "spiralStream", "isoCascade", "stairway", "orbit", "fanDeck", "gridDive"];

export const PRESET_FOR = {
  krave: "coverRing",
  "rute-health": "sphereWall",
  "legit-design-studio": "stairway",
  crumble: "coverRing",
  "elysium-3d-store": "sphereWall",
  "boost-drink": "cardTunnel",
  "flonk-office": "cardTunnel",
  revocalize: "spiralStream",
  hrms: "isoCascade",
  "aa-communication": "isoCascade",
  stonebridge: "stairway",
  "w-authority-group": "orbit",
  amariya: "orbit",
  ifund: "fanDeck",
  safalife: "fanDeck",
  "lds-library": "gridDive",
  "elysium-scent": "gridDive",
  island: "fanDeck",
};

const TAU = Math.PI * 2;

function make(count) {
  return { pos: new Float32Array(count * 3), rot: new Float32Array(count * 3), scale: new Float32Array(count).fill(1) };
}

const LAYOUTS = {
  // a tilted ring of covers turning slowly, seen from just above
  coverRing(n, t, o) {
    const r = Math.max(3.6, (n * 1.75) / TAU);
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + t * 0.22;
      o.pos.set([Math.sin(a) * r, 0, Math.cos(a) * r], i * 3);
      o.rot.set([0, a, 0], i * 3);
    }
    return { pos: [0, r * 0.38, r * 1.85], look: [0, -0.2, 0] };
  },
  // the outside of a slowly turning sphere of tiles
  sphereWall(n, t, o) {
    const r = Math.sqrt((n * 1.6 * 1.25) / (4 * Math.PI)) + 0.6;
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < n; i++) {
      const y = 1 - ((i + 0.5) / n) * 2;
      const ring = Math.sqrt(1 - y * y);
      const a = i * golden + t * 0.16;
      const p = [Math.cos(a) * ring * r, y * r, Math.sin(a) * ring * r];
      o.pos.set(p, i * 3);
      // face outwards: the normal is p / r
      o.rot.set([-Math.asin(p[1] / r), Math.atan2(p[0], p[2]), 0], i * 3);
    }
    return { pos: [0, 0.4, r * 2.6], look: [0, 0, 0] };
  },
  // a short corridor whose tiles stream towards the camera, forever
  cardTunnel(n, t, o) {
    const half = 1.6;
    const faces = [
      { at: (d) => [-half, d, 0], rot: [0, Math.PI / 2, 0] },
      { at: (d) => [half, -d, 0], rot: [0, -Math.PI / 2, 0] },
      { at: (d) => [d, -half, 0], rot: [-Math.PI / 2, 0, 0] },
      { at: (d) => [-d, half, 0], rot: [Math.PI / 2, 0, 0] },
    ];
    const rows = Math.ceil(n / faces.length);
    const L = rows * 1.9;
    for (let i = 0; i < n; i++) {
      const f = faces[i % 4];
      const row = Math.floor(i / 4);
      const z = (((row * 1.9 + t * 1.1) % L) + L) % L; // 0..L, moving towards the camera
      const [x, y] = f.at((row % 2 ? -1 : 1) * 0.5);
      o.pos.set([x, y, z - L], i * 3);
      o.rot.set(f.rot, i * 3);
    }
    return { pos: [0, 0, 1.2], look: [0, 0, -10] };
  },
  // a rising helix turning on its axis
  spiralStream(n, t, o) {
    const r = 3.1;
    for (let i = 0; i < n; i++) {
      const a = (i / 9) * TAU + t * 0.3;
      o.pos.set([Math.sin(a) * r, (i - n / 2) * 0.2, Math.cos(a) * r], i * 3);
      o.rot.set([0, a, 0], i * 3);
      o.scale[i] = 1.15;
    }
    return { pos: [0, 0.4, 8.2], look: [0, 0, 0] };
  },
  // tiles laid flat on an isometric grid, rising and falling in a slow wave
  isoCascade(n, t, o) {
    const cols = Math.ceil(Math.sqrt(n * 1.6));
    for (let i = 0; i < n; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = (c - (cols - 1) / 2) * 1.8;
      const z = (r - (Math.ceil(n / cols) - 1) / 2) * 1.2;
      o.pos.set([x, Math.sin(t * 0.9 + c * 0.55 + r * 0.8) * 0.35, z], i * 3);
      o.rot.set([-Math.PI / 2, 0, 0], i * 3);
    }
    return { pos: [6.2, 7.2, 6.2], look: [0, -0.4, 0] };
  },
  // a staircase of tiles climbing away, drifting up a step at a time
  stairway(n, t, o) {
    const drift = (t * 0.35) % 1;
    for (let i = 0; i < n; i++) {
      const k = i - n / 2 + drift;
      o.pos.set([k * 0.55, k * 0.42, -k * 0.95], i * 3);
      o.rot.set([-0.18, 0.32, 0], i * 3);
    }
    return { pos: [-3.2, 0.2, 8.5], look: [0.8, 0.6, -1] };
  },
  // two tilted rings orbiting the centre in opposite directions
  orbit(n, t, o) {
    for (let i = 0; i < n; i++) {
      const inner = i % 2 === 0;
      const k = Math.floor(i / 2);
      const m = Math.ceil(n / 2);
      const r = inner ? 3.3 : 5.2;
      const a = (k / m) * TAU + t * (inner ? 0.28 : -0.18);
      const tilt = inner ? 0.35 : -0.22;
      const x = Math.sin(a) * r;
      const z0 = Math.cos(a) * r;
      o.pos.set([x, z0 * Math.sin(tilt), z0 * Math.cos(tilt)], i * 3);
      o.rot.set([0, a, 0], i * 3);
      o.scale[i] = inner ? 0.85 : 1;
    }
    return { pos: [0, 1.4, 10.5], look: [0, 0, 0] };
  },
  // a hand of cards fanned out, breathing open and closed
  fanDeck(n, t, o) {
    const spread = 1.45 + Math.sin(t * 0.6) * 0.12;
    for (let i = 0; i < n; i++) {
      const u = n === 1 ? 0 : i / (n - 1) - 0.5;
      const a = u * spread;
      o.pos.set([Math.sin(a) * 6, Math.cos(a) * 6 - 6, i * 0.02], i * 3);
      o.rot.set([0, 0, -a], i * 3);
      o.scale[i] = 1.25;
    }
    return { pos: [0, -0.4, 6.2], look: [0, -0.4, 0] };
  },
  // a flat wall of tiles with a slow wave rolling through its depth
  gridDive(n, t, o) {
    const cols = Math.ceil(Math.sqrt(n * 1.6));
    const rows = Math.ceil(n / cols);
    for (let i = 0; i < n; i++) {
      const c = i % cols;
      const r = Math.floor(i / cols);
      const x = (c - (cols - 1) / 2) * 1.7;
      const y = ((rows - 1) / 2 - r) * 1.08;
      o.pos.set([x, y, Math.sin(t * 0.8 + c * 0.6 + r * 0.4) * 0.6], i * 3);
      o.rot.set([0, Math.sin(t * 0.8 + c * 0.6) * 0.12, 0], i * 3);
    }
    return { pos: [0, 0, 9.5], look: [0, 0, 0] };
  },
};

// Pass the previous result as `out` to reuse its arrays (no allocation per frame).
export function presetPose(name, count, t, out) {
  const o = out && out.pos.length === count * 3 ? out : make(count);
  if (o === out) o.scale.fill(1);
  const camera = (LAYOUTS[name] ?? LAYOUTS.gridDive)(count, t, o);
  o.camera = { pos: camera.pos, look: camera.look };
  return o;
}
