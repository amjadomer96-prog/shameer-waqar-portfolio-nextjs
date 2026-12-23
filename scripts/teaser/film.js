// One project as an eight second product film: a single camera move that never
// cuts. It starts close on the screen, pulls back to show the machine and the
// name in solid letters, the project's screens fly out of the display and back
// in, and the camera returns to the glass, where it began.
//
// Every frame is a pure function of time, averaged from many slightly different
// ones: that gives real motion blur, depth of field and soft shadows.
// window.setup(data) builds it, window.seek(t) draws the frame at t seconds.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { makeLaptop } from "/components/gl/laptop.js";
import { contact, device } from "/components/gl/desk.js";
import { studio } from "/components/gl/studio.js";

const LOOP = 8;
const SHUTTER = 0.5 / 24;
const [W, H] = [1440, 900];
const V = (x, y, z) => new THREE.Vector3(x, y, z);
const clamp = (x) => Math.min(1, Math.max(0, x));
const between = (a, b, x) => clamp((x - a) / (b - a));
const inOut = (x) => (x < 0.5 ? 8 * x ** 4 : 1 - (-2 * x + 2) ** 4 / 2);
const out = (x) => 1 - (1 - x) ** 4;
const back = (x) => 1 + 2.2 * (x - 1) ** 3 + 1.2 * (x - 1) ** 2; // lands a little past, then settles
const wave = (t, k = 1, off = 0) => Math.sin((t / LOOP) * Math.PI * 2 * k + off); // same at 0 and at LOOP

// The three ways round the machine: azimuth and height, at the start and end.
const MOVES = [
  { from: [-0.62, 0.95], to: [0.42, 0.72], near: 0.62 },
  { from: [0.66, 0.6], to: [-0.4, 0.9], near: -0.62 },
  { from: [-0.34, 1.5], to: [0.56, 0.62], near: 0.5 },
];

const canvas = document.getElementById("film");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true, powerPreference: "high-performance" });
renderer.setSize(W, H, false);
const load = async (src) => {
  const t = await new THREE.TextureLoader().loadAsync(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};

// name -> a group of solid letters standing on the floor, each on its own hinge
function lettering(font, name, wide, tall, material) {
  const unit = Math.min(tall / font.cap, wide / [...name].reduce((n, c) => n + font.glyphs[c][0] * 0.975, 0));
  const line = new THREE.Group();
  let x = 0;
  for (const c of name) {
    const [advance, d] = font.glyphs[c];
    if (d) {
      const shapes = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`).paths.flatMap((p) => p.toShapes());
      const geometry = new THREE.ExtrudeGeometry(shapes, { depth: 0.075 / unit, bevelEnabled: true, bevelSize: 5, bevelThickness: 0.005 / unit, bevelSegments: 4, curveSegments: 16 });
      geometry.scale(unit, unit, 1 * unit);
      const letter = new THREE.Mesh(geometry, material);
      letter.castShadow = letter.receiveShadow = true;
      letter.position.x = x * unit;
      line.add(letter);
    }
    x += advance * 0.975; // set a touch tighter than the font's own spacing
  }
  // tails (g, p, y) touch the floor rather than sink through it
  const low = Math.min(...line.children.map((l) => (l.geometry.computeBoundingBox(), l.geometry.boundingBox.min.y)));
  line.children.forEach((l) => l.position.set(l.position.x - (x * unit) / 2, -low, 0));
  return line;
}

let film;
window.setup = async ({ name, accent, variant, machine, face, stills, rec, samples = 36 }) => {
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.02, 60);
  studio(scene, renderer, 0.62, true);
  renderer.shadowMap.autoUpdate = true;
  renderer.toneMapping = THREE.NoToneMapping; // done once, on the finished average

  // a room in the project's colour, floor curving up into wall
  const colour = new THREE.Color(accent);
  const hsl = colour.getHSL({});
  colour.setHSL(hsl.h, Math.min(hsl.s, 0.74), Math.min(0.56, hsl.l * 0.86));
  const light = 0.2126 * colour.r + 0.7152 * colour.g + 0.0722 * colour.b > 0.38;
  const side = [[7, 0], [-1.6, 0]];
  for (let i = 1; i <= 24; i++) side.push([-1.6 - Math.sin((i / 24) * Math.PI / 2) * 2, 2 - Math.cos((i / 24) * Math.PI / 2) * 2]);
  side.push([-3.6, 12]);
  const cove = new THREE.PlaneGeometry(40, 1, 1, side.length - 1);
  const pos = cove.attributes.position;
  for (let i = 0; i < pos.count; i++) pos.setXYZ(i, i % 2 ? 20 : -20, side[i >> 1][1], side[i >> 1][0]);
  cove.computeVertexNormals();
  const room = new THREE.Mesh(cove, new THREE.MeshStandardMaterial({ color: colour, roughness: 0.62, side: THREE.DoubleSide, envMapIntensity: 0.55 }));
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
  scene.add(key, key.target, new THREE.HemisphereLight("#ffffff", colour, 0.5));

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
    const it = phone
      ? device(0.44, 0.918, first, { r: 0.072, bezel: 0.013, lean: 0.14, frame: "#8b8794" })
      : device(1.36, 0.87, first, { r: 0.03, bezel: 0.02, lean: 0.1, frame: "#b9bdc0", wide: true });
    stand.add(it);
    it.traverse((o) => o.material?.map === first && (screen = o));
    size = phone ? 0.62 : 1.32;
  }
  if (machine === "monitor") stand.position.z = -0.35;
  scene.add(stand);
  scene.updateMatrixWorld(true);
  screen.geometry.computeBoundingBox();
  middle = screen.localToWorld(screen.geometry.boundingBox.getCenter(V(0, 0, 0)));
  facing = V(0, 0, 1).transformDirection(screen.matrixWorld);
  screen.material.color.setScalar(1.06);

  // its name, in solid letters on the floor in front
  const font = await (await fetch("/scripts/teaser/glyphs.json")).json();
  const paint = new THREE.MeshPhysicalMaterial({ color: light ? "#121916" : "#f4f0e4", roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.2 });
  // dark faces keep their shape by having sides in the room's own colour
  const sides = light ? new THREE.MeshStandardMaterial({ color: colour.clone().multiplyScalar(0.62), roughness: 0.5 }) : paint;
  const word = lettering(font, name, machine === "phone" ? 1.5 : 2.0, machine === "monitor" ? 0.19 : 0.25, [paint, sides]);
  word.position.z = machine === "laptop" ? 0.86 : machine === "monitor" ? 0.72 : 0.5;
  scene.add(word);

  // its screens, as thin boards that live inside the display until called
  const boards = (frames.length ? pictures.slice(1) : pictures).slice(0, 6).map((map, i) => {
    const ratio = map.image.width / map.image.height;
    const h = ratio < 1 ? 0.74 : 0.58;
    const w = h * ratio;
    const board = new THREE.Group();
    const body = new THREE.Mesh(new RoundedBoxGeometry(w + 0.012, h + 0.012, 0.014, 4, 0.006), new THREE.MeshStandardMaterial({ color: "#f3f1ea", roughness: 0.5 }));
    body.castShadow = true;
    const print = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map, color: "#ececec" }));
    print.position.z = 0.0076;
    board.add(body, print);
    scene.add(board);
    const s = i % 2 ? 1 : -1;
    const row = i >> 1; // two beside the machine, four in a curve above it
    const tall = ratio < 1;
    const to = tall ? [V(s * 0.62, 0.62, 0), V(s * 1.18, 0.66, 0.2), V(s * 1.7, 0.72, 0.5)][row] : [V(s * 1.28, 0.5, 0.12), V(s * 0.5, 1.3, -0.5), V(s * 1.46, 1.22, -0.26)][row];
    return { board, to, turn: -s * (tall ? [0.12, 0.28, 0.46] : [0.4, 0.1, 0.36])[row], late: row * 0.09 + (i % 2) * 0.05 };
  });

  const move = MOVES[variant % MOVES.length];
  const right = V(0, 1, 0).cross(facing).normalize();
  const up = facing.clone().cross(right);
  const aim = V(0, 0, 0);
  const eye = V(0, 0, 0);
  const wideAt = V(0, machine === "phone" ? 0.47 : 0.38, 0.15);

  const pose = (t, now) => {
    // the camera: near the glass (which only drifts), and out in the room
    const far = inOut(between(0.75, 2.5, t)) * (1 - inOut(between(6.35, 7.95, t)));
    const nearAt = middle.clone().addScaledVector(right, size * (0.13 * wave(t, 1, 0.4))).addScaledVector(up, size * 0.07 * wave(t, 1, 1.9));
    const nearEye = nearAt.clone().addScaledVector(facing, size * 0.5).addScaledVector(right, size * (move.near * 0.72 + 0.05 * wave(t, 1, 1))).addScaledVector(up, size * 0.16);
    const go = between(1, 7.4, t);
    const a = move.from[0] + (move.to[0] - move.from[0]) * (go * go * (3 - 2 * go));
    const y = move.from[1] + (move.to[1] - move.from[1]) * go;
    const open = inOut(between(4.1, 5.1, t)) * (1 - inOut(between(6.0, 7.0, t)));
    const d = ({ phone: 2.75, monitor: 2.95, laptop: 3.35 }[machine]) + open * 1.05;
    const farEye = V(Math.sin(a) * d, wideAt.y + y * 0.8, wideAt.z + Math.cos(a) * d);
    aim.lerpVectors(nearAt, wideAt.clone().setY(wideAt.y + open * 0.27), far);
    // swing out rather than along a straight line
    eye.lerpVectors(nearEye, farEye, far);
    eye.y += Math.sin(far * Math.PI) * 0.12;
    camera.fov = 34 - far * 4;

    if (frames.length) {
      // the recording runs through the film and is back on its first frame at the end
      const f = frames[Math.floor(clamp((now - 0.2) / 7) * (frames.length - 1))];
      const shown = now > 7.2 || now < 0.2 ? first : f;
      if (screen.material.map !== shown) screen.material.map = shown;
    }
    word.children.forEach((l, i) => {
      const k = between(1.45 + i * 0.045, 2.15 + i * 0.045, t);
      const gone = between(6.75, 7.2, t);
      l.visible = k > 0 && gone < 1;
      l.rotation.x = (-Math.PI / 2) * (1 - back(k)) - gone * gone * (Math.PI / 2);
    });
    boards.forEach(({ board, to, turn, late }) => {
      const k = out(between(4.05 + late, 5.0 + late, t)) * (1 - inOut(between(6.0 + late * 0.5, 6.85 + late * 0.5, t)));
      board.visible = k > 0.004;
      const start = middle.clone().addScaledVector(facing, 0.02 + 0.5 * Math.sin(k * Math.PI));
      board.position.lerpVectors(start, to, k);
      board.position.y += Math.sin(t * 1.4 + late * 30) * 0.012 * k;
      board.rotation.set(-0.06 * k - (1 - k) * 0.3, turn * k, 0);
      board.scale.setScalar(0.12 + 0.88 * k);
    });
    return far;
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
      const far = pose((t + ((i + 0.5) / samples - 0.5) * SHUTTER + LOOP) % LOOP, t);
      const r = Math.sqrt((i + 0.5) / samples);
      const [dx, dy] = [Math.cos(i * golden) * r, Math.sin(i * golden) * r];
      // the lens: move it a little, keep looking at the same point
      camera.position.copy(eye);
      camera.lookAt(aim);
      camera.updateMatrixWorld();
      const lens = size * 0.012 * (1 - far) + 0.009 * far;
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
