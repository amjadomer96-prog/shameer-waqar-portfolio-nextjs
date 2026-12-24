"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import manifest from "@/lib/corridor/manifest.json";
import { presetPose } from "@/lib/corridor/presets";
import { pageColour, useLight } from "@/lib/scheme";
import { tileFragment, tileVertex } from "@/components/corridor/tileShader";

// Atlases are shared by every showcase on the site, so switching project or
// preset (the lab) reuses what is already loaded instead of fetching again.
const cache = new Map();
function atlas(src, done) {
  let entry = cache.get(src);
  if (!entry) {
    entry = { ready: false, waiting: new Set() };
    entry.texture = new THREE.TextureLoader().load(
      src,
      () => {
        entry.ready = true;
        entry.waiting.forEach((f) => f());
        entry.waiting.clear();
      },
      undefined,
      () => {
        // a failed atlas still lets the rest show, and is tried again next time
        entry.waiting.forEach((f) => f());
        entry.waiting.clear();
        cache.delete(src);
      }
    );
    entry.texture.colorSpace = THREE.SRGBColorSpace;
    entry.texture.flipY = false;
    entry.texture.anisotropy = 4;
    cache.set(src, entry);
  }
  if (entry.ready) queueMicrotask(done);
  else entry.waiting.add(done);
  return entry.texture;
}

// One project's frames, arranged and moving by a preset.
function Tiles({ slug, preset, accent, textures, pointer, lift, dist }) {
  const frames = useMemo(() => manifest.tiles.filter((t) => t.slug === slug), [slug]);
  // phone-screen projects show each screen once; sites repeat their frames
  const count = frames.length >= 9 || preset === "fanDeck" ? frames.length : 28;
  const items = useMemo(() => Array.from({ length: count }, (_, i) => frames[(i * 3) % frames.length]), [frames, count]);
  const groups = useMemo(() => {
    const by = new Map();
    items.forEach((t, i) => by.set(t.atlas, [...(by.get(t.atlas) ?? []), i]));
    return [...by.entries()];
  }, [items]);
  const uniforms = useMemo(
    () => ({
      uActive: { value: 0 },
      uAccent: { value: new THREE.Color(accent) },
      uFog: { value: new THREE.Color(pageColour()) },
      uFogNear: { value: 7 },
      uFogFar: { value: 34 },
      uFocus: { value: 1 },
      uHover: { value: -1 },
      uLift: { value: 0 },
      uAlpha: { value: 1 }, // left out it is 0, and the tiles add to the page like light
    }),
    [accent]
  );
  const meshes = useRef([]);
  const { camera, size } = useThree();
  // lift the scene into the space above the title: shift the view down so the
  // subject sits in the upper part of the frame (none in the lab's box)
  useEffect(() => {
    // phones stack the text below the showcase, so the subject needs little lift
    const by = size.width < 1024 ? Math.min(lift, 0.08) : lift;
    if (!by) return;
    camera.setViewOffset(size.width, size.height, 0, size.height * by, size.width, size.height);
    return () => camera.clearViewOffset();
  }, [camera, size, lift]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const v = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const s = useMemo(() => new THREE.Vector3(), []);
  const e = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const look = useMemo(() => new THREE.Vector3(), []);

  const poseRef = useRef(null);
  useFrame(({ clock }) => {
    const pose = (poseRef.current = presetPose(preset, count, clock.elapsedTime, poseRef.current));
    groups.forEach(([, ids], g) => {
      const mesh = meshes.current[g];
      if (!mesh) return;
      ids.forEach((i, j) => {
        v.set(pose.pos[i * 3], pose.pos[i * 3 + 1], pose.pos[i * 3 + 2]);
        q.setFromEuler(e.set(pose.rot[i * 3], pose.rot[i * 3 + 1], pose.rot[i * 3 + 2], "YXZ"));
        s.setScalar(pose.scale[i]);
        mesh.setMatrixAt(j, m.compose(v, q, s));
      });
      mesh.instanceMatrix.needsUpdate = true;
    });
    // dist > 1 steps the camera back along its line of sight (the lab's box is
    // smaller than a case study's opener)
    const [lx, ly, lz] = pose.camera.look;
    const [cx, cy, cz] = pose.camera.pos;
    camera.position.set(lx + (cx - lx) * dist + pointer.current.x * 0.35, ly + (cy - ly) * dist - pointer.current.y * 0.25, lz + (cz - lz) * dist);
    camera.lookAt(look.set(lx, ly, lz));
  });

  return groups.map(([atlas, ids], g) => (
    <Group key={atlas} atlas={atlas} ids={ids} items={items} textures={textures} uniforms={uniforms} refs={meshes} g={g} />
  ));
}

function Group({ atlas, ids, items, textures, uniforms, refs, g }) {
  const geo = useMemo(() => {
    const geom = new THREE.PlaneGeometry(1.6, 1);
    const rect = new Float32Array(ids.length * 4);
    ids.forEach((i, k) => {
      const t = items[i];
      rect.set([t.u, t.v, t.uw, t.vh], k * 4);
    });
    geom.setAttribute("aRect", new THREE.InstancedBufferAttribute(rect, 4));
    geom.setAttribute("aSeg", new THREE.InstancedBufferAttribute(new Float32Array(ids.length), 1));
    geom.setAttribute("aIdx", new THREE.InstancedBufferAttribute(new Float32Array(ids.length).fill(-10), 1));
    return geom;
  }, [ids, items]);
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        vertexShader: tileVertex,
        fragmentShader: tileFragment,
        side: THREE.DoubleSide,
        uniforms: { ...uniforms, uMap: { value: textures[atlas] } },
      }),
    [uniforms, textures, atlas]
  );
  useEffect(() => () => (geo.dispose(), mat.dispose()), [geo, mat]);
  return <instancedMesh ref={(r) => (refs.current[g] = r)} args={[geo, mat, ids.length]} frustumCulled={false} />;
}

// The case study's opening showcase. Renders only while on screen; a lost
// WebGL context hands back to the poster underneath.
export default function ShowcaseCanvas(props) {
  const light = useLight();
  return <Themed key={light ? "light" : "dark"} {...props} />;
}

function Themed({ slug, preset, accent, onLost, lift = 0.14, dist = 1 }) {
  // unmounting makes R3F drop the context itself; that is not a failure
  const alive = useRef(true);
  useEffect(() => {
    alive.current = true;
    return () => void (alive.current = false);
  }, []);
  const box = useRef(null);
  const pointer = useRef({ x: 0, y: 0 });
  const [visible, setVisible] = useState(true);
  const [ready, setReady] = useState(false);
  // only the atlases this project's frames live in; the canvas fades in once
  // they have all arrived, so tiles never show blank
  const textures = useMemo(() => {
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    const used = new Set(manifest.tiles.filter((t) => t.slug === slug).map((t) => t.atlas));
    let left = used.size;
    const one = () => --left <= 0 && setReady(true);
    if (!left) queueMicrotask(() => setReady(true));
    return manifest.atlases.map((a, i) => (used.has(i) ? atlas(coarse ? a.srcMobile : a.src, one) : null));
  }, [slug]);
  // free this renderer's copy on the GPU (and its hold on the texture); the
  // image stays cached, and the next showcase uploads it again
  useEffect(() => () => textures.forEach((t) => t?.dispose()), [textures]);

  useEffect(() => {
    const io = new IntersectionObserver(([e]) => setVisible(e.isIntersecting));
    io.observe(box.current);
    const move = (e) => {
      pointer.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.current.y = (e.clientY / window.innerHeight) * 2 - 1;
    };
    window.addEventListener("pointermove", move, { passive: true });
    return () => (io.disconnect(), window.removeEventListener("pointermove", move));
  }, []);

  return (
    <div ref={box} aria-hidden="true" className={`absolute inset-0 transition-opacity duration-700 ${ready ? "opacity-100" : "opacity-0"}`}>
      <Canvas
        frameloop={visible ? "always" : "never"}
        dpr={[1, 1.5]}
        camera={{ fov: 45, near: 0.1, far: 80, position: [0, 0, 10] }}
        gl={{ antialias: true, alpha: false, powerPreference: "high-performance" }}
        onCreated={({ gl }) => {
          gl.setClearColor(pageColour());
          gl.domElement.addEventListener("webglcontextlost", (e) => {
            if (!alive.current) return;
            e.preventDefault();
            onLost?.();
          });
        }}
      >
        {/* a project without tiles keeps its poster */}
        {manifest.tiles.some((t) => t.slug === slug) && (
          <Tiles slug={slug} preset={preset} accent={accent} textures={textures} pointer={pointer} lift={lift} dist={dist} />
        )}
      </Canvas>
    </div>
  );
}
