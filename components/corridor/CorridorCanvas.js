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
import { accentVars } from "@/lib/field";
import { pageColour, useLight } from "@/lib/scheme";
import { gateFragment, gateVertex, tileFragment, tileVertex } from "./tileShader";
import VideoWall from "./VideoWall";

const DEPTH = 9;
const HALF = 1.6;
const COUNT = PROJECTS.length;
const SLUGS = PROJECTS.map((p) => p.slug);
const ACCENTS = PROJECTS.map((p) => new THREE.Color(p.accent));

const INST = buildInstances(manifest.tiles, { half: HALF, depthPerProject: DEPTH });
const VIEWS = ["tunnel", "sphere", "spiral"];
const FOG_FAR = { tunnel: 19, sphere: 42, spiral: 46 };

// in the tunnel the floor is a mirror: its own tiles are not drawn, so not picked
const onFloor = (i) => state.view === "tunnel" && INST.tunnel.pos[i * 3 + 1] < 0.01 - HALF;

// Shared between the scene and the page: where the scroll is, which project
// is current, and the view being shown.
const state = { progress: 0, active: 0, view: "tunnel", morph: { t: 1 }, pointer: { x: 0, y: 0 }, busy: false };

// The corridor's scroll range: from the first project's screen to the index.
// the scenes in front of the corridor right now (components/gl/flag)
const onStage = () => {
  const { story, finish } = document.documentElement.dataset;
  return [story, finish].filter(Boolean);
};

// read every frame: the page above changes height as its scenes load, and a
// range measured once would leave the camera out of step with the scroll
function measure(first) {
  const r = first?.getBoundingClientRect();
  return r?.height ? r : null;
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

// The canvas hears pointer events from the whole page (the markup sits on
// top of it), so a pointer on a real link or button belongs to that control.
const onControl = (e) => !!e.nativeEvent?.target?.closest?.("a, button, input, [role=radio], [role=dialog]");

// Every instance whose frame lives in one atlas, as a single instanced mesh.
function AtlasTiles({ index, tiles, textures, uniforms, onPick }) {
  const mesh = useRef();
  const mirror = useRef();
  const mine = useMemo(() => {
    const out = [];
    for (let i = 0; i < INST.count; i++) if (tiles[INST.tile[i]].atlas === index) out.push(i);
    return out;
  }, [tiles, index]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(1.6, 1);
    const rect = new Float32Array(mine.length * 4);
    const seg = new Float32Array(mine.length);
    const idx = new Float32Array(mine.length);
    const tint = new Float32Array(mine.length * 3);
    mine.forEach((i, k) => {
      const t = tiles[INST.tile[i]];
      rect.set([t.u, t.v, t.uw, t.vh], k * 4);
      seg[k] = INST.seg[i];
      idx[k] = i;
      ACCENTS[INST.seg[i]].toArray(tint, k * 3);
    });
    g.setAttribute("aRect", new THREE.InstancedBufferAttribute(rect, 4));
    g.setAttribute("aSeg", new THREE.InstancedBufferAttribute(seg, 1));
    g.setAttribute("aIdx", new THREE.InstancedBufferAttribute(idx, 1));
    g.setAttribute("aTint", new THREE.InstancedBufferAttribute(tint, 3));
    return g;
  }, [mine, tiles]);
  const [mat, wet] = useMemo(
    () => [0, 1].map((uMirror) =>
      new THREE.ShaderMaterial({
        vertexShader: tileVertex,
        fragmentShader: tileFragment,
        side: THREE.DoubleSide,
        uniforms: { ...uniforms, uMap: { value: textures[index] }, uMirror: { value: uMirror }, uVideo: { value: 0 }, uAlpha: { value: 1 } },
      })),
    [uniforms, textures, index]
  );
  useEffect(() => () => (geo.dispose(), mat.dispose(), wet.dispose()), [geo, mat, wet]);
  // instances move between layouts; a fixed, generous bound keeps raycasts from
  // being culled by a sphere cached from an earlier layout
  useEffect(() => {
    if (mesh.current) mesh.current.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e4);
    // the reflection moves with the tiles it reflects
    if (mirror.current) mirror.current.instanceMatrix = mesh.current.instanceMatrix;
  }, []);

  return (
    <>
    <instancedMesh ref={mirror} args={[geo, wet, mine.length]} frustumCulled={false} raycast={() => null} />
    <instancedMesh
      ref={mesh}
      args={[geo, mat, mine.length]}
      frustumCulled={false}
      userData={{ mine }}
      name={`atlas-${index}`}
      onPointerMove={(e) => {
        e.stopPropagation();
        onPick("hover", onControl(e) ? -1 : mine[e.instanceId]);
      }}
      onPointerOut={() => onPick("hover", -1)}
    />
    </>
  );
}

// A frame of light where each project begins, and its reflection.
function Gates({ uniforms }) {
  const meshes = useRef([]);
  const geo = useMemo(() => {
    const g = new THREE.PlaneGeometry(HALF * 2 - 0.02, HALF * 2 - 0.02);
    g.setAttribute("aTint", new THREE.InstancedBufferAttribute(new Float32Array(ACCENTS.flatMap((c) => c.toArray())), 3));
    return g;
  }, []);
  const mats = useMemo(
    () => [0, 1].map((uMirror) => new THREE.ShaderMaterial({ vertexShader: gateVertex, fragmentShader: gateFragment, uniforms: { ...uniforms, uMirror: { value: uMirror } }, transparent: true, depthWrite: false, premultipliedAlpha: true, blending: THREE.NormalBlending })),
    [uniforms]
  );
  useEffect(() => {
    const m = new THREE.Matrix4();
    meshes.current.forEach((o) => {
      for (let i = 0; i < COUNT; i++) o.setMatrixAt(i, m.makeTranslation(0, 0, -i * DEPTH));
      o.instanceMatrix.needsUpdate = true;
    });
    return () => (geo.dispose(), mats.forEach((x) => x.dispose()));
  }, [geo, mats]);
  return mats.map((mat, i) => <instancedMesh key={i} ref={(o) => o && (meshes.current[i] = o)} args={[geo, mat, COUNT]} frustumCulled={false} raycast={() => null} />);
}

function Scene({ textures, view }) {
  const router = useRouter();
  const { camera, scene, gl, setDpr } = useThree();
  const tiles = manifest.tiles;
  const length = tunnelLength(COUNT, DEPTH);
  // a fresh visit (or Back from a case study) starts still, in the chosen view
  const first = useMemo(() => {
    Object.assign(state, { view, busy: false, progress: 0 });
    state.morph.t = 1;
    return poses(view);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  const from = useRef(first);
  const frames = useRef({ n: 0, dts: [], slow: false }); // slow: the answer is known
  const owners = useRef(null); // instance -> [mesh, index in mesh]
  const settled = useRef(false);
  const to = useRef(from.current);
  const hover = useRef({ id: -1 });
  const firstSegment = useRef(null);
  const uniforms = useMemo(
    () => ({
      uActive: { value: 0 },
      uFog: { value: new THREE.Color(pageColour()) },
      uFogNear: { value: 3 },
      uFogFar: { value: FOG_FAR.tunnel },
      uSpeed: { value: 0 },
      uFocus: { value: 1 },
      uHover: { value: -1 },
      uLift: { value: 0 },
    }),
    []
  );

  useEffect(() => {
    firstSegment.current = document.querySelector('[data-segment="0"]');
    const move = (e) => {
      state.pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      state.pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    // a click anywhere on the page opens the tile under the pointer, unless it
    // was on a real link or control (R3F's own click misses in the tunnel,
    // where the markup sits over the canvas; its hover does not)
    const down = { x: 0, y: 0 };
    const ray = new THREE.Raycaster();
    const ndc = new THREE.Vector2();
    const press = (e) => Object.assign(down, { x: e.clientX, y: e.clientY });
    const click = (e) => {
      if (e.button !== 0 || e.defaultPrevented) return;
      if (e.target.closest?.("a, button, input, [role=radio], [role=dialog]")) return;
      if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 6) return; // a drag, not a click
      // raycast at the click point ourselves: R3F's hover can be reset by its
      // own pointerdown handling in the tunnel, where the markup sits over the canvas
      const r = gl.domElement.getBoundingClientRect();
      ndc.set(((e.clientX - r.left) / r.width) * 2 - 1, -((e.clientY - r.top) / r.height) * 2 + 1);
      camera.updateMatrixWorld();
      ray.setFromCamera(ndc, camera);
      const meshes = [];
      scene.traverse((o) => o.isInstancedMesh && o.userData.mine && meshes.push(o));
      const [hit] = ray.intersectObjects(meshes, false);
      const i = hit ? hit.object.userData.mine[hit.instanceId] : hover.current.id;
      if (i >= 0) pick.current("open", i);
    };
    window.addEventListener("pointerdown", press, { passive: true });
    window.addEventListener("click", click);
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
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", press);
      window.removeEventListener("click", click);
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

  const pick = useRef(null);
  const flight = useRef(0);
  // leaving the page mid-flight: no late navigation, no tween writing into the
  // next visit, and the accent goes back to the site's own
  useEffect(
    () => () => {
      clearTimeout(flight.current);
      gsap.killTweensOf(camera.position);
      gsap.killTweensOf(state.morph);
      for (const k of ["--a", "--a-light"]) document.documentElement.style.removeProperty(k);
    },
    [camera]
  );
  const onPick = (pick.current = (kind, i) => {
    if (i >= 0 && onFloor(i)) i = -1;
    if (kind === "hover") {
      if (hover.current.id === i) return;
      hover.current.id = i;
      uniforms.uHover.value = i;
      uniforms.uLift.value = 0;
      gl.domElement.style.cursor = i >= 0 ? "pointer" : "";
      document.body.style.cursor = i >= 0 ? "pointer" : "";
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
    flight.current = setTimeout(() => router.push(`/work/${SLUGS[INST.seg[i]]}`), 480);
  });

  const m = useMemo(() => new THREE.Matrix4(), []);
  const scale = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const n = useMemo(() => new THREE.Vector3(), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, dt) => {
    // a device that can't keep up gets fewer pixels first, step by step, and
    // the index only if it is still unusable at the lowest step. Judged by the
    // median of 90 frames after a 1.5 s warm-up (uploads and shader compiles
    // make the first frames long on every device)
    const f = frames.current;
    // while the opening story is on stage two canvases share the time: wait
    if (onStage().length) f.start = undefined;
    else f.start ??= performance.now();
    if (f.start && !f.slow && f.n < 90 && performance.now() - f.start > 1500 && dt < 0.25) {
      f.n++;
      f.dts.push(dt);
      if (f.n === 90) {
        const median = f.dts.sort((a, b) => a - b)[45];
        if (median <= 0.03) f.slow = true; // fast enough: stop measuring
        else if (gl.getPixelRatio() > 0.6) {
          setDpr(Math.max(0.6, gl.getPixelRatio() * 0.7));
          Object.assign(f, { n: 0, dts: [], start: performance.now() });
        } else {
          f.slow = true;
          if (median > 0.09) window.dispatchEvent(new Event("corridor:slow"));
        }
      }
    }
    const r = measure(firstSegment.current);
    if (r) state.progress = (window.innerHeight / 2 - r.top) / (r.height * COUNT);
    const { index } = segmentAt(state.progress, COUNT);
    if (index !== state.active) {
      state.active = index;
      for (const [k, v] of Object.entries(accentVars(PROJECTS[index].accent))) document.documentElement.style.setProperty(k, v);
    }
    const k = 1 - Math.exp(-dt * 6);
    uniforms.uActive.value += (state.active - uniforms.uActive.value) * k;
    uniforms.uFocus.value += ((state.view === "tunnel" ? 1 : 0) - uniforms.uFocus.value) * k;
    uniforms.uFogFar.value += (FOG_FAR[state.view] - uniforms.uFogFar.value) * k;

    // tiles: blend between layouts, hovered tile lifts off its wall. Matrices
    // are only rewritten while something moves: during a morph (all of them)
    // or while a tile is lifting or settling (just that one).
    const place = (o, j, i) => {
      const a = from.current[i];
      const b = to.current[i];
      q.copy(a.q).slerp(b.q, state.morph.t);
      v.copy(a.p).lerp(b.p, state.morph.t);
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
    uniforms.uLift.value += ((hover.current.id >= 0 ? 1 : 0) - uniforms.uLift.value) * k;

    if (state.busy) return;
    // camera: down the corridor with the scroll; other views orbit from outside
    const sx = state.pointer.x * 0.12;
    const sy = -state.pointer.y * 0.08;
    let tx, ty, tz, lx, ly, lz;
    let speed = 0;
    if (state.view === "tunnel") {
      // before the first project the camera drifts just inside the mouth, so the
      // walls already fill the laptop's screen when the story flies through it
      const at = state.progress * COUNT;
      // and after the last one it falls back, as the view leaves the screen
      tz = DEPTH * (at > COUNT - 0.5 ? 1.15 - COUNT + (at - COUNT + 0.5) * 1.5 : at > 0.5 ? 0.65 - at : 0.15 + Math.min(2, 0.5 - at) * 0.015);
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
    if (state.view === "tunnel") speed = Math.max(-1, Math.min(1, (tz - camera.position.z) / 4));
    camera.position.x += (tx - camera.position.x) * c;
    camera.position.y += (ty - camera.position.y) * c;
    camera.position.z += (tz - camera.position.z) * c;
    look.set(lx, ly, lz);
    camera.lookAt(look);
    // speed opens the lens a little and leans the view into the pointer's side
    uniforms.uSpeed.value += (speed - uniforms.uSpeed.value) * k;
    const fast = Math.abs(uniforms.uSpeed.value);
    if (state.view === "tunnel") camera.rotateZ(-state.pointer.x * 0.02 * (1 + fast * 2));
    const fov = 62 + fast * 13;
    if (Math.abs(camera.fov - fov) > 0.02) {
      camera.fov = fov;
      camera.updateProjectionMatrix();
    }
  });

  return (
    <>
      {manifest.atlases.map((a, i) => (
        <AtlasTiles key={a.src} index={i} tiles={tiles} textures={textures} uniforms={uniforms} onPick={onPick} />
      ))}
      <VideoWall inst={INST} half={HALF} state={state} uniforms={uniforms} tints={ACCENTS} />
      <Gates uniforms={uniforms} />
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
      // nothing to draw while the opening story covers the whole screen
      if (run.current && !document.hidden && !onStage().includes("covers")) advance(timestamp / 1000);
    };
    frame.render(tick, true);
    return () => cancelFrame(tick);
  }, [advance, run]);
  return null;
}

// a new canvas for a new theme: the fog and the light are built in
export default function CorridorCanvas(props) {
  const light = useLight();
  return <Themed key={light ? "light" : "dark"} {...props} />;
}

function Themed({ view = "tunnel", onProgress }) {
  const run = useRef(true);
  // unmounting makes R3F drop the context itself; that is not a failure
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  const textures = useMemo(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const loader = new THREE.TextureLoader();
    return manifest.atlases.map((a) => {
      const t = loader.load(coarse ? a.srcMobile : a.src, () => onProgress?.(), undefined, () => onProgress?.());
      t.colorSpace = THREE.SRGBColorSpace;
      t.flipY = false;
      t.anisotropy = 4;
      return t;
    });
  }, [onProgress]);
  useEffect(() => () => textures.forEach((t) => t.dispose()), [textures]);

  // stop drawing once the corridor has scrolled away (index, contact, footer):
  // a 1px marker at the top of the index says when
  useEffect(() => {
    const end = document.getElementById("index");
    if (!end) return;
    const mark = document.createElement("div");
    mark.setAttribute("aria-hidden", "true");
    mark.style.cssText = "position:absolute;top:0;left:0;width:1px;height:1px;pointer-events:none";
    end.prepend(mark);
    // the observed area reaches far below the screen, so the only edge the
    // marker can cross is the top one, even on a jump straight past it
    const io = new IntersectionObserver(
      ([e]) => {
        run.current = e.isIntersecting;
        if (!run.current) window.dispatchEvent(new Event("corridor:offscreen"));
      },
      { rootMargin: "0px 0px 100000px 0px" }
    );
    io.observe(mark);
    return () => (io.disconnect(), mark.remove());
  }, []);

  return (
    <div aria-hidden="true" className="fixed inset-0 z-0">
      <Canvas
        frameloop="never"
        eventSource={typeof document !== "undefined" ? document.body : undefined}
        eventPrefix="client"
        dpr={[1, window.matchMedia("(pointer: coarse)").matches ? 1.5 : 2]}
        camera={{ fov: 62, near: 0.05, far: 60, position: [0, 0, DEPTH] }}
        gl={{ antialias: true, powerPreference: "high-performance", alpha: false }}
        onCreated={({ gl }) => {
          gl.setClearColor(pageColour());
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            if (!alive.current) return;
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
