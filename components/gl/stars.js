import * as THREE from "three";
import { startStage } from "./stage";
import { isLight } from "@/lib/scheme";

const COUNT = 420;

// A quiet field of points behind every page: it twinkles, leans away from the
// pointer and drifts with the scroll at different depths.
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
            attribute float aSeed; uniform float uTime, uScroll, uPx; varying float vA; varying float vWarm;
            void main() {
              vec3 p = position;
              // nearer points travel further; wrapped so the field never runs out
              p.y = mod(p.y + uScroll * (1.0 + p.z * 0.08) + 8.0, 16.0) - 8.0;
              vA = 0.2 + 0.5 * pow(0.5 + 0.5 * sin(uTime * (0.4 + aSeed) + aSeed * 40.0), 2.0);
              vWarm = step(0.86, aSeed);
              vec4 mv = modelViewMatrix * vec4(p, 1.0);
              gl_PointSize = (1.4 + 2.6 * fract(aSeed * 7.0)) * uPx * 12.0 / -mv.z;
              gl_Position = projectionMatrix * mv;
            }`,
          fragmentShader: `
            uniform float uDay; varying float vA; varying float vWarm;
            void main() {
              float d = length(gl_PointCoord - 0.5);
              vec3 c = mix(vec3(0.72, 0.86, 0.78), vec3(1.0, 0.62, 0.38), vWarm);
              c = mix(c, mix(vec3(0.16, 0.3, 0.24), vec3(0.8, 0.3, 0.08), vWarm), uDay);
              gl_FragColor = vec4(c, smoothstep(0.5, 0.0, d) * vA * mix(1.0, 0.45, uDay));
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
