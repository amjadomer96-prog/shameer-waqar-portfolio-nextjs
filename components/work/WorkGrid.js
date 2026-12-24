"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { accentVars } from "@/lib/field";
import { teaserOf } from "@/lib/projects";
import { useReduced } from "@/components/motion/useReduced";

const ORIGINS = [
  ["all", "All"],
  ["client", "Client"],
  ["studio", "Studio"],
  ["own", "Own product"],
  ["concept", "Concept"],
];
const TYPES = ["Web", "App", "Desktop", "3D", "Store", "AI", "Internal"];
const ORIGIN_LABEL = { client: "Client", studio: "Legit Design Studio", own: "Own product", concept: "Concept" };
const LAYOUTS = [
  ["films", "Films"],
  ["list", "List"],
];
const webm = (src) => src.replace(/\.mp4$/, ".webm");

const chip = (on) =>
  `h-9 rounded-full border px-3.5 text-[13px] transition-colors duration-150 ${
    on ? "border-ink bg-ink text-bg" : "border-ink/15 bg-bg/60 text-muted hover:border-ink/40 hover:text-ink"
  }`;

// One project: its film, playing while on screen, with the name under it. The
// picture drifts a little inside its frame as the page moves.
function Film({ p, wide, paused, first }) {
  const box = useRef(null);
  const video = useRef(null);
  const still = useReduced();
  const [seen, setSeen] = useState(false);
  const { scrollYProgress } = useScroll({ target: box, offset: ["start end", "end start"] });
  const y = useTransform(scrollYProgress, [0, 1], ["-3.5%", "3.5%"]);
  const { src, poster } = teaserOf(p);
  useEffect(() => {
    const near = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), near.disconnect()), { rootMargin: "60% 0px" });
    near.observe(box.current);
    return () => near.disconnect();
  }, []);
  useEffect(() => {
    if (!seen) return;
    const v = video.current;
    v.load(); // the sources have just been added
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !paused ? v.play().catch(() => {}) : v.pause()), { threshold: 0.2 });
    io.observe(v);
    return () => io.disconnect();
  }, [seen, paused]);
  return (
    <a href={`/work/${p.slug}`} data-cursor="Open" className="group block">
      <span ref={box} className={`relative block aspect-[16/10] overflow-hidden rounded-[14px] bg-surface ${wide ? "md:aspect-[2/1]" : ""}`}>
        <motion.video
          ref={video}
          style={still ? undefined : { y, scale: 1.08 }}
          muted
          loop
          playsInline
          preload="none"
          poster={seen || first ? poster : undefined}
          aria-hidden="true"
          className="h-full w-full object-cover"
        >
          {seen && <source src={webm(src)} type="video/webm" />}
          {seen && <source src={src} type="video/mp4" />}
        </motion.video>
        <noscript>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={poster} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </noscript>
      </span>
      <span className="mt-4 flex items-baseline justify-between gap-6">
        <span className={`font-display font-semibold leading-[1.15] tracking-[-0.025em] transition-colors duration-150 group-hover:text-accent ${wide ? "text-[clamp(1.3rem,1.9vw,1.75rem)]" : "text-[clamp(1.2rem,1.5vw,1.4rem)]"}`}>{p.name}</span>
        <span className="shrink-0 text-[15px] text-muted">{p.year}</span>
      </span>
      <span className="mt-1 block text-[15px] text-muted">
        {p.kind}. {ORIGIN_LABEL[p.origin]}.
      </span>
    </a>
  );
}

// Every project, filterable by who it was for and what kind of work it is.
// Every item is in the markup, so without JavaScript the full list shows.
export default function WorkGrid({ projects }) {
  const [origin, setOrigin] = useState("all");
  const [type, setType] = useState(null);
  const [layout, setLayout] = useState("films");
  const [paused, setPaused] = useState(false);
  useEffect(() => setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const shows = (p) => (origin === "all" || p.origin === origin) && (!type || p.types.includes(type));
  const visible = projects.filter(shows);
  const count = visible.length;

  return (
    <section aria-label="All projects" className="mx-auto w-full max-w-wrap px-[var(--gx)] pb-24">
      {/* the filters need JavaScript; without it they are hidden and every project shows */}
      <noscript>
        <style>{"[data-work-filters]{display:none!important}"}</style>
      </noscript>
      <div data-work-filters="" className="relative z-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-ink/10 py-4">
        <div role="group" aria-label="Who it was for" className="flex flex-wrap gap-1.5">
          {ORIGINS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={origin === id} onClick={() => setOrigin(id)} className={chip(origin === id)}>
              {label}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Kind of work" className="flex flex-wrap gap-1.5">
          <button type="button" aria-pressed={!type} onClick={() => setType(null)} className={chip(!type)}>
            Any type
          </button>
          {TYPES.map((t) => (
            <button key={t} type="button" aria-pressed={type === t} onClick={() => setType(type === t ? null : t)} className={chip(type === t)}>
              {t}
            </button>
          ))}
        </div>
        <div role="group" aria-label="Layout" className="ml-auto flex gap-1.5">
          {LAYOUTS.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={layout === id} onClick={() => setLayout(id)} className={chip(layout === id)}>
              {label}
            </button>
          ))}
          {layout !== "list" && (
            <button type="button" aria-label={paused ? "Play recordings" : "Pause recordings"} onClick={() => setPaused(!paused)} className={`${chip(false)} grid w-9 place-items-center px-0`}>
              {paused ? <Play size={13} weight="fill" aria-hidden="true" /> : <Pause size={13} weight="fill" aria-hidden="true" />}
            </button>
          )}
        </div>
      </div>
      <p aria-live="polite" className="mt-4 text-[14px] text-muted">
        {count} {count === 1 ? "project" : "projects"}
      </p>

      {layout === "films" && (
        <ul className="mt-6 grid gap-x-6 gap-y-14 md:grid-cols-2 md:gap-y-20">
          {projects.map((p) => {
            // one across the full width, then two pairs, all the way down
            const at = visible.indexOf(p);
            const wide = at % 5 === 0 || (at === count - 1 && at % 5 % 2 === 1);
            return (
              <li key={p.slug} data-work-item="" hidden={at < 0} style={accentVars(p.accent)} className={wide ? "md:col-span-2" : ""}>
                <Film p={p} wide={wide} paused={paused} first={at === 0} />
              </li>
            );
          })}
        </ul>
      )}
      {layout === "list" && (
        <ul className="mt-6 border-t border-ink/10">
          {visible.map((p) => (
            <li key={p.slug} data-work-item="" style={accentVars(p.accent)}>
              <a href={`/work/${p.slug}`} className="group grid grid-cols-[minmax(0,1fr)_auto] items-baseline gap-4 border-b border-ink/10 py-5">
                <span>
                  <span className="block font-display text-[clamp(1.4rem,3.4vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.03em] transition-colors duration-150 group-hover:text-accent">{p.name}</span>
                  <span className="mt-2 block text-[14px] text-muted">
                    {p.kind}, {ORIGIN_LABEL[p.origin].toLowerCase() === "legit design studio" ? "Legit Design Studio" : ORIGIN_LABEL[p.origin].toLowerCase()}
                  </span>
                </span>
                <ArrowUpRight size={18} aria-hidden="true" className="text-muted transition-colors group-hover:text-accent" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
