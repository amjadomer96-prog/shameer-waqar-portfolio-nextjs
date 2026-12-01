"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import manifest from "@/lib/corridor/manifest.json";
import { VIEWS, chooseView } from "@/lib/corridor/view";
import { PROJECTS } from "@/lib/projects";
import ViewSwitcher from "./ViewSwitcher";

const CorridorCanvas = dynamic(() => import("./CorridorCanvas"), { ssr: false });
const OFF = "3D views are off on this device";

// sessionStorage can be blocked (privacy settings); the page works without it
const store = {
  get: (k) => {
    try {
      return sessionStorage.getItem(k);
    } catch {
      return null;
    }
  },
  set: (k, v) => {
    try {
      sessionStorage.setItem(k, v);
    } catch {}
  },
};

// A small counter, 01 to 15, that follows the real loading of the corridor's
// images. It never covers the page and never outlives the load; repeat visits
// in the same session skip it.
function Loader({ progress, done }) {
  const el = useRef(null);
  const shown = useRef(1);
  // count up towards the real progress (a plain frame loop; no animation library)
  useEffect(() => {
    const target = Math.max(1, Math.round(progress * PROJECTS.length));
    let raf;
    const step = () => {
      shown.current += (target - shown.current) * 0.12;
      if (Math.abs(target - shown.current) < 0.05) shown.current = target;
      if (el.current) el.current.textContent = String(Math.round(shown.current)).padStart(2, "0");
      if (shown.current !== target) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [progress]);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-6 left-[clamp(16px,3vw,40px)] z-nav rounded-full bg-bg/70 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted backdrop-blur-md transition-opacity duration-500 ${
        done ? "opacity-0" : "opacity-100"
      }`}
    >
      Building the corridor <span ref={el} className="tabular-nums text-ink">01</span> / {PROJECTS.length}
    </div>
  );
}

// The project under the pointer, named, in the sphere and spiral views.
function HoverLabel() {
  const [slug, setSlug] = useState(null);
  useEffect(() => {
    const on = (e) => setSlug(e.detail);
    window.addEventListener("corridor:hover", on);
    return () => window.removeEventListener("corridor:hover", on);
  }, []);
  const p = PROJECTS.find((x) => x.slug === slug);
  return (
    <p
      aria-hidden="true"
      className={`pointer-events-none fixed inset-x-0 bottom-24 z-nav text-center font-display text-[clamp(1.6rem,4vw,3.2rem)] font-extrabold uppercase leading-none transition-opacity duration-200 [text-shadow:0_2px_24px_rgb(10_11_13/0.9)] ${
        p ? "opacity-100" : "opacity-0"
      }`}
    >
      {p?.name ?? ""}
    </p>
  );
}

// The corridor and its views. Decides which view to open with (safe first),
// keeps the URL and the session in step with the switcher, and drops to the
// plain index when 3D can't run.
export default function Corridor() {
  const [view, setView] = useState(null);
  const [note, setNote] = useState(null);
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [quiet, setQuiet] = useState(true);
  const forced = useRef(false);
  const total = manifest.atlases.length;

  // first view: reduced motion and no WebGL get the index
  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let webgl = false;
    try {
      webgl = !!document.createElement("canvas").getContext("webgl2");
    } catch {}
    const query = new URLSearchParams(window.location.search).get("view");
    forced.current = VIEWS.includes(query) && query !== "index"; // a view asked for in the URL is kept
    const first = chooseView({ reduce, webgl, slowFps: false, query, stored: store.get("corridorView") });
    setView(first);
    if (!webgl && !reduce) setNote(OFF);
    setQuiet(store.get("corridorSeen") === "1");
  }, []);

  // the page follows the view
  useEffect(() => {
    if (!view) return;
    const main = document.querySelector("main[data-corridor]");
    if (main) main.dataset.view = view;
    window.__corridor?.setView?.(view);
  }, [view]);

  const change = useCallback((next) => {
    setView(next);
    store.set("corridorView", next);
    const url = new URL(window.location.href);
    url.searchParams.set("view", next);
    window.history.replaceState(null, "", url);
    if (next === "index") requestAnimationFrame(() => document.getElementById("index")?.scrollIntoView({ block: "start" }));
  }, []);

  // 3D loads once the page is idle after loading
  useEffect(() => {
    if (!view || view === "index" || note) return;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    let id;
    const go = () => (id = idle(() => setReady(true), { timeout: 1500 }));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (id) cancel(id);
    };
  }, [view, note]);

  // when 3D fails or crawls, fall back to the index (unless the URL asked for a view)
  useEffect(() => {
    const lost = () => {
      setNote(OFF);
      setView("index");
    };
    const slow = () => {
      if (forced.current) return;
      setView("index");
    };
    window.addEventListener("corridor:lost", lost);
    window.addEventListener("corridor:slow", slow);
    return () => {
      window.removeEventListener("corridor:lost", lost);
      window.removeEventListener("corridor:slow", slow);
    };
  }, []);

  const onProgress = useCallback(() => setLoaded((n) => n + 1), []);
  const done = loaded >= total;
  useEffect(() => {
    if (done) store.set("corridorSeen", "1");
  }, [done]);

  if (!view) return null;
  const show3d = ready && view !== "index" && !note;
  return (
    <>
      {show3d && <CorridorCanvas view={view} onProgress={onProgress} />}
      {show3d && !quiet && <Loader progress={(loaded + 0.35) / (total + 0.35)} done={done} />}
      {show3d && <HoverLabel />}
      <ViewSwitcher view={view} onChange={change} note={note} />
    </>
  );
}
