"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowUpRight, Pause, Play } from "@phosphor-icons/react";
import { hexToTriplet } from "@/lib/field";
import { whenEngaged } from "@/lib/whenEngaged";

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
  ["reel", "Reel"],
  ["wall", "Video wall"],
  ["list", "List"],
];
const posterOf = (p) => p.poster ?? p.screens?.[3]?.src ?? p.deck?.[0]?.src;
const webm = (src) => src.replace(/\.mp4$/, ".webm");

const chip = (on) =>
  `h-9 rounded-full border px-3.5 text-[13px] transition-colors duration-150 ${
    on ? "border-ink bg-ink text-bg" : "border-ink/15 bg-bg/60 text-muted hover:border-ink/40 hover:text-ink"
  }`;

// One large screen after another, drawn as sheets that bend with the scroll.
// The plain images are always there underneath: they are what phones, reduced
// motion and browsers without WebGL show.
function Reel({ projects, shows, paused }) {
  const root = useRef(null);
  const canvas = useRef(null);
  const [on, setOn] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches || !window.matchMedia("(pointer: fine) and (min-width: 768px)").matches) return;
    let stop;
    let gone = false;
    const cancel = whenEngaged(async () => {
      const { default: bend } = await import("@/components/gl/bend");
      if (gone) return;
      try {
        stop = bend(canvas.current, root.current);
        setOn(true);
      } catch {
        // no WebGL: the images stay
      }
    }, 2500);
    return () => {
      gone = true;
      cancel?.();
      stop?.();
    };
  }, []);
  return (
    <div ref={root} data-paused={paused ? "" : undefined} className="relative">
      <div aria-hidden="true" className={`pointer-events-none fixed inset-0 z-0 ${on ? "" : "invisible"}`}>
        <canvas ref={canvas} className="block h-full w-full" />
      </div>
      <ul className="relative space-y-[14vh] pt-10">
        {projects.map((p, i) => (
          <li key={p.slug} data-work-item="" hidden={!shows(p)} style={{ "--accent": hexToTriplet(p.accent) }}>
            <a href={`/work/${p.slug}`} data-cursor="Open" className="group grid gap-5 md:grid-cols-[minmax(0,0.36fr)_minmax(0,1fr)] md:gap-10">
              <span className="block md:order-none md:pt-2 md:text-right max-md:order-2">
                <span className="block font-display text-[clamp(1.4rem,2vw,1.9rem)] font-semibold leading-[1.1] tracking-[-0.03em] transition-colors duration-150 group-hover:text-accent">{p.name}</span>
                <span className="mt-1.5 block text-[15px] text-muted">
                  {p.kind}, {p.year}
                </span>
                <span className="mt-1 block text-[13px] text-muted">{ORIGIN_LABEL[p.origin]}</span>
              </span>
              <span data-bend="" data-src={posterOf(p)} data-video={p.video ? webm(p.video) : undefined} className="group/s block aspect-[16/10] overflow-hidden rounded-[18px]">
                <Image
                  src={posterOf(p)}
                  alt=""
                  width={1440}
                  height={900}
                  sizes="(min-width: 768px) 68vw, 92vw"
                  loading={i < 1 ? "eager" : "lazy"}
                  className="h-full w-full object-cover object-center transition-opacity duration-500 group-data-[live]/s:opacity-0"
                />
              </span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

// A tile that plays its recording while on screen; a label slides in on hover.
function Tile({ p, i, paused }) {
  const video = useRef(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) setSeen(true);
        if (e.isIntersecting && !paused) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.35 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, [paused]);
  return (
    <a href={`/work/${p.slug}`} data-cursor="Open" className="group relative block overflow-hidden rounded-[14px] bg-surface ring-1 ring-ink/10">
      {p.video ? (
        <video ref={video} muted loop playsInline preload="none" poster={posterOf(p)} aria-hidden="true" className={`w-full object-cover transition-transform duration-700 ease-land group-hover:scale-[1.04] ${["aspect-[16/10]", "aspect-[4/3]", "aspect-[16/11]"][i % 3]}`}>
          {seen && <source src={webm(p.video)} type="video/webm" />}
          {seen && <source src={p.video} type="video/mp4" />}
        </video>
      ) : (
        <Image src={posterOf(p)} alt="" width={880} height={660} sizes="(min-width: 1024px) 32vw, (min-width: 640px) 46vw, 92vw" className="aspect-[4/3] w-full object-cover object-top transition-transform duration-700 ease-land group-hover:scale-[1.04]" />
      )}
      <span className="absolute right-3 top-3 flex items-center gap-2 rounded-[8px] bg-bg/90 px-3 py-2 text-[13px] transition-[opacity,transform] duration-200 ease-snap [@media(hover:hover)]:translate-x-3 [@media(hover:hover)]:opacity-0 group-hover:!translate-x-0 group-hover:!opacity-100 group-focus-visible:!translate-x-0 group-focus-visible:!opacity-100">
        <span className="font-medium text-ink">{p.name}</span>
        <span className="text-muted">{p.types.join(" · ")}</span>
        <ArrowUpRight size={12} aria-hidden="true" />
      </span>
    </a>
  );
}

// Every project, filterable by who it was for and what kind of work it is.
// Every item is in the markup, so without JavaScript the full list shows.
export default function WorkGrid({ projects }) {
  const [origin, setOrigin] = useState("all");
  const [type, setType] = useState(null);
  const [layout, setLayout] = useState("reel");
  const [paused, setPaused] = useState(false);
  useEffect(() => setPaused(window.matchMedia("(prefers-reduced-motion: reduce)").matches), []);
  const shows = (p) => (origin === "all" || p.origin === origin) && (!type || p.types.includes(type));
  const visible = projects.filter(shows);
  const count = visible.length;

  return (
    <section aria-label="All projects" className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-24">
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
      <p aria-live="polite" className="mt-4 font-mono text-[12px] text-muted">
        {count} {count === 1 ? "project" : "projects"}
      </p>

      {layout === "reel" && <Reel projects={projects} shows={shows} paused={paused} />}
      {layout === "wall" && (
        <ul className="mt-6 gap-5 sm:columns-2 lg:columns-3">
          {projects.map((p, i) => (
            <li key={p.slug} data-work-item="" hidden={!shows(p)} className="mb-5 break-inside-avoid">
              <Tile p={p} i={i} paused={paused} />
            </li>
          ))}
        </ul>
      )}
      {layout === "list" && (
        <ul className="mt-6 border-t border-ink/10">
          {visible.map((p, i) => (
            <li key={p.slug} data-work-item="" style={{ "--accent": hexToTriplet(p.accent) }}>
              <a href={`/work/${p.slug}`} className="group grid grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-ink/10 py-5">
                <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span>
                  <span className="block font-display text-[clamp(1.4rem,3.4vw,2.6rem)] font-semibold leading-[1.05] tracking-[-0.035em] transition-colors duration-150 group-hover:text-accent">{p.name}</span>
                  <span className="mt-2 block text-[14px] text-muted">
                    {p.kind} · {ORIGIN_LABEL[p.origin]}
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
