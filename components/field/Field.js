"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const ParticleField = dynamic(() => import("./ParticleField"), { ssr: false });

function supportsWebGL2() {
  try {
    return !!document.createElement("canvas").getContext("webgl2");
  } catch {
    return false;
  }
}

// Loads three.js after the first interaction. Skipped entirely for reduced motion or
// when WebGL2 is missing; the page is complete without it.
export default function Field() {
  const [config, setConfig] = useState(null);
  const [active, setActive] = useState(true);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !supportsWebGL2()) return;
    const coarse = window.matchMedia("(pointer: coarse)").matches;
    // Wait for the visitor's first move, scroll, touch or key (or a few
    // seconds), then for idle time, so loading never competes with first paint
    // and hydration.
    const events = ["pointermove", "pointerdown", "wheel", "scroll", "touchstart", "keydown"];
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200));
    let idleId;
    let started = false;
    const start = () => {
      if (started) return;
      started = true;
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
      idleId = idle(() => setConfig(coarse ? { count: 7000, maxDpr: 1.5 } : { count: 18000, maxDpr: 2 }));
    };
    events.forEach((e) => window.addEventListener(e, start, { passive: true, once: true }));
    const timer = setTimeout(start, 4000);
    return () => {
      events.forEach((e) => window.removeEventListener(e, start));
      clearTimeout(timer);
      if (idleId) (window.cancelIdleCallback ?? clearTimeout)(idleId);
    };
  }, []);

  // stop rendering while the tab is hidden
  useEffect(() => {
    const onVis = () => setActive(document.visibilityState === "visible");
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);

  if (!config) return null;
  return <ParticleField {...config} active={active} />;
}
