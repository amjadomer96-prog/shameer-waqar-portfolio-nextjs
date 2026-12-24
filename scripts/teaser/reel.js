// The showreel: every project on a turning wheel of cards. It opens on rings of
// work that fill the frame, drops to the rim of the wheel, stops at each project
// while its film plays, then climbs back out to where it began.
// window.setup(data) builds it; window.seek(values) draws one frame from the
// values of the Theatre.js sheet (lib/theatre/reel.json) read by reel.mjs.
import * as THREE from "three";

const [W, H] = [1440, 900];
const canvas = document.getElementById("film");
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
const loader = new THREE.TextureLoader();
const load = async (src) => {
  const t = await loader.loadAsync(src);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 16;
  return t;
};
const card = `
  uniform sampler2D map; uniform float shade; varying vec2 vUv;
  void main() {
    vec2 q = abs((vUv - 0.5) * vec2(1.6, 1.0)) - vec2(0.8, 0.5) + 0.035;
    float d = length(max(q, 0.0)) - 0.035;
    float w = fwidth(d);
    gl_FragColor = vec4(texture2D(map, vUv).rgb * shade, 1.0 - smoothstep(-w, w, d));
  }`;

let film;
window.setup = async ({ stills, films, back, samples = 14 }) => {
  const N = stills.length;
  const step = (Math.PI * 2) / N;
  const R = 1.74 / step; // one card and a small gap per step
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(30, W / H, 0.1, 200);
  const pictures = await Promise.all(stills.map(load));
  const plane = new THREE.PlaneGeometry(1.6, 1);
  const vertexShader = "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }";
  // as many cards as fit side by side at that distance
  const ring = (far, way) => [Math.floor((Math.PI * 2 * (R * far - 0.5)) / 1.66), R * far, 1, way];
  // rings: how many cards, how far out, their size, which way they turn
  const rings = [[N, R, 1, 1], ring(0.67, -1), ring(1.33, -1), ring(1.65, 1), [1, 0, 1.3, -1]].map(([count, radius, size, way], k) => {
    const group = new THREE.Group();
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(plane, new THREE.ShaderMaterial({ uniforms: { map: { value: pictures[(i * [1, 5, 7, 3, 1][k] + k * 3) % N] }, shade: { value: 1 } }, vertexShader, fragmentShader: card, transparent: true }));
      const a = (i / count) * Math.PI * 2;
      m.position.set(Math.sin(a) * radius, Math.cos(a) * radius, 0);
      m.rotation.z = -a;
      m.scale.setScalar(size);
      group.add(m);
    }
    scene.add(group);
    return { group, way, k };
  });
  const wheel = rings[0].group;

  // each project's film, as pictures, held only while it is near
  const reel = new Map();
  const want = async (i) => {
    if (!reel.has(i)) reel.set(i, Promise.all(films[i].map(load)));
    return reel.get(i);
  };

  const type = { type: THREE.HalfFloatType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter };
  const one = new THREE.WebGLRenderTarget(W, H, { ...type, samples: 4 });
  const sum = new THREE.WebGLRenderTarget(W, H, { ...type, type: THREE.FloatType, depthBuffer: false });
  const flat = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const quad = (o) => {
    const s = new THREE.Scene();
    const m = new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({ vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }", depthTest: false, depthWrite: false, ...o }));
    m.frustumCulled = false;
    s.add(m);
    return s;
  };
  const add = quad({ uniforms: { map: { value: one.texture }, k: { value: 1 / samples } }, fragmentShader: "uniform sampler2D map; uniform float k; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb * k, 1.0); }", blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor });
  const last = quad({ uniforms: { map: { value: sum.texture } }, fragmentShader: "uniform sampler2D map; varying vec2 vUv; void main(){ gl_FragColor = vec4(texture2D(map, vUv).rgb, 1.0);\n#include <colorspace_fragment>\n}" });

  // values: one { turn, out, roll } per sample across the shutter; clip: how far
  // into its film each card is
  film = async (values, clip) => {
    const at = Math.round(values[0].turn);
    for (const [i, f] of clip) {
      const pics = await want(i);
      wheel.children[i].material.uniforms.map.value = pics[Math.min(pics.length - 1, f)];
    }
    for (const [i, pics] of reel) {
      if (clip.some(([j]) => j === i)) continue;
      reel.delete(i);
      (await pics).forEach((t) => t.dispose());
      wheel.children[i].material.uniforms.map.value = pictures[i];
    }
    renderer.autoClear = true;
    renderer.setRenderTarget(sum);
    renderer.setClearColor("#000", 1);
    renderer.clear();
    values.forEach(({ turn, out, roll }, s) => {
      wheel.rotation.z = turn * step;
      for (const { group, way, k } of rings) if (k) (group.rotation.z = way * turn * step + k), (group.visible = out > 0.02);
      // the card at the top is the one being shown: the rest are a little darker
      wheel.children.forEach((m, i) => {
        const off = Math.abs(((i - turn + N * 1.5) % N) - N / 2);
        m.material.uniforms.shade.value = 1 - 0.42 * Math.min(1, off) * (1 - out);
      });
      // from the rim, where one card fills the frame, out to every ring; the
      // view leaves the rim only as fast as it widens, so it never looks at nothing
      const [near, far] = [1.5, R * 3.1];
      const wide = near * Math.exp(out * Math.log(far / near));
      camera.position.set(0, (R * (far - wide)) / (far - near), wide / 2 / (Math.tan(Math.PI / 12) * (W / H)));
      camera.rotation.z = roll;
      camera.setViewOffset(W, H, ((s * 0.618) % 1) - 0.5, ((s * 0.382) % 1) - 0.5, W, H);
      renderer.setRenderTarget(one);
      renderer.setClearColor(back, 1);
      renderer.autoClear = true;
      renderer.render(scene, camera);
      renderer.setRenderTarget(sum);
      renderer.autoClear = false;
      renderer.render(add, flat);
    });
    renderer.setRenderTarget(null);
    renderer.render(last, flat);
    return at;
  };
};
window.seek = (values, clip) => film(values, clip);
window.ready = true;
