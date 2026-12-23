import * as THREE from "three";
import { startStage } from "./stage";
import { GLYPHS, glyphAtlas } from "./glyphs";
import { BG } from "./laptop";

const PLACES = { Karachi: [24.9, 67], UK: [54, -2], Europe: [48, 14], USA: [39, -98], Canada: [57, -108], Australia: [-25, 134] };
const on = (lat, lon, r = 1) => {
  const a = (lat * Math.PI) / 180;
  const o = (lon * Math.PI) / 180;
  return new THREE.Vector3(Math.cos(a) * Math.sin(o) * r, Math.sin(a) * r, Math.cos(a) * Math.cos(o) * r);
};
// the view travels: [progress, lat, lon, distance]
const ROUTE = [[0, 22, 64, 2.3], [0.14, 24, 58, 3.1], [0.36, 40, 12, 3.7], [0.62, 40, -82, 3.7], [0.92, -8, -222, 3.7], [1, -8, -226, 3.8]];

const smooth = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)));
  return t * t * (3 - 2 * t);
};

// The world, written in code: a character for every patch of land, and a line
// from Karachi to each place, drawn as the globe turns to it. Land outlines are
// Natural Earth's (public domain), as a small mask in /images/land.png.
export default function world(canvas, { section }) {
  return startStage(canvas, ({ scene, camera, renderer }) => {
    renderer.setClearColor(BG, 1);
    const glyphs = glyphAtlas();
    const mint = new THREE.Color("#7fe0b0");
    const warm = new THREE.Color("#ff8a4c");
    const uTime = { value: 0 };
    const mask = new Image();
    mask.src = "/images/land.png";
    let dead = false;
    mask.decode().then(() => {
      if (dead) return;
      const c = document.createElement("canvas");
      c.width = 360;
      c.height = 180;
      const g = c.getContext("2d", { willReadFrequently: true });
      g.drawImage(mask, 0, 0);
      const px = g.getImageData(0, 0, 360, 180).data;
      const at = [];
      const N = 15000;
      for (let i = 0; i < N; i++) {
        // evenly spread points; keep the ones on land
        const y = 1 - ((i + 0.5) / N) * 2;
        const a = i * 2.399963;
        const r = Math.sqrt(1 - y * y);
        const x = Math.sin(a) * r;
        const z = Math.cos(a) * r;
        const lon = (Math.atan2(x, z) * 180) / Math.PI;
        const lat = (Math.asin(y) * 180) / Math.PI;
        if (px[(Math.min(179, Math.floor(90 - lat)) * 360 + Math.min(359, Math.floor(lon + 180))) * 4] < 128) continue;
        at.push(x, y, z, Math.random());
      }
      const plane = new THREE.PlaneGeometry(1, 1);
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = plane.index;
      geo.setAttribute("position", plane.attributes.position);
      geo.setAttribute("uv", plane.attributes.uv);
      geo.setAttribute("aAt", new THREE.InstancedBufferAttribute(new Float32Array(at), 4));
      geo.instanceCount = at.length / 4;
      const land = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms: { uTime, uGlyphs: { value: glyphs }, uMint: { value: mint }, uWarm: { value: warm } },
          transparent: true,
          depthWrite: false,
          vertexShader: /* glsl */ `
            attribute vec4 aAt; uniform float uTime; varying vec2 vQ; varying float vA, vPick, vSeed;
            void main() {
              vQ = uv; vSeed = aAt.w;
              vec3 n = aAt.xyz;
              vec3 e = normalize(cross(vec3(0.0, 1.0, 0.0), n)), u = cross(n, e);
              vec3 p = n * (1.0 + 0.006 * sin(uTime * 1.5 + aAt.w * 30.0)) + (e * position.x + u * position.y) * 0.036;
              vec3 toEye = normalize(cameraPosition - n);
              vA = smoothstep(0.02, 0.5, dot(n, toEye)); // softer towards the rim
              vPick = fract(sin(aAt.w * 917.3 + floor(uTime * (0.4 + aAt.w * 2.0))) * 4371.5);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }`,
          fragmentShader: /* glsl */ `
            uniform sampler2D uGlyphs; uniform vec3 uMint, uWarm; varying vec2 vQ; varying float vA, vPick, vSeed;
            void main() {
              float ink = texture2D(uGlyphs, vec2((3.0 + floor(vPick * ${GLYPHS.length - 3}.0) + vQ.x) / ${GLYPHS.length}.0, vQ.y)).a * vA;
              if (ink < 0.03) discard;
              gl_FragColor = vec4(mix(uMint * (0.35 + vSeed * 0.65), uWarm, step(0.985, vSeed)), ink);
              #include <colorspace_fragment>
            }`,
        })
      );
      land.frustumCulled = false;
      scene.add(land);
    }, () => {});
    // the sea: a dark ball that hides the far side, with light at its rim
    scene.add(
      new THREE.Mesh(
        new THREE.SphereGeometry(0.985, 64, 48),
        new THREE.ShaderMaterial({
          uniforms: { uMint: { value: mint } },
          vertexShader: "varying vec3 vN, vE; void main(){ vec4 w = modelMatrix * vec4(position, 1.0); vN = normalize(position); vE = normalize(cameraPosition - w.xyz); gl_Position = projectionMatrix * viewMatrix * w; }",
          fragmentShader: "uniform vec3 uMint; varying vec3 vN, vE; void main(){ float r = pow(1.0 - max(dot(normalize(vN), normalize(vE)), 0.0), 3.5); gl_FragColor = vec4(vec3(0.006, 0.0095, 0.008) + uMint * r * 0.35, 1.0);\n#include <colorspace_fragment>\n}",
        })
      )
    );
    const home = on(...PLACES.Karachi);
    const pins = Object.entries(PLACES).map(([name, [lat, lon]], i) => {
      const spot = on(lat, lon, 1.012);
      const dot = new THREE.Mesh(new THREE.SphereGeometry(i ? 0.014 : 0.02, 16, 12), new THREE.MeshBasicMaterial({ color: i ? "#f1eee4" : warm }));
      dot.position.copy(spot);
      scene.add(dot);
      const pin = { name, spot, dot, el: section.querySelector(`[data-place="${name}"]`), when: 0 };
      if (i) {
        const far = home.angleTo(on(lat, lon));
        const end = on(lat, lon);
        const points = Array.from({ length: 41 }, (_, k) => {
          const f = k / 40;
          const v = home.clone().multiplyScalar(Math.sin((1 - f) * far)).addScaledVector(end, Math.sin(f * far)).divideScalar(Math.sin(far));
          return v.multiplyScalar(1.01 + Math.sin(f * Math.PI) * far * 0.17);
        });
        pin.line = new THREE.ShaderMaterial({
          uniforms: { uTime, uGrow: { value: 0 }, uWarm: { value: warm } },
          transparent: true,
          depthWrite: false,
          vertexShader: "varying float vF; void main(){ vF = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }",
          fragmentShader: "uniform float uTime, uGrow; uniform vec3 uWarm; varying float vF; void main(){ if (vF > uGrow) discard; float run = smoothstep(0.12, 0.0, abs(fract(uTime * 0.28) * 1.3 - 0.15 - vF)); gl_FragColor = vec4(mix(uWarm, vec3(1.0), run * 0.8), 0.55 + run * 0.45);\n#include <colorspace_fragment>\n}",
        });
        scene.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 80, 0.0042, 6), pin.line));
        pin.when = { UK: 0.17, Europe: 0.13, USA: 0.36, Canada: 0.4, Australia: 0.64 }[name];
      }
      return pin;
    });
    camera.fov = 34;
    let view = { w: 1, h: 1 };
    let p = 0;
    const mouse = { x: 0, y: 0, sx: 0, sy: 0 };
    const move = (e) => {
      mouse.x = e.clientX / window.innerWidth - 0.5;
      mouse.y = e.clientY / window.innerHeight - 0.5;
    };
    window.addEventListener("pointermove", move, { passive: true });
    const v = new THREE.Vector3();
    const n = new THREE.Vector3();
    return {
      resize: (w, h) => (view = { w, h }),
      frame(dt, t) {
        uTime.value = t;
        const s = section.getBoundingClientRect();
        const want = Math.max(0, Math.min(1, -s.top / Math.max(1, s.height - view.h)));
        p += (want - p) * Math.min(1, dt * 6);
        section.style.setProperty("--p", Math.max(p, s.top < view.h * 0.4 ? 0.09 : 0).toFixed(4));
        let k = 0;
        while (k < ROUTE.length - 2 && p > ROUTE[k + 1][0]) k++;
        const f = smooth(ROUTE[k][0], ROUTE[k + 1][0], p);
        const [lat, lon, far] = [1, 2, 3].map((i) => ROUTE[k][i] + (ROUTE[k + 1][i] - ROUTE[k][i]) * f);
        mouse.sx += (mouse.x - mouse.sx) * Math.min(1, dt * 3);
        mouse.sy += (mouse.y - mouse.sy) * Math.min(1, dt * 3);
        const tall = view.h > view.w;
        camera.position.copy(on(lat + mouse.sy * 16, lon + mouse.sx * 24, far * (tall ? 1.35 : 1)));
        camera.lookAt(0, 0, 0);
        const off = tall ? [0, view.h * 0.15] : [-view.w * 0.2, 0];
        camera.setViewOffset(view.w, view.h, off[0], off[1], view.w, view.h);
        camera.updateMatrixWorld();
        for (const pin of pins) {
          const grow = pin.line ? smooth(pin.when, pin.when + 0.16, p) : 1;
          if (pin.line) pin.line.uniforms.uGrow.value = grow;
          const there = smooth(0.92, 1, grow);
          pin.dot.scale.setScalar(Math.max(0.001, there) * (1 + Math.sin(t * 3) * (pin.line ? 0.08 : 0.22)));
          n.copy(pin.spot).normalize();
          v.copy(camera.position).sub(pin.spot).normalize();
          const seen = smooth(0.12, 0.35, n.dot(v)) * there;
          v.copy(pin.spot).project(camera);
          if (!pin.el) continue;
          const x = ((v.x + 1) / 2) * view.w + 14;
          pin.el.style.opacity = x > view.w - 84 ? 0 : seen.toFixed(2);
          pin.el.style.transform = `translate(${x}px, ${((1 - v.y) / 2) * view.h - 16}px)`;
        }
      },
      dispose() {
        dead = true;
        window.removeEventListener("pointermove", move);
        section.style.removeProperty("--p");
        glyphs.dispose();
      },
    };
  });
}
