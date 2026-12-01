// Target shapes for the particle field. Every generator fills a Float32Array
// of n * 3 coordinates inside a box about 2.6 units wide. A seeded RNG keeps
// the shapes identical on every load.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function rotate(out, rx, ry) {
  const cx = Math.cos(rx);
  const sx = Math.sin(rx);
  const cy = Math.cos(ry);
  const sy = Math.sin(ry);
  for (let i = 0; i < out.length; i += 3) {
    const x = out[i] * cy + out[i + 2] * sy;
    const z0 = -out[i] * sy + out[i + 2] * cy;
    const y = out[i + 1] * cx - z0 * sx;
    const z = out[i + 1] * sx + z0 * cx;
    out[i] = x;
    out[i + 1] = y;
    out[i + 2] = z;
  }
  return out;
}

// Hero: three stacked layers, the "full stack".
function stack(n, r) {
  const out = new Float32Array(n * 3);
  const W = 2.1;
  const D = 1.35;
  const rad = 0.22;
  for (let i = 0; i < n; i++) {
    const layer = i % 3;
    let x;
    let z;
    if (r() < 0.3) {
      // outline, so each layer has a readable edge
      const side = r() * 2 * (W + D);
      if (side < W) [x, z] = [side - W / 2, -D / 2];
      else if (side < W + D) [x, z] = [W / 2, side - W - D / 2];
      else if (side < 2 * W + D) [x, z] = [side - W - D - W / 2, D / 2];
      else [x, z] = [-W / 2, side - 2 * W - D - D / 2];
    } else {
      do {
        x = (r() - 0.5) * W;
        z = (r() - 0.5) * D;
        // reject the square corners
      } while (
        Math.abs(x) > W / 2 - rad &&
        Math.abs(z) > D / 2 - rad &&
        Math.hypot(Math.abs(x) - (W / 2 - rad), Math.abs(z) - (D / 2 - rad)) > rad
      );
    }
    out.set([x, (layer - 1) * 0.6 + (r() - 0.5) * 0.02, z], i * 3);
  }
  return rotate(out, 0.5, 0.72);
}

// iFund: five rising bars.
function bars(n, r) {
  const out = new Float32Array(n * 3);
  const heights = [0.5, 0.85, 1.2, 1.65, 2.15];
  const total = heights.reduce((a, b) => a + b, 0);
  const w = 0.34;
  let i = 0;
  heights.forEach((h, b) => {
    const count = b === heights.length - 1 ? n - i : Math.round((n * h) / total);
    const cx = (b - 2) * 0.5;
    for (let k = 0; k < count && i < n; k++, i++) {
      let x = (r() - 0.5) * w;
      let y = r() * h;
      let z = (r() - 0.5) * w;
      const face = r();
      if (face < 0.18) y = h; // top cap
      else if (face < 0.6) x = (r() < 0.5 ? -1 : 1) * (w / 2);
      else z = (r() < 0.5 ? -1 : 1) * (w / 2);
      out.set([cx + x, y - 1.1, z], i * 3);
    }
  });
  return rotate(out, 0.2, -0.55);
}

// LDS Library: a curved wall of cards, like shelves of references.
function shelf(n, r) {
  const out = new Float32Array(n * 3);
  const cols = 4;
  const rows = 3;
  const cw = 0.52;
  const ch = 0.36;
  const gap = 0.13;
  const W = cols * cw + (cols - 1) * gap;
  const H = rows * ch + (rows - 1) * gap;
  for (let i = 0; i < n; i++) {
    const c = i % cols;
    const row = Math.floor(i / cols) % rows;
    let x;
    let y;
    if (r() < 0.6) {
      const side = r() * 2 * (cw + ch);
      if (side < cw) [x, y] = [side, 0];
      else if (side < cw + ch) [x, y] = [cw, side - cw];
      else if (side < 2 * cw + ch) [x, y] = [side - cw - ch, ch];
      else [x, y] = [0, side - 2 * cw - ch];
    } else {
      x = r() * cw;
      y = r() * ch;
    }
    const px = c * (cw + gap) + x - W / 2;
    const py = row * (ch + gap) + y - H / 2;
    out.set([px, py, px * px * 0.16 - 0.2], i * 3);
  }
  return rotate(out, 0, 0.25);
}

// Amariya: the voice orb.
function orb(n, r) {
  const out = new Float32Array(n * 3);
  const shell = Math.floor(n * 0.86);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    if (i < shell) {
      const y = 1 - (i / (shell - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      out.set([Math.cos(th) * rad * 1.12, y * 1.12, Math.sin(th) * rad * 1.12], i * 3);
    } else {
      const u = r() * 2 - 1;
      const th = r() * Math.PI * 2;
      const rad = Math.cbrt(r()) * 0.5;
      const s = Math.sqrt(1 - u * u);
      out.set([Math.cos(th) * s * rad, u * rad, Math.sin(th) * s * rad], i * 3);
    }
  }
  return out;
}

// SafaLife: a crescent with a small star.
function crescent(n, r) {
  const out = new Float32Array(n * 3);
  const starCount = Math.floor(n * 0.07);
  for (let i = 0; i < n; i++) {
    let x;
    let y;
    if (i < starCount) {
      // four-point sparkle (astroid)
      do {
        x = (r() - 0.5) * 0.5;
        y = (r() - 0.5) * 0.5;
      } while (Math.sqrt(Math.abs(x)) + Math.sqrt(Math.abs(y)) > Math.sqrt(0.24));
      x += 0.62;
      y += 0.42;
    } else {
      do {
        x = (r() - 0.5) * 2.4;
        y = (r() - 0.5) * 2.4;
      } while (Math.hypot(x, y) > 1.2 || Math.hypot(x - 0.52, y - 0.2) < 1.02);
    }
    out.set([x - 0.15, y, (r() - 0.5) * 0.22], i * 3);
  }
  return rotate(out, 0, -0.3);
}

// Skills: a sphere with two orbits. The DOM skill labels turn around it.
function globe(n, r) {
  const out = new Float32Array(n * 3);
  const shell = Math.floor(n * 0.66);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    if (i < shell) {
      const y = 1 - (i / (shell - 1)) * 2;
      const rad = Math.sqrt(1 - y * y);
      const th = golden * i;
      out.set([Math.cos(th) * rad, y, Math.sin(th) * rad], i * 3);
    } else {
      // two tilted orbits just outside the labels
      const ring = i % 2;
      const a = r() * Math.PI * 2;
      const rr = 1.4 + (r() - 0.5) * 0.03;
      const x = Math.cos(a) * rr;
      const z = Math.sin(a) * rr;
      const tilt = ring ? 0.5 : -0.38;
      out.set([x * Math.cos(tilt), x * Math.sin(tilt) + (r() - 0.5) * 0.02, z], i * 3);
    }
  }
  return out;
}

// About and path: a calm rolling surface.
function wave(n, r) {
  const out = new Float32Array(n * 3);
  const cols = Math.ceil(Math.sqrt(n * 1.7));
  const rows = Math.ceil(n / cols);
  for (let i = 0; i < n; i++) {
    const x = ((i % cols) / (cols - 1) - 0.5) * 3.6 + (r() - 0.5) * 0.02;
    const z = (Math.floor(i / cols) / (rows - 1) - 0.5) * 2.2 + (r() - 0.5) * 0.02;
    const y = Math.sin(x * 2.1) * 0.2 + Math.cos(z * 3.2 + x) * 0.14;
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.62, 0.3);
}

// Boost Drink: a soda can leaning like the site's hero can, with fizz rising off the lid.
function can(n, r) {
  const out = new Float32Array(n * 3);
  const R = 0.52;
  const H = 1.9;
  const wall = Math.floor(n * 0.7);
  const lid = Math.floor(n * 0.14);
  const base = Math.floor(n * 0.08);
  for (let i = 0; i < n; i++) {
    const th = r() * Math.PI * 2;
    let x, y, z;
    if (i < wall) {
      // straight wall, narrowing into the neck at the top
      const t = r();
      const neck = t > 0.9 ? 1 - (t - 0.9) * 1.4 : 1;
      x = Math.cos(th) * R * neck;
      z = Math.sin(th) * R * neck;
      y = (t - 0.5) * H;
    } else if (i < wall + lid) {
      // lid: a rim ring plus a sparser panel
      const rim = r() < 0.55;
      const rad = rim ? R * 0.86 : Math.sqrt(r()) * R * 0.8;
      x = Math.cos(th) * rad;
      z = Math.sin(th) * rad;
      y = H / 2 + 0.03;
    } else if (i < wall + lid + base) {
      x = Math.cos(th) * R * 0.92;
      z = Math.sin(th) * R * 0.92;
      y = -H / 2;
    } else {
      // fizz: a loose column of bubbles above the lid
      const k = r();
      x = (r() - 0.5) * 0.7 * (0.4 + k);
      z = (r() - 0.5) * 0.4;
      y = H / 2 + 0.12 + k * 0.55;
    }
    // lean the top to the left like the hero can (rotation about z)
    const a = 0.38;
    out.set([x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a), z], i * 3);
  }
  return rotate(out, 0.18, -0.25);
}

// Revocalize AI: the site's voice ribbon, a bundle of fibres that swells in the
// middle, twists along its length and tapers to a point at both ends.
function ribbon(n, r) {
  const out = new Float32Array(n * 3);
  const fibres = 28;
  for (let i = 0; i < n; i++) {
    const f = (i % fibres) / (fibres - 1) - 0.5;
    const t = r() * 2 - 1;
    const env = Math.pow(Math.sin(((t + 1) / 2) * Math.PI), 0.7);
    const twist = t * 2.6 + 0.5;
    const width = 0.34 * env;
    const o = f * width + (r() - 0.5) * 0.015;
    const x = t * 1.35;
    const y = Math.sin(t * 3.4 + 0.6) * 0.42 * env + Math.cos(twist) * o;
    const z = Math.sin(twist) * o;
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.12, -0.18);
}

// A thick cookie at (cx, cy, cz): a domed disc with a lumpy rim and chunks
// sitting proud of the top.
function cookieAt(out, from, to, r, [cx, cy, cz], R) {
  for (let i = from; i < to; i++) {
    const a = r() * Math.PI * 2;
    const lump = 1 + Math.sin(a * 7) * 0.035 + Math.sin(a * 13 + 1) * 0.02;
    let x;
    let y;
    let z;
    const pick = r();
    if (pick < 0.35) {
      // rim
      x = Math.cos(a) * R * lump;
      z = Math.sin(a) * R * lump;
      y = (r() - 0.5) * R * 0.32;
    } else if (pick < 0.85) {
      // domed top and flat bottom
      const d = Math.sqrt(r()) * R * lump;
      x = Math.cos(a) * d;
      z = Math.sin(a) * d;
      y = r() < 0.65 ? R * 0.16 + (1 - (d / R) ** 2) * R * 0.1 : -R * 0.16;
    } else {
      // a chunk: a small blob on the top
      const k = Math.floor(r() * 9);
      const ka = k * 2.4;
      const kd = ((k * 37) % 10) / 10 * R * 0.7;
      x = Math.cos(ka) * kd + (r() - 0.5) * R * 0.16;
      z = Math.sin(ka) * kd + (r() - 0.5) * R * 0.16;
      y = R * 0.26 + r() * R * 0.08;
    }
    out.set([cx + x, cy + y, cz + z], i * 3);
  }
}

// KRAVE: one big cookie, tipped towards the viewer.
function cookie(n, r) {
  const out = new Float32Array(n * 3);
  cookieAt(out, 0, n, r, [0, 0, 0], 1.05);
  return rotate(out, 0.85, -0.3);
}

// Crumble: a stack of three cookies, each turned a little.
function cookies(n, r) {
  const out = new Float32Array(n * 3);
  const per = Math.floor(n / 3);
  [-0.42, 0, 0.42].forEach((y, k) => {
    cookieAt(out, k * per, k === 2 ? n : (k + 1) * per, r, [(k - 1) * 0.08, y, 0], 0.8);
  });
  return rotate(out, 0.45, -0.35);
}

// Stonebridge: an arch of stones over a span, the site's crest.
function arch(n, r) {
  const out = new Float32Array(n * 3);
  const stones = 13;
  const R1 = 1.25;
  const R0 = 0.82;
  for (let i = 0; i < n; i++) {
    let x;
    let y;
    const z = (r() - 0.5) * 0.4;
    if (r() < 0.78) {
      // voussoirs, with a gap between stones
      const s = Math.floor(r() * stones);
      const a = Math.PI * ((s + 0.08 + r() * 0.84) / stones);
      const rad = R0 + r() * (R1 - R0);
      x = Math.cos(a) * rad;
      y = Math.sin(a) * rad - 0.45;
    } else {
      // the deck across the base
      x = (r() - 0.5) * 2.7;
      y = -0.5 + (r() - 0.5) * 0.12;
    }
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.15, -0.4);
}

// A&A Communication: a phone, outlined edge plus screen and camera island.
function phone(n, r) {
  const out = new Float32Array(n * 3);
  const W = 1.05;
  const H = 2.15;
  const rad = 0.22;
  const T = 0.1;
  for (let i = 0; i < n; i++) {
    let x;
    let y;
    let z = (r() < 0.5 ? -1 : 1) * T * 0.5;
    const pick = r();
    if (pick < 0.5) {
      // rounded outline
      do {
        x = (r() - 0.5) * W;
        y = (r() - 0.5) * H;
      } while (Math.abs(x) > W / 2 - rad && Math.abs(y) > H / 2 - rad && Math.hypot(Math.abs(x) - (W / 2 - rad), Math.abs(y) - (H / 2 - rad)) > rad);
      const edge = r() < 0.5;
      if (edge) {
        const a = Math.atan2(y, x);
        const sx = Math.sign(Math.cos(a)) * W / 2;
        const sy = Math.sign(Math.sin(a)) * H / 2;
        if (Math.abs(Math.cos(a)) * H > Math.abs(Math.sin(a)) * W) x = sx;
        else y = sy;
        z = (r() - 0.5) * T;
      }
    } else if (pick < 0.9) {
      // the screen, a little inset
      x = (r() - 0.5) * (W - 0.12);
      y = (r() - 0.5) * (H - 0.12);
      z = T * 0.5;
    } else {
      // camera island on the back
      x = -W / 2 + 0.36 + (r() - 0.5) * 0.4;
      y = H / 2 - 0.36 + (r() - 0.5) * 0.4;
      z = -T * 0.5 - 0.05;
    }
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.12, 0.55);
}

// Elysium Scent: a perfume bottle, a faceted body, neck and cap.
function bottle(n, r) {
  const out = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const pick = r();
    let x;
    let y;
    let z;
    if (pick < 0.72) {
      // body: a square-ish column, surface only
      const w = 1.2;
      const d = 0.62;
      y = -1.05 + r() * 1.35;
      const side = r() * 2 * (w + d);
      if (side < w) [x, z] = [side - w / 2, -d / 2];
      else if (side < w + d) [x, z] = [w / 2, side - w - d / 2];
      else if (side < 2 * w + d) [x, z] = [side - w - d - w / 2, d / 2];
      else [x, z] = [-w / 2, side - 2 * w - d - d / 2];
      if (r() < 0.15) [x, y, z] = [(r() - 0.5) * w, r() < 0.5 ? -1.05 : 0.3, (r() - 0.5) * d];
    } else if (pick < 0.8) {
      // neck
      const a = r() * Math.PI * 2;
      x = Math.cos(a) * 0.14;
      z = Math.sin(a) * 0.14;
      y = 0.3 + r() * 0.2;
    } else {
      // cap: a short wide cylinder
      const a = r() * Math.PI * 2;
      const rr = r() < 0.7 ? 0.32 : Math.sqrt(r()) * 0.32;
      x = Math.cos(a) * rr;
      z = Math.sin(a) * rr;
      y = 0.5 + r() * 0.5;
    }
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.25, -0.6);
}

// Flonkertons: a room seen from the corner, floor and two walls with a desk.
function room(n, r) {
  const out = new Float32Array(n * 3);
  const S = 2;
  for (let i = 0; i < n; i++) {
    const pick = r();
    let x;
    let y;
    let z;
    if (pick < 0.34) [x, y, z] = [(r() - 0.5) * S, -S / 2, (r() - 0.5) * S];
    else if (pick < 0.6) [x, y, z] = [-S / 2, (r() - 0.5) * S, (r() - 0.5) * S];
    else if (pick < 0.86) [x, y, z] = [(r() - 0.5) * S, (r() - 0.5) * S, -S / 2];
    else {
      // desk: top and two legs
      const t = r();
      if (t < 0.7) [x, y, z] = [0.1 + (r() - 0.5) * 0.9, -0.45, 0.1 + (r() - 0.5) * 0.5];
      else [x, y, z] = [r() < 0.5 ? -0.32 : 0.52, -0.45 - r() * 0.55, 0.1 + (r() - 0.5) * 0.5];
    }
    if (pick < 0.86 && r() < 0.35) {
      // keep the edges and a grid crisp
      const g = 0.25;
      if (pick < 0.34) x = Math.round(x / g) * g;
      else if (pick < 0.6) y = Math.round(y / g) * g;
      else x = Math.round(x / g) * g;
    }
    out.set([x, y, z], i * 3);
  }
  return rotate(out, 0.55, 0.78);
}

// Island: the notch as a floating pill, expanded with a row of controls.
function pill(n, r) {
  const out = new Float32Array(n * 3);
  const W = 2.4;
  const H = 0.78;
  const rad = H / 2;
  for (let i = 0; i < n; i++) {
    let x;
    let y;
    if (r() < 0.55) {
      // outline of the capsule
      const straight = 2 * (W - 2 * rad);
      const curve = 2 * Math.PI * rad;
      const s = r() * (straight + curve);
      if (s < straight / 2) [x, y] = [-W / 2 + rad + s, rad];
      else if (s < straight) [x, y] = [-W / 2 + rad + (s - straight / 2), -rad];
      else {
        const a = ((s - straight) / curve) * Math.PI * 2;
        const cx = Math.cos(a) > 0 ? W / 2 - rad : -W / 2 + rad;
        [x, y] = [cx + Math.cos(a) * rad, Math.sin(a) * rad];
      }
    } else if (r() < 0.6) {
      // album art square on the left, bars on the right
      [x, y] = [-W / 2 + 0.28 + r() * 0.36, (r() - 0.5) * 0.36];
    } else {
      const b = Math.floor(r() * 5);
      const h = [0.12, 0.3, 0.2, 0.36, 0.16][b];
      [x, y] = [0.45 + b * 0.13 + (r() - 0.5) * 0.04, (r() - 0.5) * h];
    }
    out.set([x, y, (r() - 0.5) * 0.06], i * 3);
  }
  return rotate(out, 0.35, -0.3);
}

// Contact: the SW monogram, sampled from text drawn on a 2D canvas.
function monogram(n, r) {
  const out = new Float32Array(n * 3);
  const W = 560;
  const H = 260;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d", { willReadFrequently: true });
  g.fillStyle = "#fff";
  g.font = "900 210px Arial, Helvetica, sans-serif";
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText("SW", W / 2, H / 2 + 10);
  const data = g.getImageData(0, 0, W, H).data;
  const filled = [];
  for (let y = 0; y < H; y += 2) {
    for (let x = 0; x < W; x += 2) {
      if (data[(y * W + x) * 4 + 3] > 128) filled.push(x, y);
    }
  }
  const count = filled.length / 2;
  const scale = 2.7 / W;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(r() * count) * 2;
    out.set(
      [
        (filled[k] - W / 2 + r() * 2) * scale,
        -(filled[k + 1] - H / 2 + r() * 2) * scale,
        (r() - 0.5) * 0.3,
      ],
      i * 3
    );
  }
  return out;
}

const GENERATORS = {
  stack: [stack, 11],
  bars: [bars, 23],
  shelf: [shelf, 37],
  orb: [orb, 41],
  crescent: [crescent, 53],
  globe: [globe, 59],
  wave: [wave, 67],
  monogram: [monogram, 79],
  can: [can, 83],
  ribbon: [ribbon, 89],
  cookie: [cookie, 101],
  cookies: [cookies, 103],
  arch: [arch, 107],
  phone: [phone, 109],
  bottle: [bottle, 113],
  room: [room, 127],
  pill: [pill, 131],
};

// Each shape is built the first time a section asks for it, then kept, so the
// first frame only pays for the shapes on screen. Unknown names read as undefined.
export function buildShapes(n) {
  const cache = {};
  const shapes = {};
  for (const [name, [make, seed]] of Object.entries(GENERATORS)) {
    Object.defineProperty(shapes, name, {
      enumerable: true,
      get: () => (cache[name] ??= make(n, rng(seed))),
    });
  }
  return shapes;
}

// Per-particle randoms: x = morph delay, y = phase, z = size.
export function buildRandoms(n) {
  const r = rng(97);
  const out = new Float32Array(n * 3);
  for (let i = 0; i < out.length; i++) out[i] = r();
  return out;
}
