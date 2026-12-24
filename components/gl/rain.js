import * as THREE from "three";
import { startStage } from "./stage";
import { GLYPHS, glyphAtlas } from "./glyphs";
import { isLight } from "@/lib/scheme";

// Columns of code falling at different depths, leaning with the pointer.
export default function rain(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera }) => {
      const COLS = 64;
      const ROWS = 26;
      const plane = new THREE.PlaneGeometry(1, 1);
      const geo = new THREE.InstancedBufferGeometry();
      geo.index = plane.index;
      geo.setAttribute("position", plane.attributes.position);
      geo.setAttribute("uv", plane.attributes.uv);
      const a = new Float32Array(COLS * ROWS * 4); // x, row, z, seed
      for (let c = 0; c < COLS; c++) {
        const x = (Math.random() - 0.5) * 6;
        const z = -Math.random() * 3.2;
        const seed = Math.random();
        for (let r = 0; r < ROWS; r++) a.set([x, r / ROWS, z, seed], (c * ROWS + r) * 4);
      }
      geo.setAttribute("aAt", new THREE.InstancedBufferAttribute(a, 4));
      geo.instanceCount = COLS * ROWS;
      const glyphs = glyphAtlas();
      const uniforms = { uTime: { value: 8 }, uGlyphs: { value: glyphs }, uMint: { value: new THREE.Color(isLight() ? "#2f7d5b" : "#7fe0b0") }, uWarm: { value: new THREE.Color(isLight() ? "#d9500f" : "#ff8a4c") } };
      const mesh = new THREE.Mesh(
        geo,
        new THREE.ShaderMaterial({
          uniforms,
          transparent: true,
          depthWrite: false,
          vertexShader: /* glsl */ `
            attribute vec4 aAt; uniform float uTime; varying vec2 vQ; varying float vA, vHead, vPick;
            void main() {
              vQ = uv;
              float fall = fract(aAt.w * 7.0 - uTime * (0.04 + aAt.w * 0.07)); // where the head of the column is
              float behind = fract(aAt.y - fall); // 0 at the head, towards 1 up the tail
              vHead = 1.0 - smoothstep(0.0, 0.05, behind);
              vA = pow(1.0 - behind, 3.0) * (0.95 + aAt.z * 0.24);
              vPick = fract(sin(dot(aAt.xy, vec2(41.3, 289.1)) + floor(uTime * (1.0 + aAt.w * 3.0) + aAt.y * 9.0)) * 4371.5);
              vec3 p = vec3(aAt.x, aAt.y * 5.2 - 2.6, aAt.z) + vec3(position.xy * 0.17, 0.0);
              gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
            }`,
          fragmentShader: /* glsl */ `
            uniform sampler2D uGlyphs; uniform vec3 uMint, uWarm; varying vec2 vQ; varying float vA, vHead, vPick;
            void main() {
              float ink = texture2D(uGlyphs, vec2((1.0 + floor(vPick * ${GLYPHS.length - 1}.0) + vQ.x) / ${GLYPHS.length}.0, vQ.y)).a * vA;
              if (ink < 0.02) discard;
              gl_FragColor = vec4(mix(uMint, uWarm, vHead), ink * 0.8);
              #include <colorspace_fragment>
            }`,
        })
      );
      mesh.frustumCulled = false;
      scene.add(mesh);
      camera.position.z = 3.4;
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        aim.x = e.clientX / window.innerWidth - 0.5;
        aim.y = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("pointermove", move, { passive: true });
      return {
        frame(dt) {
          uniforms.uTime.value += dt;
          camera.position.x += (aim.x * 0.7 - camera.position.x) * Math.min(1, dt * 3);
          camera.position.y += (-aim.y * 0.4 - camera.position.y) * Math.min(1, dt * 3);
          camera.lookAt(0, 0, -1.4);
        },
        dispose() {
          window.removeEventListener("pointermove", move);
          glyphs.dispose();
          plane.dispose();
        },
      };
    },
    opts
  );
}
