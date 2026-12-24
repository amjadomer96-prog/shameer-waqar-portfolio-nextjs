"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useSpring } from "motion/react";
import { useLight } from "@/lib/scheme";
import { whenEngaged } from "@/lib/whenEngaged";

const SCENES = { stars: () => import("./stars"), layers: () => import("./layers"), laptop: () => import("./laptop"), keyboard: () => import("./keyboard"), rain: () => import("./rain"), skills: () => import("./skills") };

// A decorative three.js scene that fills its parent. Loads on the visitor's
// first move (or after a few seconds); reduced motion gets one still frame.
export function Scene({ name, className = "" }) {
  const ref = useRef(null);
  const [ready, setReady] = useState(false);
  const light = useLight();
  useEffect(() => {
    let stop;
    let gone = false;
    let cancel;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const begin = async () => {
      const { default: start } = await SCENES[name]();
      if (gone || !ref.current) return;
      try {
        stop = start(ref.current, { still });
        setReady(true);
      } catch {
        // no WebGL: the page simply has no backdrop
      }
    };
    // scenes far down the page are only built as they come near
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cancel = whenEngaged(begin, 2500);
      },
      { rootMargin: "40% 0px" }
    );
    io.observe(ref.current);
    return () => {
      gone = true;
      io.disconnect();
      cancel?.();
      stop?.();
      setReady(false);
    };
  }, [name, light]);
  return (
    <div aria-hidden="true" className={`pointer-events-none transition-opacity duration-1000 ${ready ? "opacity-100" : "opacity-0"} ${className}`}>
      <canvas key={light} ref={ref} className="block h-full w-full" />
    </div>
  );
}

// Behind every page but the home page, which has the corridor there.
export function Backdrop() {
  return usePathname() === "/" ? null : <Scene name="stars" className="fixed inset-0 -z-10" />;
}

// A ring that trails the pointer, opens over links and names what a click does
// on [data-cursor]. The system pointer stays. Mouse only.
export function Cursor() {
  const [on, setOn] = useState(false);
  const [over, setOver] = useState(null);
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const spring = { stiffness: 420, damping: 34, mass: 0.5 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setOn(true);
      const hit = e.target.closest?.("a, button, [data-cursor]");
      setOver(hit ? (hit.dataset.cursor ?? "") : null);
    };
    const leave = () => setOn(false);
    window.addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      window.removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);
  return (
    <motion.div aria-hidden="true" style={{ x: sx, y: sy }} className="pointer-events-none fixed left-0 top-0 z-skip hidden [@media(hover:hover)_and_(pointer:fine)]:block">
      <span
        className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border text-[13px] font-medium transition-[width,height,background-color,border-color,opacity] duration-200 ease-snap ${on ? "opacity-100" : "opacity-0"} ${
          over ? "h-20 w-20 border-accent bg-accent text-bg" : over === "" ? "h-12 w-12 border-accent" : "h-9 w-9 border-ink/35"
        }`}
      >
        {over}
      </span>
    </motion.div>
  );
}
