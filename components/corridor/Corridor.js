"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import gsap from "gsap";
import manifest from "@/lib/corridor/manifest.json";
import { PROJECTS } from "@/lib/projects";

const CorridorCanvas = dynamic(() => import("./CorridorCanvas"), { ssr: false });

// A small counter, 01 to 15, that follows the real loading of the corridor's
// images. It never covers the page and never outlives the load; repeat visits
// in the same session skip it.
function Loader({ progress, done }) {
  const el = useRef(null);
  const shown = useRef({ n: 1 });
  useEffect(() => {
    const target = Math.max(1, Math.round(progress * PROJECTS.length));
    const tw = gsap.to(shown.current, {
      n: target,
      duration: 0.6,
      ease: "power2.out",
      onUpdate: () => {
        if (el.current) el.current.textContent = String(Math.round(shown.current.n)).padStart(2, "0");
      },
    });
    return () => tw.kill();
  }, [progress]);
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none fixed bottom-6 left-[clamp(16px,3vw,40px)] z-nav font-mono text-[11px] uppercase tracking-[0.16em] text-muted transition-opacity duration-500 ${
        done ? "opacity-0" : "opacity-100"
      }`}
    >
      Building the corridor <span ref={el} className="tabular-nums text-ink">01</span> / {PROJECTS.length}
    </div>
  );
}

// Loads the 3D corridor once the page is idle after loading, so the markup,
// fonts and first paint never wait for three.js. Reduced motion keeps the
// plain page. (The full capability check comes with the view switcher.)
export default function Corridor() {
  const [ready, setReady] = useState(false);
  const [loaded, setLoaded] = useState(0);
  const [quiet, setQuiet] = useState(true);
  const total = manifest.atlases.length;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setQuiet(sessionStorage.getItem("corridorSeen") === "1");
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
  }, []);

  const onProgress = useCallback(() => setLoaded((n) => n + 1), []);
  const done = loaded >= total;
  useEffect(() => {
    if (done) sessionStorage.setItem("corridorSeen", "1");
  }, [done]);

  return (
    <>
      {ready && <CorridorCanvas onProgress={onProgress} />}
      {ready && !quiet && <Loader progress={(loaded + 0.35) / (total + 0.35)} done={done} />}
    </>
  );
}
