// One project as an eight second product film: a single camera move that never
// cuts and never backs away from the machine. The screen, or the machine it is
// on, fills the frame from the first moment to the last, in one dark studio
// that is the same for every project.
//
// Every frame is a pure function of time, averaged from many slightly different
// ones: that gives real motion blur, depth of field and soft shadows.
// window.setup(data) builds it, window.seek(t) draws the frame at t seconds.
import * as THREE from "three";
import { makeLaptop } from "/components/gl/laptop.js";
import { contact, device } from "/components/gl/desk.js";
import { studio } from "/components/gl/studio.js";

const LOOP = 8;
const SHUTTER = 0.5 / 24;
const [W, H] = [1440, 900];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x) => Math.min(1, Math.max(0, x));

// Where the camera is, round the clock: [seconds, sideways angle, height angle,
// how much of the screen's width the frame holds, aim across, aim up, roll].
// Angles in radians, aim in screen widths. The last leads back to the first.
const MOVES = [
  [[0, -0.52, 0.1, 0.86, -0.1, 0.03, -0.05], [2.1, -0.1, 0.05, 0.8, 0.04, 0.05, 0], [4.1, 0.42, 0.2, 1.22, 0, -0.1, 0.02], [6.1, 0.5, -0.02, 0.84, 0.1, 0.02, 0.05]],
  [[0, 0.5, 0.06, 0.84, 0.1, 0.02, 0.05], [2.1, 0.3, 0.3, 1.2, 0, -0.12, 0], [4.1, -0.34, 0.16, 1.14, 0, -0.08, -0.02], [6.1, -0.16, 0.02, 0.8, -0.05, 0.05, 0]],
  [[0, 0, 0.02, 0.82, 0, 0.04, 0], [2.1, -0.5, 0.08, 0.88, -0.09, 0.02, -0.05], [4.1, -0.28, 0.26, 1.24, 0, -0.12, 0], [6.1, 0.4, 0.1, 0.92, 0.07, 0, 0.04]],
];
// smooth through every stop, a little slower at each
function along(keys, t) {
  const n = keys.length;
  const i = keys.findLastIndex((k) => k[0] <= t);
  const get = (j) => keys[(j + n) % n];
  const [a, b, c, d] = [get(i - 1), get(i), get(i + 1), get(i + 2)];
  const span = (i + 1 < n ? c[0] : LOOP) - b[0];
  const x = (t - b[0]) / span;
  const u = x + 0.55 * (x * x * (3 - 2 * x) - x);
  return b.map((_, k) => 0.5 * (2 * b[k] + (c[k] - a[k]) * u + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * u * u + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * u ** 3)).slice(1);
}

const canvas = document.getElementById("film");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setSize(W, H, false);
const load = async (src) => {
  const t = await new THREE.TextureLoader().loadAsync(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

let film;
window.setup = async ({ variant, machine, face, stills, rec, samples = 26 }) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.02, 60);
  studio(scene, renderer, 0.62, true);
  renderer.shadowMap.autoUpdate = true;
  renderer.toneMapping = THREE.NoToneMapping; // done once, on the finished average

  // a dark studio, floor curving up into wall
  const side = [[7, 0], [-1.6, 0]];
  for (let i = 1; i <= 24; i++) side.push([-1.6 - Math.sin((i / 24) * Math.PI / 2) * 2, 2 - Math.cos((i / 24) * Math.PI / 2) * 2]);
  side.push([-3.6, 12]);
  const cove = new THREE.PlaneGeometry(40, 1, 1, side.length - 1);
  const pos = cove.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, i % 2 ? 20 : -20, side[i >> 1][1], side[i >> 1][0]);
  cove.computeVertexNormals();
  const room = new THREE.Mesh(cove, new THREE.MeshStandardMaterial({ color: "#1b1f20", roughness: 0.42, side: THREE.DoubleSide, envMapIntensity: 0.5 }));
  room.receiveShadow = true;
  scene.add(room);
  const key = new THREE.SpotLight("#fff3e4", 125, 16, 0.62, 1);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  key.shadow.camera.near = 2;
  key.shadow.camera.far = 12;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.01;
  key.target.position.set(0, 0.35, 0.2);
  const keyAt = V(variant === 1 ? 3 : -3, 4.6, 3.2);
  scene.add(key, key.target, new THREE.HemisphereLight("#dfe8ec", "#14181a", 0.7));

  // the machine, playing the recording
  const pictures = await Promise.all(stills.map(load));
  const frames = await Promise.all(rec.map(load));
  const first = face ? await load(face) : pictures[0];
  const stand = new THREE.Group();
  let screen;
  let size;
  let middle;
  let facing;
  if (machine === "laptop") {
    const laptop = makeLaptop(first);
    laptop.type(0, 0);
    laptop.shine.material.opacity = 1;
    laptop.root.rotation.y = Math.PI;
    laptop.root.position.z = -0.42;
    const shade = contact(1.36, 0.94, 0, 0.04, 0.1, 0.8);
    stand.add(laptop.root, shade);
    screen = laptop.screen;
    size = 1.29;
  } else {
    const phone = machine === "phone";
    // one phone is a sliver of a wide frame: show a row of them
    for (const i of phone ? [0, -1, 1, -2, 2] : [0]) {
      const map = i ? pictures[{ "-1": 1, 1: 2, "-2": 3, 2: 1 }[i]] : first;
      const it = phone
        ? device(0.44, 0.918, map, { r: 0.072, bezel: 0.013, lean: 0.14, frame: "#8b8794" })
        : device(1.36, 0.87, map, { r: 0.03, bezel: 0.02, lean: 0.1, frame: "#b9bdc0", wide: true });
      it.position.set(i * 0.5, 0, -Math.abs(i) * 0.05);
      stand.add(it);
      it.traverse((o) => o.material?.map === map && (o.material.color.setScalar(1.06), i || (screen = o)));
    }
    size = phone ? 1.12 : 1.32;
  }
  if (machine === "monitor") stand.position.z = -0.35;
  scene.add(stand);
  scene.updateMatrixWorld(true);
  screen.geometry.computeBoundingBox();
  middle = screen.localToWorld(screen.geometry.boundingBox.getCenter(V(0, 0, 0)));
  facing = V(0, 0, 1).transformDirection(screen.matrixWorld);
  screen.material.color.setScalar(1.06);

  const move = MOVES[variant % MOVES.length];
  const right = V(0, 1, 0).cross(facing).normalize();
  const up = facing.clone().cross(right);
  const aim = V(0, 0, 0);
  const eye = V(0, 0, 0);

  const pose = (t, now) => {
    const [side, high, span, across, above, roll] = along(move, t);
    // far enough back for `span` screen widths to fit across the frame
    const d = (size * span) / (2 * Math.tan((camera.fov * Math.PI) / 360) * (W / H));
    aim.copy(middle).addScaledVector(right, size * across).addScaledVector(up, size * above);
    eye.copy(aim)
      .addScaledVector(facing, d * Math.cos(side) * Math.cos(high))
      .addScaledVector(right, d * Math.sin(side) * Math.cos(high))
      .addScaledVector(up, d * Math.sin(high));
    camera.up.set(Math.sin(roll), Math.cos(roll), 0);
    if (frames.length) {
      // the recording runs through the film and is back on its first frame at the end
      const f = frames[Math.floor(clamp((now - 0.2) / 7) * (frames.length - 1))];
      const shown = now > 7.2 || now < 0.2 ? first : f;
      if (screen.material.map !== shown) screen.material.map = shown;
    }
  };

  // averaging: every sample is added to a float buffer, then graded once
  const type = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const one = new THREE.WebGLRenderTarget(W, H, { ...type, samples: 4 });
  const sum = new THREE.WebGLRenderTarget(W, H, { ...type, type: THREE.FloatType, depthBuffer: false });
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = (material) => {
    const s = new THREE.Scene();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), material);
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const vertexShader = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }";
  const add = quad(new THREE.ShaderMaterial({ uniforms: { map: { value: one.texture }, k: { value: 1 / samples } }, vertexShader, fragmentShader: "uniform sampler2D map; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * k, 1.0); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, depthTest: false, depthWrite: false }));
  const grade = quad(new THREE.ShaderMaterial({
    uniforms: { map: { value: sum.texture } },
    vertexShader,
    fragmentShader: `uniform sampler2D map; varying vec2 vUv;
      void main(){
        vec3 c = texture2D(map, vUv).rgb;
        vec2 q = vUv - 0.5;
        c *= 1.04 - 0.5 * dot(q, q);
        gl_FragColor = vec4(c, 1.0);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }`,
  }));
  const golden = Math.PI * (3 - Math.sqrt(5));
  film = (t) => {
    renderer.autoClear = true;
    renderer.setRenderTarget(sum);
    renderer.setClearColor("#000", 1);
    renderer.clear();
    for (let i = 0; i < samples; i++) {
      pose((t + ((i + 0.5) / samples - 0.5) * SHUTTER + LOOP) % LOOP, t);
      const r = Math.sqrt((i + 0.5) / samples);
      const [dx, dy] = [Math.cos(i * golden) * r, Math.sin(i * golden) * r];
      // the lens: move it a little, keep looking at the same point
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.updateMatrixWorld();
      const lens = 0.009;
      camera.position.addScaledVector(V(1, 0, 0).transformDirection(camera.matrixWorld), dx * lens).addScaledVector(V(0, 1, 0).transformDirection(camera.matrixWorld), dy * lens);
      camera.lookAt(aim);
      // and by less than a pixel, for clean edges
      camera.setViewOffset(W, H, ((i * 0.618) % 1) - 0.5, ((i * 0.382) % 1) - 0.5, W, H);
      // a lamp the size of a window
      key.position.set(keyAt.x + dy * 0.55, keyAt.y + dx * 0.35, keyAt.z - dx * 0.5);
      renderer.setRenderTarget(one);
      renderer.autoClear = true;
      renderer.render(scene, camera);
      renderer.setRenderTarget(sum);
      renderer.autoClear = false;
      renderer.render(add, flat);
    }
    renderer.setRenderTarget(null);
    renderer.toneMapping = THREE.NeutralToneMapping;
    renderer.render(grade, flat);
    renderer.toneMapping = THREE.NoToneMapping;
  };
  film(0);
};
window.seek = (t) => film(t);
window.ready = true;
