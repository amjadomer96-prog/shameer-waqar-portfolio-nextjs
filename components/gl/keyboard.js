import * as THREE from "three";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { STEPS } from "@/lib/process";
import { startStage } from "./stage";
import { studio } from "./studio";
import { isLight } from "@/lib/scheme";

const ROWS = ["1234567890", "QWERTYUIOP", "ASDFGHJKL;", "ZXCVBNM,./"];
const SHIFT = [0, 0.32, 0.5, 0.85];
const CELL = 128;

// A keyboard that types the names of the steps, one after another. The keys
// rise under the pointer, and the visitor's own typing presses them too.
export default function keyboard(canvas, opts) {
  return startStage(
    canvas,
    ({ scene, camera, renderer }) => {
      const clean = studio(scene, renderer, 0.7);
      const chars = ROWS.join("");
      const c = document.createElement("canvas");
      c.width = CELL * 10;
      c.height = CELL * 4;
      const g = c.getContext("2d");
      g.font = `600 ${CELL * 0.5}px ui-monospace, Menlo, Consolas, monospace`;
      g.textAlign = "center";
      g.textBaseline = "middle";
      g.fillStyle = "#fff";
      [...chars].forEach((ch, i) => g.fillText(ch, ((i % 10) + 0.5) * CELL, (Math.floor(i / 10) + 0.5) * CELL));
      const legends = new THREE.CanvasTexture(c);
      legends.anisotropy = 8;

      const board = new THREE.Group();
      scene.add(board);
      const cap = new RoundedBoxGeometry(0.88, 0.42, 0.88, 4, 0.12);
      const bar = new RoundedBoxGeometry(5.6, 0.42, 0.88, 4, 0.12);
      const day = isLight();
      const rest = new THREE.Color(day ? "#eef1ec" : "#26322d");
      const lit = new THREE.Color(day ? "#f0641f" : "#ff8a4c");
      const pale = new THREE.Color(day ? "#1b2822" : "#f1eee4");
      const night = new THREE.Color(day ? "#ffffff" : "#0c110f");
      const keys = new Map();
      const add = (ch, geo, x, z) => {
        const top = new THREE.MeshStandardMaterial({ color: rest, roughness: 0.42, metalness: 0.15, emissive: lit, emissiveIntensity: 0 });
        const body = new THREE.Mesh(geo, top);
        body.position.set(x, 0, z);
        board.add(body);
        const key = { body, top, x, z, down: 0, glow: 0, lift: 0 };
        const i = chars.indexOf(ch);
        if (i >= 0) {
          const face = new THREE.PlaneGeometry(0.72, 0.72);
          const uv = face.attributes.uv;
          for (let k = 0; k < 4; k++) uv.setXY(k, ((i % 10) + uv.getX(k)) / 10, (3 - Math.floor(i / 10) + uv.getY(k)) / 4);
          key.legend = new THREE.MeshBasicMaterial({ map: legends, color: pale, transparent: true, depthWrite: false });
          const mark = new THREE.Mesh(face, key.legend);
          mark.rotation.x = -Math.PI / 2;
          mark.position.y = 0.214;
          body.add(mark);
        }
        keys.set(ch, key);
      };
      ROWS.forEach((row, r) => [...row].forEach((ch, i) => add(ch, cap, i - 4.9 + SHIFT[r], r - 2)));
      add(" ", bar, 0.1, 2);
      const plate = new THREE.Mesh(new RoundedBoxGeometry(11.6, 0.3, 5.7, 4, 0.14), new THREE.MeshStandardMaterial({ color: day ? "#b9c2bc" : "#141b18", roughness: 0.4, metalness: 0.6 }));
      plate.position.y = -0.36;
      board.add(plate);
      const key = new THREE.DirectionalLight("#ffe2c8", 1.9);
      key.position.set(-4, 7, 3);
      const side = new THREE.PointLight(day ? "#ffffff" : "#7fe0b0", 40, 20);
      side.position.set(7, 3, -5);
      scene.add(key, side);
      camera.fov = 30;

      const text = STEPS.map((s) => s.title.toUpperCase()).join(" ") + " ";
      let at = 0;
      let wait = 0.6;
      const press = (ch) => {
        const k = keys.get(ch);
        if (k) k.down = k.glow = 1;
      };
      const typed = (e) => press(e.key.length === 1 ? e.key.toUpperCase() : "");
      const ray = new THREE.Raycaster();
      const ground = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
      const ndc = new THREE.Vector2();
      const spot = new THREE.Vector3(99, 0, 99);
      const aim = { x: 0, y: 0 };
      const move = (e) => {
        const r = canvas.getBoundingClientRect();
        ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, 1 - ((e.clientY - r.top) / r.height) * 2);
        ray.setFromCamera(ndc, camera);
        if (Math.abs(ndc.x) < 1.1 && Math.abs(ndc.y) < 1.1 && ray.ray.intersectPlane(ground, spot)) board.worldToLocal(spot);
        else spot.set(99, 0, 99);
        aim.x = e.clientX / window.innerWidth - 0.5;
        aim.y = e.clientY / window.innerHeight - 0.5;
      };
      window.addEventListener("keydown", typed);
      window.addEventListener("pointermove", move, { passive: true });
      return {
        resize(w, h) {
          const far = Math.max(1.12, (1.36 * h) / w);
          camera.position.set(0, 11.5 * far, 15 * far);
          camera.lookAt(0, 0, 0);
        },
        frame(dt, t) {
          wait -= dt;
          if (wait < 0 && !opts?.still) {
            const ch = text[at++ % text.length];
            press(ch);
            wait = ch === " " ? 0.75 : 0.17 + Math.random() * 0.09;
          }
          board.rotation.y += (-0.42 + aim.x * 0.3 - board.rotation.y) * (dt ? Math.min(1, dt * 3) : 1);
          board.rotation.x += (aim.y * 0.12 - board.rotation.x) * Math.min(1, dt * 3);
          for (const k of keys.values()) {
            k.down = Math.max(0, k.down - dt * 6);
            k.glow = Math.max(0, k.glow - dt * 1.1);
            const near = Math.exp(-((k.x - spot.x) ** 2 + (k.z - spot.z) ** 2) / 2.2);
            k.lift += (near * 0.42 - k.lift) * Math.min(1, dt * 7);
            k.body.position.y = k.lift + Math.sin(t * 1.1 + k.x * 0.55 + k.z * 0.8) * 0.045 - Math.sin(k.down * Math.PI) * 0.2;
            const on = Math.min(1, k.glow * 1.6);
            k.top.color.lerpColors(rest, lit, on);
            k.top.emissiveIntensity = on * 0.35;
            k.legend?.color.lerpColors(pale, night, on);
          }
        },
        dispose() {
          window.removeEventListener("keydown", typed);
          window.removeEventListener("pointermove", move);
          legends.dispose();
          clean();
        },
      };
    },
    opts
  );
}
