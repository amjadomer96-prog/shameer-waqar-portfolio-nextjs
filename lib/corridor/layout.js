// Where every tile sits in each of the home page's 3D views. Pure maths, no
// three.js, so it runs in tests. Each layout returns, per tile, a position
// (x, y, z) and a rotation (x = pitch, y = yaw, z = roll; applied Y, then X,
// then Z). An unrotated tile is a 1.6 x 1 plane facing +z.

const order = (tiles) => [...new Set(tiles.map((t) => t.slug))];

export const tunnelLength = (projectCount, depthPerProject = 9) => projectCount * depthPerProject;

// The corridor: each project owns a stretch of depth, its tiles going round
// the four inner faces (left, right, floor, ceiling), all facing inwards.
export function tunnelLayout(tiles, { half = 1.6, depthPerProject = 9 } = {}) {
  const n = tiles.length;
  const pos = new Float32Array(n * 3);
  const rot = new Float32Array(n * 3);
  const seg = new Float32Array(n);
  const slugs = order(tiles);
  const FACES = [
    { at: (o) => [-half, o, 0], rot: [0, Math.PI / 2, 0] }, // left wall
    { at: (o) => [half, -o, 0], rot: [0, -Math.PI / 2, 0] }, // right wall
    { at: (o) => [o, -half, 0], rot: [-Math.PI / 2, 0, 0] }, // floor
    { at: (o) => [-o, half, 0], rot: [Math.PI / 2, 0, 0] }, // ceiling
  ];
  slugs.forEach((slug, s) => {
    const mine = tiles.map((t, i) => (t.slug === slug ? i : -1)).filter((i) => i >= 0);
    const rows = Math.ceil(mine.length / FACES.length);
    const step = depthPerProject / rows;
    mine.forEach((i, k) => {
      const face = FACES[k % FACES.length];
      const row = Math.floor(k / FACES.length);
      // stagger across the face so the walls read as a collage, not a grid
      const offset = (row % 2 === 0 ? 1 : -1) * 0.55;
      const [x, y] = face.at(offset);
      const z = -(s * depthPerProject + (row + 0.5) * step);
      pos.set([x, y, z], i * 3);
      rot.set(face.rot, i * 3);
      seg[i] = s;
    });
  });
  return { pos, rot, seg };
}

// Every tile on the inside of a sphere, evenly spread, facing the centre.
export function sphereLayout(tiles, { radius = 6 } = {}) {
  const n = tiles.length;
  const pos = new Float32Array(n * 3);
  const rot = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    // keep away from the poles, where tiles would crowd and spin
    const y = 0.82 - (i / Math.max(1, n - 1)) * 1.64;
    const r = Math.sqrt(1 - y * y);
    const a = i * golden;
    const p = [Math.cos(a) * r * radius, y * radius, Math.sin(a) * r * radius];
    pos.set(p, i * 3);
    // normal must point at the centre: n = -p / radius
    rot.set([Math.asin(p[1] / radius), Math.atan2(-p[0], -p[2]), 0], i * 3);
  }
  return { pos, rot };
}

// A helix around the vertical axis, tiles facing outwards.
export function spiralLayout(tiles, { radius = 3.2, pitch = 0.42, perTurn = 14 } = {}) {
  const n = tiles.length;
  const pos = new Float32Array(n * 3);
  const rot = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const a = (i / perTurn) * Math.PI * 2;
    pos.set([Math.sin(a) * radius, (i - n / 2) * pitch, Math.cos(a) * radius], i * 3);
    rot.set([0, a, 0], i * 3);
  }
  return { pos, rot };
}
