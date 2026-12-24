"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { motion, useMotionValue, useSpring } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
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

// A thin ring that trails the pointer. Over links it opens a little; over work
// ([data-cursor]) it fills with the project's colour and shows an arrow. The
// system pointer stays. Mouse only.
export function Cursor() {
  const [on, setOn] = useState(false);
  const [over, setOver] = useState(null); // null, "link" or "work"
  const [tint, setTint] = useState();
  const x = useMotionValue(-100);
  const y = useMotionValue(-100);
  const spring = { stiffness: 520, damping: 40, mass: 0.45 };
  const sx = useSpring(x, spring);
  const sy = useSpring(y, spring);
  useEffect(() => {
    if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const read = (el) => {
      const hit = el?.closest?.("a, button, [data-cursor]");
      setOver(hit ? (hit.dataset.cursor ? "work" : "link") : null);
      if (hit?.dataset.cursor) setTint(`rgb(${getComputedStyle(hit).getPropertyValue("--accent")})`);
    };
    const move = (e) => {
      x.set(e.clientX);
      y.set(e.clientY);
      setOn(true);
      read(e.target);
    };
    // the page can slide out from under a pointer that stays put
    let due = 0;
    const scroll = () => {
      due ||= setTimeout(() => {
        due = 0;
        if (x.get() >= 0) read(document.elementFromPoint(x.get(), y.get()));
      }, 90);
    };
    const leave = () => setOn(false);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("scroll", scroll, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      clearTimeout(due);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("scroll", scroll);
      document.documentElement.removeEventListener("pointerleave", leave);
    };
  }, [x, y]);
  const work = over === "work";
  return (
    <motion.div aria-hidden="true" style={{ x: sx, y: sy }} className={`pointer-events-none fixed left-0 top-0 z-skip hidden [@media(hover:hover)_and_(pointer:fine)]:block ${work ? "" : "mix-blend-difference"}`}>
      <span
        style={work ? { backgroundColor: tint, borderColor: tint } : undefined}
        className={`absolute grid -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-[1.5px] text-bg transition-[width,height,opacity] duration-300 ease-land ${work ? "h-24 w-24" : over ? "h-11 w-11 border-white" : "h-7 w-7 border-white"} ${!on ? "opacity-0" : work ? "opacity-100" : over ? "opacity-60" : "opacity-40"}`}
      >
        <ArrowUpRight size={34} weight="light" className={`transition-[opacity,scale] duration-300 ease-land ${work ? "" : "scale-50 opacity-0"}`} />
      </span>
    </motion.div>
  );
}
