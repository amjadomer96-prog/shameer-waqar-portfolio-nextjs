"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useSpring, useTransform, useVelocity } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { PROJECTS, teaserOf } from "@/lib/projects";
import { hexToTriplet } from "@/lib/field";
import Reveal from "@/components/motion/Reveal";
import { useReduced } from "@/components/motion/useReduced";

const FOLLOW = { stiffness: 220, damping: 26, mass: 0.6 };

function Preview({ p, on }) {
  const ref = useRef(null);
  const { src, poster } = teaserOf(p);
  useEffect(() => {
    if (on) ref.current.play().catch(() => {});
    else ref.current.pause();
  }, [on]);
  return (
    <video ref={ref} muted loop playsInline preload="auto" poster={poster} className="h-full w-full object-cover">
      <source src={src.replace(/\.mp4$/, ".webm")} type="video/webm" />
      <source src={src} type="video/mp4" />
    </video>
  );
}

/*
  The work as an index: one row per project, each a link to its case study.
  With a mouse, a preview of the hovered project follows the pointer and
  leans in 3D with its speed. On touch it is a plain list.
*/
export default function WorkIndex() {
  const box = useRef(null);
  const reduce = useReduced();
  const [active, setActive] = useState(null);
  // previews load the first time their row is hovered, not all at once
  const [seen, setSeen] = useState(() => new Set());
  const show = (i) => {
    setActive(i);
    setSeen((s) => (s.has(i) ? s : new Set(s).add(i)));
  };
  const x = useSpring(0, FOLLOW);
  const y = useSpring(0, FOLLOW);
  const rotate = useTransform(useVelocity(x), [-1800, 1800], [-9, 9], { clamp: true });
  const rotateX = useTransform(useVelocity(y), [-1500, 1500], [10, -10], { clamp: true });

  const place = (e, jump) => {
    const r = box.current?.getBoundingClientRect();
    if (!r) return;
    const px = e.clientX - r.left;
    const py = e.clientY - r.top;
    if (jump) {
      x.jump(px);
      y.jump(py);
    } else {
      x.set(px);
      y.set(py);
    }
  };

  const preview = !reduce && (
    <motion.div
      aria-hidden="true"
      style={{ x, y }}
      className="pointer-events-none absolute left-0 top-0 z-10 hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      {/* the card floats just above the pointer, clear of the row being read */}
      <div className="-translate-x-1/2 -translate-y-full pb-7">
        <motion.div
          style={{ rotate, rotateX, transformPerspective: 900, transformOrigin: "50% 100%" }}
          initial={false}
          animate={{ opacity: active === null ? 0 : 1, scale: active === null ? 0.86 : 1 }}
          transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="relative w-[380px] overflow-hidden rounded-[14px] bg-surface shadow-[0_40px_80px_-30px_rgb(0_0_0/0.9)] ring-1 ring-ink/10">
            {/* the hovered project's teaser; the still shows until it plays */}
            {PROJECTS.map((p, i) => (
              <div key={p.slug} className={`aspect-[16/10] ${i === active ? "relative opacity-100" : "absolute inset-0 opacity-0"} transition-opacity duration-200`}>
                {seen.has(i) && <Preview p={p} on={i === active} />}
              </div>
            ))}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );

  return (
    <div
      ref={box}
      className="relative mt-14 overflow-x-clip"
      onPointerEnter={(e) => e.pointerType === "mouse" && place(e, true)}
      onPointerMove={(e) => e.pointerType === "mouse" && place(e, false)}
      onPointerLeave={() => setActive(null)}
    >
      {preview}
      <ol className="group/list border-t border-ink/10">
        {PROJECTS.map((p, i) => (
          <Reveal as="li" key={p.slug} delay={0.06 * i} className="border-b border-ink/10">
            <a
              href={`/work/${p.slug}`}
              onPointerEnter={() => show(i)}
              onFocus={() => setActive(null)}
              style={{ "--accent": hexToTriplet(p.accent) }}
              className="group grid grid-cols-[2.25rem_minmax(0,1fr)_auto] items-center gap-x-4 py-6 transition-opacity duration-300 group-hover/list:opacity-45 hover:!opacity-100 focus-visible:!opacity-100 sm:py-7 md:grid-cols-[3rem_minmax(0,1fr)_minmax(0,13rem)_auto] md:gap-x-8"
            >
              <span className="self-start pt-[0.9em] font-mono text-[12px] text-muted md:pt-[1.4em]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <span className="min-w-0">
                <span className="block text-[clamp(2.1rem,6.2vw,5.2rem)] font-semibold leading-[0.95] tracking-[-0.05em] transition-[color,transform] duration-300 ease-land group-hover:translate-x-2 group-hover:text-accent">
                  {p.name}
                  <sup className="ml-2 align-super font-mono text-[11px] font-normal tracking-normal text-muted">{p.year}</sup>
                </span>
                <span className="mt-2 block text-[14px] text-muted md:hidden">{p.kind}</span>
              </span>
              <span className="hidden text-[15px] leading-snug text-muted md:block">
                {p.kind}
                <span className="mt-1 block font-mono text-[12px] text-ink/50">{p.stack.slice(0, 3).join(" / ")}</span>
              </span>
              <span className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 text-muted transition-[transform,color,border-color,background-color] duration-300 ease-land group-hover:rotate-45 group-hover:border-accent/50 group-hover:bg-accent/10 group-hover:text-accent">
                <ArrowUpRight size={18} aria-hidden="true" />
              </span>
              <span className="sr-only">Read the case study</span>
            </a>
          </Reveal>
        ))}
      </ol>
    </div>
  );
}