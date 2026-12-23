"use client";

import { useEffect, useRef, useState } from "react";
import { PROJECTS, thumbOf } from "@/lib/projects";
import { PRESETS } from "@/lib/corridor/presets";
import Showcase from "@/components/case/Showcase";

const posterOf = (p) => p.poster ?? p.screens?.[3]?.src ?? p.deck?.[0]?.src;
const PRESET_NAMES = {
  coverRing: "Cover ring",
  sphereWall: "Sphere wall",
  cardTunnel: "Card tunnel",
  spiralStream: "Spiral stream",
  isoCascade: "Iso cascade",
  stairway: "Stairway",
  orbit: "Orbit",
  fanDeck: "Fan deck",
  gridDive: "Grid dive",
};
const select =
  "h-11 rounded-full border border-ink/15 bg-bg px-4 font-mono text-[12px] uppercase tracking-[0.1em] text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

// 1. Any project's frames in any of the nine showcase presets.
export function PresetPlayground() {
  const [slug, setSlug] = useState("krave");
  const [preset, setPreset] = useState("sphereWall");
  const project = PROJECTS.find((p) => p.slug === slug);
  return (
    <div>
      <div className="flex flex-wrap gap-3">
        <label className="sr-only" htmlFor="pp-project">
          Project
        </label>
        <select id="pp-project" className={select} value={slug} onChange={(e) => setSlug(e.target.value)}>
          {PROJECTS.map((p) => (
            <option key={p.slug} value={p.slug}>
              {p.name}
            </option>
          ))}
        </select>
        <label className="sr-only" htmlFor="pp-preset">
          Preset
        </label>
        <select id="pp-preset" className={select} value={preset} onChange={(e) => setPreset(e.target.value)}>
          {PRESETS.map((n) => (
            <option key={n} value={n}>
              {PRESET_NAMES[n]}
            </option>
          ))}
        </select>
      </div>
      <div className="relative mt-6 h-[min(70svh,640px)] overflow-hidden rounded-[14px] bg-bg ring-1 ring-ink/10">
        <Showcase key={`${slug}-${preset}`} project={project} preset={preset} lift={0} dist={1.3} />
      </div>
    </div>
  );
}

// 3. Posters left along the pointer's path; touch scatters them on a tap.
export function ImageTrail() {
  const box = useRef(null);
  const [items, setItems] = useState([]);
  const last = useRef({ x: 0, y: 0, n: 0 });
  const reduce = useRef(false);
  const [still, setStill] = useState(false);
  const timers = useRef(new Set());
  useEffect(() => {
    reduce.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    setStill(reduce.current);
    const live = timers.current;
    return () => live.forEach(clearTimeout);
  }, []);
  const drop = (x, y) => {
    const n = ++last.current.n;
    const p = PROJECTS[n % PROJECTS.length];
    setItems((list) => [...list.slice(-11), { id: n, x, y, src: thumbOf(p), name: p.name }]);
    const id = setTimeout(() => {
      timers.current.delete(id);
      setItems((list) => list.filter((i) => i.id !== n));
    }, 1100);
    timers.current.add(id);
  };
  // until someone moves over it, the trail draws itself along a slow loop, so
  // the box is never an empty rectangle
  const idleUntil = useRef(0);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let timer;
    let t = 0;
    const tick = () => {
      const el = box.current;
      if (el && performance.now() > idleUntil.current) {
        t += 0.35;
        const { width: w, height: h } = el.getBoundingClientRect();
        drop(w / 2 + Math.sin(t) * w * 0.34, h / 2 + Math.sin(t * 1.7) * h * 0.28);
      }
    };
    const io = new IntersectionObserver(([e]) => {
      clearInterval(timer);
      if (e.isIntersecting) timer = setInterval(tick, 260);
    });
    io.observe(box.current);
    return () => (io.disconnect(), clearInterval(timer));
    // drop only touches refs and state setters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const move = (e) => {
    idleUntil.current = performance.now() + 2500;
    if (reduce.current || e.pointerType !== "mouse") return;
    const r = box.current.getBoundingClientRect();
    const x = e.clientX - r.left;
    const y = e.clientY - r.top;
    if (Math.hypot(x - last.current.x, y - last.current.y) < 70) return;
    last.current.x = x;
    last.current.y = y;
    drop(x, y);
  };
  const tap = (e) => {
    idleUntil.current = performance.now() + 2500;
    if (reduce.current) return;
    const r = box.current.getBoundingClientRect();
    for (let k = 0; k < 5; k++) drop(e.clientX - r.left + (Math.random() - 0.5) * 160, e.clientY - r.top + (Math.random() - 0.5) * 120);
  };
  return (
    <div
      ref={box}
      onPointerMove={move}
      onPointerDown={(e) => e.pointerType !== "mouse" && tap(e)}
      className="relative h-[min(60svh,520px)] cursor-crosshair touch-pan-y overflow-hidden rounded-[14px] bg-surface ring-1 ring-ink/10"
    >
      {still ? (
        // reduced motion: a still of what the trail leaves behind
        <img src={posterOf(PROJECTS[0])} alt="" className="absolute inset-0 h-full w-full object-cover opacity-70" />
      ) : (
        <p className="pointer-events-none absolute inset-0 grid place-items-center px-6 text-center font-display tracking-[-0.035em] text-[clamp(1.4rem,3vw,2.4rem)] font-semibold text-ink/15">
          <span className="[@media(pointer:coarse)]:hidden">Move the pointer here</span>
          <span className="hidden [@media(pointer:coarse)]:inline">Tap here</span>
        </p>
      )}
      {items.map((i) => (
        <img
          key={i.id}
          src={i.src}
          alt=""
          width={220}
          height={138}
          className="trail-item pointer-events-none absolute h-auto w-[220px] -translate-x-1/2 -translate-y-1/2 rounded-[8px] shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)]"
          style={{ left: i.x, top: i.y }}
        />
      ))}
    </div>
  );
}

// 4. Two frames of a project; a grid of cells flips from one to the other.
export function MosaicWipe({ slug = "elysium-3d-store" }) {
  const p = PROJECTS.find((x) => x.slug === slug);
  const [b, setB] = useState(false);
  const pointer = useRef("");
  const cols = 10;
  const rows = 6;
  const a1 = posterOf(p);
  const a2 = posterOf(PROJECTS[(PROJECTS.indexOf(p) + 1) % PROJECTS.length]); // landscape, like the first
  return (
    <button
      type="button"
      aria-pressed={b}
      aria-label="Flip between two frames"
      // a mouse flips on hover; touch and the keyboard flip on press
      onPointerDown={(e) => (pointer.current = e.pointerType)}
      onClick={() => {
        if (pointer.current !== "mouse") setB((v) => !v);
        pointer.current = "";
      }}
      onPointerEnter={(e) => e.pointerType === "mouse" && setB(true)}
      onPointerLeave={(e) => e.pointerType === "mouse" && setB(false)}
      className="relative block aspect-[16/10] w-full overflow-hidden rounded-[14px] ring-1 ring-ink/10"
      style={{ display: "grid", gridTemplateColumns: `repeat(${cols}, 1fr)`, gridTemplateRows: `repeat(${rows}, 1fr)`, perspective: "900px" }}
    >
      {Array.from({ length: cols * rows }, (_, i) => {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const pos = `${(c / (cols - 1)) * 100}% ${(r / (rows - 1)) * 100}%`;
        const delay = `${(c + r) * 28}ms`;
        return (
          <span key={i} className="mosaic-cell relative" style={{ transitionDelay: delay }} data-flipped={b || undefined}>
            <span className="mosaic-face" style={{ backgroundImage: `url(${a1})`, backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: pos }} />
            <span className="mosaic-face mosaic-back" style={{ backgroundImage: `url(${a2})`, backgroundSize: `${cols * 100}% ${rows * 100}%`, backgroundPosition: pos }} />
          </span>
        );
      })}
    </button>
  );
}
