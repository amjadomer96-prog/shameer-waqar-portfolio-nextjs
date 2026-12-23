import * as THREE from "three";
import { startStage } from "./stage";

const NOISE = /* glsl */ `
  vec3 h3(vec3 p) { p = vec3(dot(p, vec3(127.1, 311.7, 74.7)), dot(p, vec3(269.5, 183.3, 246.1)), dot(p, vec3(113.5, 271.9, 124.6))); return -1.0 + 2.0 * fract(sin(p) * 43758.5453); }
  float gn(vec3 p) {
    vec3 i = floor(p), f = fract(p), u = f * f * f * (f * (f * 6.0 - 15.0) + 10.0);
    return mix(mix(mix(dot(h3(i), f), dot(h3(i + vec3(1,0,0)), f - vec3(1,0,0)), u.x), mix(dot(h3(i + vec3(0,1,0)), f - vec3(0,1,0)), dot(h3(i + vec3(1,1,0)), f - vec3(1,1,0)), u.x), u.y),
               mix(mix(dot(h3(i + vec3(0,0,1)), f - vec3(0,0,1)), dot(h3(i + vec3(1,0,1)), f - vec3(1,0,1)), u.x), mix(dot(h3(i + vec3(0,1,1)), f - vec3(0,1,1)), dot(h3(i + vec3(1,1,1)), f - vec3(1,1,1)), u.x), u.y), u.z);
  }`;

// A slow body of liquid drawn as contour lines, like a map of something that
// won't hold still. It leans to the pointer, swells where the pointer is and
// stirs with the speed of the scroll.
export default function blob(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera }) => {
      const uniforms = {
        uTime: { value: 3 },
        uStir: { value: 0 },
        uPoke: { value: new THREE.Vector3(0, 0, 1) },
        uWarm: { value: new THREE.Color("#ff8a4c") },
        uCool: { value: new THREE.Color("#7fe0b0") },
        uBody: { value: new THREE.Color("#131a17") },
      };
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 48),
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          vertexShader: `
            uniform float uTime, uStir; uniform vec3 uPoke; varying vec3 vN, vV; varying float vH; varying vec3 vP;
            ${NOISE}
            float lift(vec3 n) {
              float big = gn(n * 1.15 + vec3(0.0, uTime * 0.16, uTime * 0.1));
              float small = gn(n * 2.6 - vec3(uTime * 0.2, 0.0, uTime * 0.12));
              return big * (0.62 + uStir * 0.5) + small * (0.14 + uStir * 0.2) + 0.2 * smoothstep(0.35, 1.0, dot(n, uPoke));
            }
            vec3 at(vec3 n) { return n * (1.0 + lift(n)); }
            void main() {
              vec3 n = normalize(position);
              vec3 t = normalize(abs(n.y) > 0.98 ? cross(n, vec3(1,0,0)) : cross(n, vec3(0,1,0))), b = cross(n, t);
              vec3 p = at(n), pt = at(normalize(n + t * 0.02)), pb = at(normalize(n + b * 0.02));
              vec3 nn = normalize(cross(pt - p, pb - p)); if (dot(nn, n) < 0.0) nn = -nn;
              vP = p; vH = lift(n);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              vN = normalMatrix * nn; vV = -mv.xyz;
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform vec3 uWarm, uCool, uBody; uniform float uTime; varying vec3 vN, vV; varying float vH; varying vec3 vP;
            void main() {
              vec3 n = normalize(vN), v = normalize(vV);
              float rim = pow(1.0 - max(dot(n, v), 0.0), 2.2);
              float light = 0.5 + 0.5 * dot(n, normalize(vec3(0.5, 0.75, 0.45)));
              // even contour lines through the body, always about a pixel and a half wide
              float f = (vP.y * 0.8 + vH * 1.5) * 17.0 - uTime * 0.35;
              float w = fwidth(f);
              float line = 1.0 - smoothstep(w * 0.7, w * 1.7, abs(fract(f - 0.5) - 0.5));
              vec3 ink = mix(uCool, uWarm, smoothstep(-0.25, 0.5, vH + (light - 0.5) * 0.6));
              vec3 col = uBody * (0.55 + light * 0.7) + ink * rim * 0.35;
              col = mix(col, ink * (0.45 + light * 0.75), line * (0.35 + 0.65 * light));
              gl_FragColor = vec4(col, 1.0);
              #include <colorspace_fragment>
            }`,
        })
      );
      scene.add(mesh);
      camera.fov = 32;
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        const r = canvas.getBoundingClientRect();
        aim.x = Math.max(-1.4, Math.min(1.4, ((e.clientX - r.left) / r.width) * 2 - 1));
        aim.y = Math.max(-1.4, Math.min(1.4, -(((e.clientY - r.top) / r.height) * 2 - 1)));
      };
      window.addEventListener("pointermove", move, { passive: true });
      const want = new THREE.Vector3();
      let lastY = window.scrollY;
      return {
        resize(w, h) {
          camera.position.z = 5.6 * Math.max(1, h / w);
        },
        frame(dt) {
          const y = window.scrollY;
          const speed = dt ? Math.min(1, Math.abs(y - lastY) / dt / 3000) : 0;
          lastY = y;
          uniforms.uStir.value += (speed - uniforms.uStir.value) * Math.min(1, dt * 3);
          uniforms.uTime.value += dt * (1 + uniforms.uStir.value * 3);
          mesh.rotation.y += (aim.x * 0.45 - mesh.rotation.y) * dt * 1.6;
          mesh.rotation.x += (-aim.y * 0.3 - mesh.rotation.x) * dt * 1.6;
          want.set(aim.x, aim.y, 0.9).normalize();
          uniforms.uPoke.value.lerp(want, Math.min(1, dt * 2.2)).normalize();
        },
        dispose: () => window.removeEventListener("pointermove", move),
      };
    },
    opts
  );
}
