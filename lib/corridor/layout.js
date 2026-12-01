// Where every tile instance sits in each of the home page's 3D views. Pure
// maths, no three.js, so it runs in tests.
//
// The corridor's walls are tiled solid, so there are far more instances than
// frames: each project's stretch repeats its own frames across its four faces.
// The same instances are then laid out as a sphere and a spiral, so switching
// views morphs one set of tiles from shape to shape.
//
// Per instance: position (x, y, z), rotation (x = pitch, y = yaw, z = roll,
// applied Y, then X, then Z) and a uniform scale. An unrotated tile is a
// 1.6 x 1 plane facing +z.

const W = 1.6;
const H = 1;

export const tunnelLength = (projectCount, depthPerProject = 9) => projectCount * depthPerProject;

export function buildInstances(tiles, { half = 1.6, depthPerProject = 9 } = {}) {
  const slugs = [...new Set(tiles.map((t) => t.slug))];
  const frames = slugs.map((s) => tiles.map((t, i) => (t.slug === s ? i : -1)).filter((i) => i >= 0));

  // The four faces of one project's stretch, as slots: where a tile sits on the
  // face (a = across the face, d = along the corridor, both 0..1) and how the
  // face is turned.
  const wallCols = Math.max(1, Math.floor(depthPerProject / (W + 0.12)));
  const flatRows = Math.max(1, Math.floor(depthPerProject / (H + 0.08)));
  const wallRows = 3;
  const flatCols = 2;
  const fit = Math.min(1, (half * 2 - 0.08) / (flatCols * W)); // floor/ceiling tiles shrink to fit across
  const slots = [];
  for (const side of [-1, 1]) {
    for (let r = 0; r < wallRows; r++)
      for (let c = 0; c < wallCols; c++)
        slots.push({ face: side < 0 ? 0 : 1, x: side * half, y: (r - (wallRows - 1) / 2) * (H + 0.06), d: (c + 0.5) / wallCols, rot: [0, side < 0 ? Math.PI / 2 : -Math.PI / 2, 0], scale: 1 });
  }
  for (const side of [-1, 1]) {
    for (let r = 0; r < flatRows; r++)
      for (let c = 0; c < flatCols; c++)
        slots.push({ face: side < 0 ? 2 : 3, x: (c - (flatCols - 1) / 2) * W * fit, y: side * half, d: (r + 0.5) / flatRows, rot: [side < 0 ? -Math.PI / 2 : Math.PI / 2, 0, 0], scale: fit });
  }

  const count = slugs.length * slots.length;
  const tile = new Int32Array(count);
  const seg = new Float32Array(count);
  const tunnel = { pos: new Float32Array(count * 3), rot: new Float32Array(count * 3), scale: new Float32Array(count) };
  let i = 0;
  slugs.forEach((_, s) => {
    const mine = frames[s];
    slots.forEach((slot, k) => {
      // neighbours on a face, and the same spot on facing walls, show different frames
      tile[i] = mine[(k * 3 + slot.face) % mine.length];
      seg[i] = s;
      tunnel.pos.set([slot.x, slot.y, -(s + slot.d) * depthPerProject], i * 3);
      tunnel.rot.set(slot.rot, i * 3);
      tunnel.scale[i] = slot.scale;
      i++;
    });
  });

  return { count, tile, seg, tunnel, sphere: sphere(count), spiral: spiral(count) };
}

// Every instance on the inside of a sphere, evenly spread, facing the centre.
function sphere(count) {
  const radius = Math.sqrt((count * W * H * 1.35) / (4 * Math.PI));
  const pos = new Float32Array(count * 3);
  const rot = new Float32Array(count * 3);
  const scale = new Float32Array(count).fill(1);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < count; i++) {
    const y = 0.94 - (i / Math.max(1, count - 1)) * 1.88; // stay clear of the poles
    const r = Math.sqrt(1 - y * y);
    const a = i * golden;
    const p = [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius];
    pos.set(p, i * 3);
    rot.set([Math.asin(p[1] / radius), Math.atan2(-p[0], -p[2]), 0], i * 3);
  }
  return { pos, rot, scale, radius };
}

// A tall helix around the vertical axis, tiles facing outwards.
function spiral(count, { radius = 6, perTurn = 24, pitch = 0.07 } = {}) {
  const pos = new Float32Array(count * 3);
  const rot = new Float32Array(count * 3);
  const scale = new Float32Array(count).fill(0.92);
  for (let i = 0; i < count; i++) {
    const a = (i / perTurn) * Math.PI * 2;
    pos.set([Math.sin(a) * radius, (count / 2 - i) * pitch, Math.cos(a) * radius], i * 3);
    rot.set([0, a, 0], i * 3);
  }
  return { pos, rot, scale, height: count * pitch };
}
