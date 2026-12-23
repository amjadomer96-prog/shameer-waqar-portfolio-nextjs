import * as THREE from "three";
import { cancelFrame, frame } from "motion/react";

// One small three.js stage: a transparent canvas that fills its parent, draws
// only while on screen, and cleans everything up. setup() gets the scene and
// returns { frame(dt, t), resize(w, h), dispose() }. Frames come from Motion's
// loop, after Lenis has moved the page, so meshes stay glued to the markup.
export function startStage(canvas, setup, { still = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: "low-power" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 5000);
  const part = setup({ scene, camera, renderer });
  let on = true;
  let last = 0;
  const draw = ({ timestamp }) => {
    if (!on || document.hidden) return;
    const dt = Math.min(0.05, (timestamp - last) / 1000);
    last = timestamp;
    part.frame?.(dt, timestamp / 1000);
    renderer.render(scene, camera);
  };
  const size = () => {
    const { clientWidth: w, clientHeight: h } = canvas.parentElement;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    part.resize?.(w, h);
    camera.updateProjectionMatrix();
    if (still) {
      part.frame?.(0, 0);
      renderer.render(scene, camera);
    }
  };
  const ro = new ResizeObserver(size);
  ro.observe(canvas.parentElement);
  const io = new IntersectionObserver(([e]) => (on = e.isIntersecting));
  io.observe(canvas);
  size();
  if (!still) frame.render(draw, true);
  return () => {
    cancelFrame(draw);
    ro.disconnect();
    io.disconnect();
    part.dispose?.();
    scene.traverse((o) => {
      o.geometry?.dispose();
      [].concat(o.material ?? []).forEach((m) => m.dispose());
    });
    renderer.dispose();
    // browsers allow only so many live contexts; hand this one back now
    renderer.forceContextLoss();
  };
}
