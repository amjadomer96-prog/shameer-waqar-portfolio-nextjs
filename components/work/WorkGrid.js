"use client";

import { useState } from "react";
import Image from "next/image";
import { ArrowUpRight } from "@phosphor-icons/react";
import { hexToTriplet } from "@/lib/field";

const ORIGINS = [
  ["all", "All"],
  ["client", "Client"],
  ["studio", "Studio"],
  ["own", "Own product"],
  ["concept", "Concept"],
];
const TYPES = ["Web", "App", "Desktop", "3D", "Store", "AI", "Internal"];
const ORIGIN_LABEL = { client: "Client", studio: "Legit Design Studio", own: "Own product", concept: "Concept" };

const chip = (on) =>
  `h-9 rounded-full border px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-150 ${
    on ? "border-ink bg-ink text-bg" : "border-ink/15 text-muted hover:border-ink/40 hover:text-ink"
  }`;

// Every project, filterable by who it was for and what kind of work it is.
// Every item is in the markup, so without JavaScript the full list shows.
export default function WorkGrid({ projects }) {
  const [origin, setOrigin] = useState("all");
  const [type, setType] = useState(null);
  const [layout, setLayout] = useState("grid");
  const shows = (p) => (origin === "all" || p.origin === origin) && (!type || p.types.includes(type));
  const visible = projects.filter(shows);
  const count = visible.length;

  return (
    <section aria-label="All projects" className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-24">
      {/* the filters need JavaScript; without it they are hidden and every project shows */}
      <noscript>
        <style>{"[data-work-filters]{display:none!important}"}</style>
      </noscript>
      <div data-work-filters="" className="flex flex-wrap items-center gap-x-6 gap-y-3 border-y border-ink/10 py-4">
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
          {["grid", "list"].map((l) => (
            <button key={l} type="button" aria-pressed={layout === l} onClick={() => setLayout(l)} className={chip(layout === l)}>
              {l === "grid" ? "Grid" : "List"}
            </button>
          ))}
        </div>
      </div>
      <p aria-live="polite" className="mt-4 font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
        {count} {count === 1 ? "project" : "projects"}
      </p>

      <ul data-work-grid="" data-layout={layout} className={layout === "grid" ? "mt-8 grid gap-x-6 gap-y-12 sm:grid-cols-2 lg:grid-cols-3" : "mt-6 border-t border-ink/10"}>
        {projects.map((p, i) => (
          <li key={p.slug} data-work-item="" hidden={!shows(p)} style={{ "--accent": hexToTriplet(p.accent) }}>
            <a href={`/work/${p.slug}`} className={`group block ${layout === "list" ? "grid grid-cols-[3rem_minmax(0,1fr)_auto] items-baseline gap-4 border-b border-ink/10 py-5" : ""}`}>
              {layout === "grid" ? (
                <>
                  <span className="block overflow-hidden rounded-[12px] bg-surface ring-1 ring-ink/10">
                    <Image
                      src={p.poster ?? p.screens?.[3]?.src ?? p.deck?.[0]?.src}
                      alt=""
                      width={1440}
                      height={900}
                      sizes="(min-width: 1024px) 460px, (min-width: 640px) 45vw, 92vw"
                      loading={i < 3 ? "eager" : "lazy"}
                      className="aspect-[16/10] h-auto w-full object-cover object-top transition-transform duration-500 ease-land group-hover:scale-[1.03]"
                    />
                  </span>
                  <span className="mt-4 flex items-baseline justify-between gap-3">
                    <span className="font-display text-[clamp(1.1rem,1.6vw,1.45rem)] font-extrabold uppercase leading-none transition-colors duration-150 group-hover:text-accent">
                      {p.name}
                    </span>
                    <span className="shrink-0 font-mono text-[11px] text-muted">{p.year}</span>
                  </span>
                  <span className="mt-2 block text-[14px] text-muted">{p.kind}</span>
                  <span className="mt-2 block font-mono text-[11px] uppercase tracking-[0.12em] text-accent">
                    {ORIGIN_LABEL[p.origin]} · {p.types.join(" · ")}
                  </span>
                </>
              ) : (
                <>
                  <span className="font-mono text-[12px] text-muted">{String(visible.indexOf(p) + 1).padStart(2, "0")}</span>
                  <span>
                    <span className="block font-display text-[clamp(1.4rem,3.4vw,2.6rem)] font-extrabold uppercase leading-none transition-colors duration-150 group-hover:text-accent">
                      {p.name}
                    </span>
                    <span className="mt-2 block text-[14px] text-muted">
                      {p.kind} · {ORIGIN_LABEL[p.origin]}
                    </span>
                  </span>
                  <ArrowUpRight size={18} aria-hidden="true" className="text-muted transition-colors group-hover:text-accent" />
                </>
              )}
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
