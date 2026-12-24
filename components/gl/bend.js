import * as THREE from "three";
import { startStage } from "./stage";
import { isLight } from "@/lib/scheme";

const vertex = `
  uniform vec2 uSize; uniform float uVel, uAt; varying vec2 vUv;
  void main() {
    vUv = uv;
    vec3 p = vec3(position.xy * uSize, 0.0);
    float bow = sin(uv.y * 3.14159);
    // the sheet leans and bows with the speed of the scroll, and curls a
    // little as it nears the top or bottom of the screen
    p.x += (uv.y - 0.5) * uVel * 190.0 + (bow - 0.5) * uVel * 60.0;
    p.y += sin(uv.x * 3.14159) * uVel * -46.0;
    p.z += sin(uv.x * 2.6 + uv.y * 2.2) * abs(uVel) * 90.0 - pow(abs(uv.y - 0.5 + uAt), 2.0) * 90.0 * abs(uAt);
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
  }`;
const fragment = `
  uniform sampler2D uMap, uVideo; uniform vec2 uSize; uniform float uMix, uAt, uAspect, uFade; varying vec2 vUv;
  void main() {
    // cover fit, then rounded corners measured in pixels
    float a = uSize.x / uSize.y; vec2 uv = vUv - 0.5;
    if (a > uAspect) uv.y *= uAspect / a; else uv.x *= a / uAspect;
    uv += 0.5;
    vec3 col = mix(texture2D(uMap, uv).rgb, texture2D(uVideo, uv).rgb, uMix);
    vec2 q = abs((vUv - 0.5) * uSize) - uSize * 0.5 + 18.0;
    float edge = 1.0 - smoothstep(-0.75, 0.75, length(max(q, 0.0)) - 18.0);
    gl_FragColor = vec4(col * mix(1.0, 0.4, smoothstep(0.35, 1.1, abs(uAt))), edge * uFade);
    #include <colorspace_fragment>
  }`;

// Draws every [data-bend] box in root as a sheet that bends with the scroll.
// One unit is one pixel, so each sheet sits exactly on its box. The box nearest
// the middle of the screen plays its recording.
export default function bend(canvas, root) {
  const blank = new THREE.DataTexture(new Uint8Array(isLight() ? [205, 214, 203, 255] : [5, 8, 7, 255]), 1, 1);
  blank.needsUpdate = true;
  const loader = new THREE.TextureLoader();
  let items = [];
  let view = { w: 1, h: 1 };
  let vel = 0;
  let lastY = window.scrollY;

  const stopVideo = (it) => {
    if (!it.video) return;
    it.video.pause();
    it.video.removeAttribute("src");
    it.video.load();
    it.tex.dispose();
    it.video = it.tex = null;
  };

  return startStage(canvas, ({ scene, camera }) => {
    items = [...root.querySelectorAll("[data-bend]")].map((el) => {
      const mesh = new THREE.Mesh(
        new THREE.PlaneGeometry(1, 1, 32, 24),
        new THREE.ShaderMaterial({
          vertexShader: vertex,
          fragmentShader: fragment,
          transparent: true,
          uniforms: {
            uMap: { value: blank }, uVideo: { value: blank }, uSize: { value: new THREE.Vector2(1, 1) },
            uVel: { value: 0 }, uAt: { value: 0 }, uMix: { value: 0 }, uAspect: { value: 1.6 }, uFade: { value: 0 },
          },
        })
      );
      mesh.frustumCulled = false;
      scene.add(mesh);
      return { el, mesh, u: mesh.material.uniforms };
    });
    return {
      resize(w, h) {
        view = { w, h };
        camera.position.z = h / 2 / Math.tan((camera.fov * Math.PI) / 360);
      },
      frame(dt) {
        const y = window.scrollY;
        const speed = dt ? (y - lastY) / dt / 2600 : 0;
        lastY = y;
        vel += (Math.max(-1, Math.min(1, speed)) - vel) * Math.min(1, dt * 7);
        let near = null;
        for (const it of items) {
          const r = it.el.getBoundingClientRect();
          const close = r.width > 0 && r.bottom > -view.h * 0.6 && r.top < view.h * 1.6;
          it.mesh.visible = close;
          // pictures are fetched well before their sheet is due
          if (!it.loading && r.width > 0 && r.bottom > -view.h * 2 && r.top < view.h * 3) {
            it.loading = true;
            loader.load(it.el.dataset.src, (t) => {
              t.colorSpace = THREE.SRGBColorSpace;
              it.u.uMap.value = t;
              it.u.uAspect.value = t.image.width / t.image.height;
              // the sheet has taken over: the plain image underneath steps back
              it.el.dataset.live = "";
            });
          }
          if (!close) {
            stopVideo(it);
            it.u.uMix.value = 0;
            continue;
          }
          it.at = (r.top + r.height / 2 - view.h / 2) / (view.h / 2);
          it.mesh.position.set(r.left + r.width / 2 - view.w / 2, view.h / 2 - r.top - r.height / 2, 0);
          it.u.uSize.value.set(r.width, r.height);
          it.u.uVel.value = vel;
          it.u.uAt.value = it.at;
          it.u.uFade.value = Math.min(1, it.u.uFade.value + dt * 3);
          if (!near || Math.abs(it.at) < Math.abs(near.at)) near = it;
        }
        for (const it of items) {
          if (it !== near) {
            if (it.video) {
              it.u.uMix.value = Math.max(0, it.u.uMix.value - dt * 3);
              if (it.u.uMix.value === 0) stopVideo(it);
            }
            continue;
          }
          if (!it.video && it.el.dataset.video && root.dataset.paused === undefined) {
            const v = document.createElement("video");
            Object.assign(v, { muted: true, loop: true, playsInline: true, src: it.el.dataset.video });
            v.play().catch(() => {});
            it.video = v;
            it.tex = new THREE.VideoTexture(v);
            it.tex.colorSpace = THREE.SRGBColorSpace;
            it.u.uVideo.value = it.tex;
          }
          if (it.video && root.dataset.paused !== undefined) it.video.pause();
          else if (it.video?.paused) it.video.play().catch(() => {});
          if (it.video?.readyState >= 3) it.u.uMix.value = Math.min(1, it.u.uMix.value + dt * 5);
        }
      },
      dispose() {
        for (const it of items) {
          stopVideo(it);
          if (it.u.uMap.value !== blank) it.u.uMap.value.dispose();
          delete it.el.dataset.live;
        }
        blank.dispose();
      },
    };
  });
}
