"use client";

import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PROJECTS } from "@/lib/projects";

// The current project's walkthrough, playing on the middle row of both walls
// of its stretch of corridor. One <video>, reused for every project; nothing
// plays on phones, off screen, in a hidden tab or outside the tunnel view.
export default function VideoWall({ inst, half, state }) {
  const mesh = useRef();
  // per project: the instances on the walls' middle row
  const rows = useMemo(
    () =>
      PROJECTS.map((_, s) => {
        const out = [];
        for (let i = 0; i < inst.count; i++) {
          const x = inst.tunnel.pos[i * 3];
          const y = inst.tunnel.pos[i * 3 + 1];
          if (inst.seg[i] === s && Math.abs(y) < 1e-6 && Math.abs(Math.abs(x) - half) < 1e-6) out.push(i);
        }
        return out;
      }),
    [inst, half]
  );
  const max = Math.max(...rows.map((r) => r.length));

  const video = useMemo(() => {
    const v = document.createElement("video");
    Object.assign(v, { muted: true, loop: true, playsInline: true, preload: "none", crossOrigin: "anonymous" });
    v.setAttribute("aria-hidden", "true");
    return v;
  }, []);
  const texture = useMemo(() => {
    const t = new THREE.VideoTexture(video);
    t.colorSpace = THREE.SRGBColorSpace;
    return t;
  }, [video]);
  const material = useMemo(
    () => new THREE.MeshBasicMaterial({ map: texture, transparent: true, opacity: 0, side: THREE.DoubleSide, toneMapped: false }),
    [texture]
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(1.6, 1), []);
  useEffect(
    () => () => {
      video.pause();
      video.removeAttribute("src");
      video.load();
      texture.dispose();
      material.dispose();
      geo.dispose();
    },
    [video, texture, material, geo]
  );

  const shown = useRef(-1);
  // a hidden tab or a corridor scrolled out of view stops the video; the next
  // frame that wants it starts it again
  useEffect(() => {
    window.__corridorVideo = video; // the page can check what is playing
    const stop = () => {
      video.pause();
      shown.current = -1;
    };
    const onVis = () => document.hidden && stop();
    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("corridor:offscreen", stop);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("corridor:offscreen", stop);
      delete window.__corridorVideo;
    };
  }, [video]);
  const m = useMemo(() => new THREE.Matrix4(), []);
  const n = useMemo(() => new THREE.Vector3(), []);
  const p = useMemo(() => new THREE.Vector3(), []);
  const q = useMemo(() => new THREE.Quaternion(), []);
  const e = useMemo(() => new THREE.Euler(0, 0, 0, "YXZ"), []);
  const one = useMemo(() => new THREE.Vector3(1, 1, 1), []);
  const coarse = useMemo(() => window.matchMedia("(pointer: coarse)").matches, []);

  useFrame((_, dt) => {
    const project = PROJECTS[state.active];
    const want = !coarse && state.view === "tunnel" && state.morph.t === 1 && !document.hidden && project.video ? state.active : -1;
    if (want !== shown.current) {
      shown.current = want;
      material.opacity = 0;
      if (want < 0) video.pause();
      else {
        video.replaceChildren();
        for (const [src, type] of [
          [project.video.replace(/\.mp4$/, ".webm"), 'video/webm; codecs="av01.0.05M.08"'],
          [project.video, "video/mp4"],
        ]) {
          const s = document.createElement("source");
          Object.assign(s, { src, type });
          video.appendChild(s);
        }
        video.load();
        video.play().catch(() => {});
        // place the panels just in front of the wall tiles they cover
        const row = rows[want];
        row.forEach((i, j) => {
          const t = inst.tunnel;
          q.setFromEuler(e.set(t.rot[i * 3], t.rot[i * 3 + 1], t.rot[i * 3 + 2], "YXZ"));
          n.set(0, 0, 1).applyQuaternion(q);
          p.set(t.pos[i * 3], t.pos[i * 3 + 1], t.pos[i * 3 + 2]).addScaledVector(n, 0.012);
          mesh.current.setMatrixAt(j, m.compose(p, q, one));
        });
        mesh.current.count = row.length;
        mesh.current.instanceMatrix.needsUpdate = true;
      }
    }
    // fade in once frames are actually arriving
    const target = shown.current >= 0 && video.readyState >= 2 ? 1 : 0;
    material.opacity += (target - material.opacity) * (1 - Math.exp(-dt * 4));
    if (mesh.current) mesh.current.visible = material.opacity > 0.01;
  });

  return <instancedMesh ref={mesh} args={[geo, material, max]} frustumCulled={false} raycast={() => null} />;
}
