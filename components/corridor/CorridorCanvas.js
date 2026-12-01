"use client";

import { useEffect, useMemo, useRef } from "react";
import { useRouter } from "next/navigation";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { cancelFrame, frame } from "motion/react";
import gsap from "gsap";
import manifest from "@/lib/corridor/manifest.json";
import { buildInstances, tunnelLength } from "@/lib/corridor/layout";
import { segmentAt } from "@/lib/corridor/scroll";
import { PROJECTS } from "@/lib/projects";
import { hexToTriplet } from "@/lib/field";
import { tileFragment, tileVertex } from "./tileShader";
import VideoWall from "./VideoWall";

const DEPTH = 9;
const HALF = 1.6;
const CANVAS = new THREE.Color("#0a0b0d");
const COUNT = PROJECTS.length;
const SLUGS = PROJECTS.map((p) => p.slug);
const ACCENTS = PROJECTS.map((p) => new THREE.Color(p.accent));

const INST = buildInstances(manifest.tiles, { half: HALF, depthPerProject: DEPTH });
const VIEWS = ["tunnel", "sphere", "spiral"];
const FOG_FAR = { tunnel: 26, sphere: 42, spiral: 46 };

// Shared between the scene and the page: where the scroll is, which project
// is current, and the view being shown.
const state = { progress: 0, active: 0, view: "tunnel", morph: { t: 1 }, pointer: { x: 0, y: 0 }, busy: false };

// The corridor's scroll range: from the first project's screen to the index.
function measure() {
  const first = document.querySelector('[data-segment="0"]');
  if (!first) return null;
  const top = first.getBoundingClientRect().top + window.scrollY;
  return { top, height: first.offsetHeight };
}

// Every instance's resting place in a view: position, rotation, scale.
function poses(view) {
  const { pos, rot, scale } = INST[view];
  const e = new THREE.Euler(0, 0, 0, "YXZ");
  return Array.from({ length: INST.count }, (_, i) => ({
    p: new THREE.Vector3(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]),
    q: new THREE.Quaternion().setFromEuler(e.set(rot[i * 3], rot[i * 3 + 1], rot[i * 3 + 2], "YXZ")),
    s: scale[i],
  }));
}

// Every instance whose frame lives in one atlas, as a single instanced mesh.
function AtlasTiles({ index, tiles, textures, uniforms, onPick }) {
  const mesh = useRef();
  const mine = useMemo(() => {
    const out = [];
    for (let i = 0; i < INST.count; i++) if (tiles[INST.tile[i]].atlas === index) out.push(i);
    return out;
  }, [tiles, index]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.6, 1);
    const rect = new Float32Array(mine.length * 4);
    const seg = new Float32Array(mine.length);
    mine.forEach((i, k) => {
      const t = tiles[INST.tile[i]];
      rect.set([t.u, t.v, t.uw, t.vh], k * 4);
      seg[k] = INST.seg[i];
    });
    g.setAttribute("aRect", new THREE.InstancedBufferAttribute(rect, 4));
    g.setAttribute("aSeg", new THREE.InstancedBufferAttribute(seg, 1));
    return g;
  }, [mine, tiles]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: tileVertex,
        fragmentShader: tileFragment,
        side: THREE.DoubleSide,
        uniforms: { ...uniforms, uMap: { value: textures[index] } },
      }),
    [uniforms, textures, index]
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);

  return (
    <instancedMesh
      ref={mesh}
      args={[geo, mat, mine.length]}
      frustumCulled={false}
      userData={{ mine }}
      name={`atlas-${index}`}
      onPointerMove={(e) => {
        e.stopPropagation();
        onPick("hover", mine[e.instanceId]);
      }}
      onPointerOut={() => onPick("hover", -1)}
      onClick={(e) => {
        e.stopPropagation();
        onPick("open", mine[e.instanceId]);
      }}
    />
  );
}

function Scene({ textures, view }) {
  const router = useRouter();
  const { camera, scene, gl } = useThree();
  const tiles = manifest.tiles;
  const length = tunnelLength(COUNT, DEPTH);
  // a fresh visit (or Back from a case study) starts still, in the chosen view
  const first = useMemo(() => {
    Object.assign(state, { view, busy: false, progress: 0 });
    state.morph.t = 1;
    return poses(view);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const from = useRef(first);
  const frames = useRef({ n: 0, dts: [], slow: false });
  const owners = useRef(null); // instance -> [mesh, index in mesh]
  const settled = useRef(false);
  const lifting = useRef(new Set());
  const to = useRef(from.current);
  const hover = useRef({ id: -1, lift: new Float32Array(INST.count) });
  const range = useRef(null);
  const uniforms = useMemo(
    () => ({
      uActive: { value: 0 },
      uAccent: { value: ACCENTS[0].clone() },
      uFog: { value: CANVAS.clone() },
      uFogNear: { value: 3 },
      uFogFar: { value: 26 },
      uFocus: { value: 1 },
    }),
    []
  );

  useEffect(() => {
    const update = () => (range.current = measure());
    update();
    window.addEventListener("resize", update);
    const move = (e) => {
      state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    // views and flights from the page (switcher, rail)
    window.__corridor = {
      setView(view) {
        if (!VIEWS.includes(view) || view === state.view) return;
        from.current = current();
        to.current = poses(view);
        state.view = view;
        state.morph.t = 0;
        settled.current = false;
        gsap.to(state.morph, { t: 1, duration: 1.1, ease: "power3.inOut" });
      },
      get view() {
        return state.view;
      },
    };
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("pointermove", move);
      delete window.__corridor;
    };
  }, [tiles]);

  // the pose every tile is at right now, mid-morph included
  const current = () =>
    from.current.map((a, i) => ({
      p: a.p.clone().lerp(to.current[i].p, state.morph.t),
      q: a.q.clone().slerp(to.current[i].q, state.morph.t),
      s: a.s + (to.current[i].s - a.s) * state.morph.t,
    }));

  const onPick = (kind, i) => {
    if (kind === "hover") {
      if (hover.current.id === i) return;
      hover.current.id = i;
      gl.domElement.style.cursor = i >= 0 ? "pointer" : "";
      const slug = i >= 0 && state.view !== "tunnel" ? SLUGS[INST.seg[i]] : null;
      window.dispatchEvent(new CustomEvent("corridor:hover", { detail: slug }));
      return;
    }
    if (i < 0 || state.busy) return;
    // fly into the tile, then open its case study
    state.busy = true;
    const target = current()[i];
    const normal = new THREE.Vector3(0, 0, 1).applyQuaternion(target.q);
    const stop = target.p.clone().addScaledVector(normal, 0.9);
    gsap.to(camera.position, { x: stop.x, y: stop.y, z: stop.z, duration: 0.55, ease: "power2.in" });
    setTimeout(() => router.push(`/work/${SLUGS[INST.seg[i]]}`), 480);
  };

  const m = useMemo(() => new THREE.Matrix4(), []);
  const scale = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const n = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    // a device that can't keep up drops to the index: the median frame over
    // 120 frames, measured after a 1.5 s warm-up (texture uploads and shader
    // compiles make the first frames long on every device)
    const f = frames.current;
    f.age = (f.age ?? 0) + dt;
    if (!f.slow && f.n < 120 && f.age > 1.5) {
      f.n++;
      f.dts.push(dt);
      if (f.n === 120) {
        const sorted = f.dts.sort((a, b) => a - b);
        if (sorted[sorted.length >> 1] > 0.05) {
          f.slow = true;
          window.dispatchEvent(new Event("corridor:slow"));
        }
      }
    }
    const r = range.current;
    if (r) {
      const y = window.scrollY + window.innerHeight / 2 - r.top;
      state.progress = y / (r.height * COUNT);
    }
    const { index } = segmentAt(state.progress, COUNT);
    if (index !== state.active) {
      state.active = index;
      document.documentElement.style.setProperty("--accent", hexToTriplet(PROJECTS[index].accent));
    }
    const k = 1 - Math.exp(-dt * 6);
    uniforms.uActive.value += (state.active - uniforms.uActive.value) * k;
    uniforms.uAccent.value.lerp(ACCENTS[state.active], k);
    uniforms.uFocus.value += ((state.view === "tunnel" ? 1 : 0) - uniforms.uFocus.value) * k;
    uniforms.uFogFar.value += (FOG_FAR[state.view] - uniforms.uFogFar.value) * k;

    // tiles: blend between layouts, hovered tile lifts off its wall. Matrices
    // are only rewritten while something moves: during a morph (all of them)
    // or while a tile is lifting or settling (just that one).
    const lift = hover.current.lift;
    const place = (o, j, i) => {
      const a = from.current[i];
      const b = to.current[i];
      q.copy(a.q).slerp(b.q, state.morph.t);
      n.set(0, 0, 1).applyQuaternion(q);
      v.copy(a.p).lerp(b.p, state.morph.t).addScaledVector(n, lift[i]);
      scale.setScalar(a.s + (b.s - a.s) * state.morph.t);
      o.setMatrixAt(j, m.compose(v, q, scale));
      o.instanceMatrix.needsUpdate = true;
    };
    if (!owners.current) {
      owners.current = [];
      scene.traverse((o) => {
        const mine = o.userData.mine;
        if (o.isInstancedMesh && mine) mine.forEach((i, j) => (owners.current[i] = [o, j]));
      });
    }
    const moving = state.morph.t < 1 || !settled.current;
    if (moving) {
      owners.current.forEach(([o, j], i) => place(o, j, i));
      settled.current = state.morph.t >= 1;
    }
    const h = hover.current.id;
    if (h >= 0) lifting.current.add(h);
    for (const i of lifting.current) {
      const target = h === i ? 0.18 : 0;
      lift[i] += (target - lift[i]) * k;
      if (Math.abs(target - lift[i]) < 1e-3) {
        lift[i] = target;
        if (target === 0) lifting.current.delete(i);
      }
      if (!moving && owners.current[i]) place(owners.current[i][0], owners.current[i][1], i);
    }

    if (state.busy) return;
    // camera: down the corridor with the scroll; other views orbit from outside
    const sx = state.pointer.x * 0.12;
    const sy = -state.pointer.y * 0.08;
    let tx, ty, tz, lx, ly, lz;
    if (state.view === "tunnel") {
      // before the first project the camera waits at the mouth of the corridor
      tz = Math.min(DEPTH * 0.35, -state.progress * length + DEPTH * 0.65);
      [tx, ty] = [sx, sy];
      [lx, ly, lz] = [sx * 0.5, sy * 0.5, tz - 10];
    } else if (state.view === "sphere") {
      // standing in the middle of a sphere of work; the scroll turns you round it
      [tx, ty, tz] = [0, 0, 0.01];
      const yaw = state.progress * Math.PI * 2 + state.pointer.x * 0.9;
      const pitch = state.pointer.y * 0.6;
      [lx, ly, lz] = [Math.sin(yaw), -pitch, -Math.cos(yaw)];
    } else {
      // circling down the outside of the spiral as you scroll
      const a = state.progress * Math.PI * 4 + state.pointer.x * 0.4;
      const h = INST.spiral.height;
      ty = h / 2 - Math.min(1, Math.max(0, state.progress)) * h;
      [tx, tz] = [Math.sin(a) * 11, Math.cos(a) * 11];
      [lx, ly, lz] = [0, ty - 1.5, 0];
    }
    const c = 1 - Math.exp(-dt * 5);
    camera.position.x += (tx - camera.position.x) * c;
    camera.position.y += (ty - camera.position.y) * c;
    camera.position.z += (tz - camera.position.z) * c;
    look.set(lx, ly, lz);
    camera.lookAt(look);
  });

  return (
    <>
      {manifest.atlases.map((a, i) => (
        <AtlasTiles key={a.src} index={i} tiles={tiles} textures={textures} uniforms={uniforms} onPick={onPick} />
      ))}
      <VideoWall inst={INST} half={HALF} state={state} />
    </>
  );
}

// Advances the canvas from the page's own frame loop, after Lenis has moved
// the scroll, so the corridor and the page never drift apart.
function Driver({ run }) {
  const advance = useThree((s) => s.advance);
  useEffect(() => {
    const tick = ({ timestamp }) => {
      // R3F derives the frame's delta from what we pass, so pass seconds
      if (run.current && !document.hidden) advance(timestamp / 1000);
    };
    frame.render(tick, true);
    return () => cancelFrame(tick);
  }, [advance, run]);
  return null;
}

export default function CorridorCanvas({ view = "tunnel", onProgress }) {
  const run = useRef(true);
  const textures = useMemo(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const loader = new THREE.TextureLoader();
    return manifest.atlases.map((a) => {
      const t = loader.load(coarse ? a.srcMobile : a.src, () => onProgress?.());
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.anisotropy = 4;
      return t;
    });
  }, [onProgress]);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  // stop drawing once the corridor has scrolled away (index, contact, footer)
  useEffect(() => {
    const end = document.getElementById("index");
    if (!end) return;
    const io = new IntersectionObserver(([e]) => (run.current = !(e.boundingClientRect.top <= 0)), { threshold: [0, 1] });
    io.observe(end);
    return () => io.disconnect();
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0">
      <Canvas
        frameloop="never"
        dpr={[1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2]}
        camera={{ fov: 62, near: 0.05, far: 60, position: [0, 0, DEPTH] }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor(CANVAS);
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
            window.dispatchEvent(new Event("corridor:lost"));
          });
        }}
      >
        <Driver run={run} />
        <Scene textures={textures} view={view} />
      </Canvas>
    </div>
  );
}
