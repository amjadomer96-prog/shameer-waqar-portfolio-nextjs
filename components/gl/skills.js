import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SKILL_GROUPS } from "@/lib/profile";
import { SKILL_ICONS } from "@/lib/skill-icons";
import { isLight } from "@/lib/scheme";
import { startStage } from "./stage";
import { studio } from "./studio";

const SKILLS = SKILL_GROUPS.flatMap((g, group) => g.skills.map((name) => ({ name, group })));
const COLS = 8;
const ROWS = Math.ceil(SKILLS.length / COLS);
const CELL = 192;

// Every mark in white on one sheet, tinted per key. Skills without a logo of
// their own are set in type.
function marks() {
  const c = document.createElement("canvas");
  c.width = CELL * COLS;
  c.height = CELL * ROWS;
  const g = c.getContext("2d");
  g.fillStyle = "#fff";
  g.textAlign = "center";
  g.textBaseline = "middle";
  const face = getComputedStyle(document.body).fontFamily;
  SKILLS.forEach(({ name }, i) => {
    const x = (i % COLS) * CELL;
    const y = Math.floor(i / COLS) * CELL;
    const icon = SKILL_ICONS[name];
    g.save();
    if (icon) {
      g.translate(x + CELL * 0.18, y + CELL * 0.18);
      g.scale((CELL * 0.64) / 24, (CELL * 0.64) / 24);
      g.fill(new Path2D(icon[1]));
    } else {
      const words = name.split(" ");
      let size = CELL * 0.3;
      g.font = `600 ${size}px ${face}`;
      size *= Math.min(1, (CELL * 0.84) / Math.max(...words.map((w) => g.measureText(w).width)));
      if (words.length > 2) size = Math.min(size, CELL * 0.24);
      g.font = `600 ${size}px ${face}`;
      words.forEach((w, k) => g.fillText(w, x + CELL / 2, y + CELL / 2 + (k - (words.length - 1) / 2) * size * 1.08));
    }
    g.restore();
  });
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
}

// The stack as a cluster of keys that hold together like a drop. The keys of
// the group named on the nearest [data-group] come to the front in their own
// colours, and the pointer pushes a way through.
export default function skills(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera, renderer }) => {
      const day = isLight();
      const clean = studio(scene, renderer, day ? 0.95 : 0.75);
      const sheet = marks();
      const box = new RoundedBoxGeometry(1, 1, 0.42, 5, 0.17);
      const rest = new THREE.Color(day ? "#f6f7f4" : "#24302b");
      const mark = new THREE.Color(day ? "#6d7a73" : "#94a29a");
      const pale = new THREE.Color("#f4f1e8");
      const dark = new THREE.Color("#0e1512");
      const world = new THREE.Group();
      scene.add(world);
      const key = new THREE.DirectionalLight("#fff1e2", 1.8);
      key.position.set(-3, 5, 7);
      scene.add(key);
      camera.fov = 28;

      const keys = SKILLS.map(({ name, group }, i) => {
        const brand = new THREE.Color(SKILL_ICONS[name]?.[0] ?? "#ff8a4c");
        let light = brand.r * 0.2126 + brand.g * 0.7152 + brand.b * 0.0722;
        // a black key would vanish on the dark page: those brands go pale there
        if (light < 0.03 && !day) {
          brand.copy(pale);
          light = 0.9;
        }
        const top = new THREE.MeshPhysicalMaterial({ color: rest.clone(), roughness: 0.38, clearcoat: 0.7, clearcoatRoughness: 0.25 });
        const face = new THREE.PlaneGeometry(0.8, 0.8);
        const uv = face.attributes.uv;
        for (let k = 0; k < 4; k++) uv.setXY(k, ((i % COLS) + uv.getX(k)) / COLS, (ROWS - 1 - Math.floor(i / COLS) + uv.getY(k)) / ROWS);
        const ink = new THREE.MeshBasicMaterial({ map: sheet, color: mark.clone(), transparent: true, depthWrite: false, toneMapped: false });
        const body = new THREE.Mesh(box, top);
        const front = new THREE.Mesh(face, ink);
        front.position.z = 0.213;
        body.add(front);
        world.add(body);
        // start spread out, so the cluster gathers as it comes into view
        const a = i * 2.39996;
        const r = 2.5 + (i % 5) * 0.7;
        return { body, top, ink, brand, on: light > 0.3 ? dark : pale, group, p: new THREE.Vector3(Math.cos(a) * r, Math.sin(a) * r, (i % 3) - 1), v: new THREE.Vector3(), s: 0.85, lit: 0, seed: i * 1.7 };
      });

      const ray = new THREE.Raycaster();
      const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), -1.2);
      const ndc = new THREE.Vector2();
      const poke = new THREE.Vector3();
      let poking = false;
      const move = (e) => {
        const b = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2);
        poking = Math.abs(ndc.x) < 1 && Math.abs(ndc.y) < 1;
        if (!poking) return;
        ray.setFromCamera(ndc, camera);
        ray.ray.intersectPlane(plane, poke);
      };
      window.addEventListener("pointermove", move, { passive: true });
      const holder = canvas.closest("[data-group]");
      const d = new THREE.Vector3();

      const step = (dt, t) => {
        const active = Number(holder?.dataset.group ?? 0);
        for (const k of keys) {
          const on = k.group === active;
          k.s += ((on ? 1.32 : 0.84) - k.s) * Math.min(1, dt * 5);
          k.lit += ((on ? 1 : 0) - k.lit) * Math.min(1, dt * 6);
          // pulled to the middle; the active keys sit nearer the viewer
          k.v.x += -k.p.x * (on ? 9 : 5) * dt;
          k.v.y += -k.p.y * (on ? 11 : 6.5) * dt;
          k.v.z += ((on ? 1.7 : -0.5) - k.p.z) * 9 * dt;
          if (poking) {
            d.copy(k.p).sub(poke);
            d.z *= 0.5;
            const far = d.length();
            if (far < 1.7) k.v.addScaledVector(d.normalize(), (1.7 - far) * 46 * dt);
          }
          k.v.multiplyScalar(Math.exp(-3.4 * dt));
          k.p.addScaledVector(k.v, dt);
        }
        // keys never overlap: each pair is pushed apart to its own size
        for (let i = 0; i < keys.length; i++) {
          for (let j = i + 1; j < keys.length; j++) {
            const a = keys[i];
            const b = keys[j];
            d.copy(a.p).sub(b.p);
            const min = (a.s + b.s) * 0.6;
            const far = d.length() || 0.001;
            if (far < min) {
              d.multiplyScalar(((min - far) / far) * 0.4);
              d.z *= 0.35;
              a.p.add(d);
              b.p.sub(d);
              a.v.addScaledVector(d, 2);
              b.v.addScaledVector(d, -2);
            }
          }
        }
        for (const k of keys) {
          k.body.position.copy(k.p);
          k.body.position.y += Math.sin(t * 0.9 + k.seed) * 0.05;
          k.body.scale.setScalar(k.s);
          // faces follow the surface of the drop, and lean with their speed
          k.body.rotation.set(-k.p.y * 0.13 - k.v.y * 0.09 + Math.sin(t * 0.7 + k.seed) * 0.05, k.p.x * 0.13 + k.v.x * 0.09, Math.sin(t * 0.5 + k.seed * 2) * 0.06);
          k.top.color.lerpColors(rest, k.brand, k.lit);
          k.ink.color.lerpColors(mark, k.on, k.lit);
        }
      };
      // reduced motion: settle first, then draw once
      if (opts?.still) for (let i = 0; i < 420; i++) step(1 / 60, 0);
      return {
        resize(w, h) {
          camera.position.set(0, 0, 13.4 * Math.max(1, (1.04 * h) / w));
          camera.lookAt(0, 0, 0);
        },
        frame(dt, t) {
          if (dt) step(Math.min(dt, 1 / 30), t);
        },
        dispose() {
          window.removeEventListener("pointermove", move);
          sheet.dispose();
          clean();
        },
      };
    },
    opts
  );
}
