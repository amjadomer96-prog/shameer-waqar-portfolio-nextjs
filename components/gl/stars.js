import * as THREE from "three";
import { startStage } from "./stage";
import { isLight } from "@/lib/scheme";

const COUNT = 190;

// A few soft lights behind every page, some near and some far. They drift slowly
// on their own, fade in and out, move with the scroll and lean with the pointer.
export default function stars(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera }) => {
      const pos = new Float32Array(COUNT * 3);
      const seed = new Float32Array(COUNT);
      for (let i = 0; i < COUNT; i++) {
        pos.set([(Math.random() - 0.5) * 26, (Math.random() - 0.5) * 16, -Math.random() * 9], i * 3);
        seed[i] = Math.random();
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
      geo.setAttribute("aSeed", new THREE.BufferAttribute(seed, 1));
      const uniforms = { uTime: { value: 0 }, uScroll: { value: 0 }, uDay: { value: isLight() ? 1 : 0 }, uPx: { value: Math.min(window.devicePixelRatio, 1.5) } };
      const points = new THREE.Points(
        geo,
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: `
            attribute float aSeed; uniform float uTime, uScroll, uPx; varying float vA; varying float vCold;
            void main() {
              vec3 p = position;
              // nearer lights travel further; wrapped so the field never runs out
              float near = 1.0 + p.z * 0.08;
              p.x = mod(p.x - uTime * 0.11 * near + 13.0, 26.0) - 13.0;
              p.y = mod(p.y - uTime * 0.05 * near + uScroll * near + 8.0, 16.0) - 8.0;
              float big = pow(fract(aSeed * 7.0), 2.5);
              vA = (0.4 + 0.6 * big) * (0.45 + 0.55 * pow(0.5 + 0.5 * sin(uTime * (0.25 + aSeed * 0.5) + aSeed * 40.0), 1.5));
              vCold = fract(aSeed * 13.0);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = (16.0 + 16.0 * big) * uPx * 10.0 / -mv.z;
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform float uDay; varying float vA; varying float vCold;
            void main() {
              // a small bright middle in a wide, faint glow
              float d = length(gl_PointCoord - 0.5) * 2.0;
              float a = exp(-d * d * 60.0) + 0.3 * exp(-d * d * 7.0) * (1.0 - smoothstep(0.7, 1.0, d));
              vec3 c = mix(vec3(0.74, 0.86, 0.92), vec3(0.4, 0.72, 1.0), vCold);
              c = mix(c, mix(vec3(0.24, 0.36, 0.32), vec3(0.1, 0.36, 0.52), vCold), uDay);
              gl_FragColor = vec4(c, a * vA * mix(1.0, 0.7, uDay));
            }`,
        })
      );
      points.frustumCulled = false;
      scene.add(points);
      camera.position.z = 9;
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        aim.x = (e.clientX / window.innerWidth - 0.5) * 0.9;
        aim.y = (e.clientY / window.innerHeight - 0.5) * 0.6;
      };
      window.addEventListener("pointermove", move, { passive: true });
      return {
        frame(dt, t) {
          uniforms.uTime.value = t;
          uniforms.uScroll.value = window.scrollY * 0.0016;
          camera.position.x += (aim.x - camera.position.x) * dt * 2;
          camera.position.y += (-aim.y - camera.position.y) * dt * 2;
        },
        dispose: () => window.removeEventListener("pointermove", move),
      };
    },
    opts
  );
}
