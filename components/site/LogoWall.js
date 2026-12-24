"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { PROJECTS, teaserOf } from "@/lib/projects";
import { useReduced } from "@/components/motion/useReduced";

// Each brand's own mark in one colour. `mark` is a file in /logos with its
// width : height; brands known by their name in type get `text`.
const LOGOS = [
  { slug: "rute-health", mark: "rute-health.webp", ratio: 253 / 160, h: 64 },
  { slug: "legit-design-studio", mark: "legit-design-studio.svg", ratio: 70 / 24, h: 34 },
  { slug: "krave", mark: "krave.webp", ratio: 454 / 160, h: 46 },
  { slug: "amariya", mark: "amariya.svg", ratio: 1, h: 28, text: "Amariya" },
  { slug: "elysium-scent", mark: "elysium-scent.webp", ratio: 848 / 72, h: 17 },
  { slug: "safalife", mark: "safalife.webp", ratio: 84 / 160, h: 48, text: "SafaLife" },
  { slug: "aa-communication", text: "A&A Communication" },
  { slug: "w-authority-group", text: "W Authority Group" },
].map((l) => ({ ...l, p: PROJECTS.find((p) => p.slug === l.slug) }));

// The brands behind the work. The film beside them shows the chosen one, and
// moves on by itself until someone points at a logo.
export default function LogoWall() {
  const ref = useRef(null);
  const video = useRef(null);
  const seen = useInView(ref, { amount: 0.3 });
  const near = useInView(ref, { margin: "60% 0px", once: true });
  const still = useReduced();
  const [at, setAt] = useState(0);
  const [held, setHeld] = useState(false);
  const { p } = LOGOS[at];
  const film = teaserOf(p);
  useEffect(() => {
    if (!seen || held || still) return;
    const id = setInterval(() => setAt((i) => (i + 1) % LOGOS.length), 4200);
    return () => clearInterval(id);
  }, [seen, held, still]);
  useEffect(() => {
    const v = video.current;
    if (!v) return;
    if (seen && !still) v.play().catch(() => {});
    else v.pause();
  }, [seen, still, at, near]);
  const pick = (i) => {
    setAt(i);
    setHeld(true);
  };
  return (
    <section ref={ref} aria-labelledby="brands-title" className="border-t border-ink/10 py-20 sm:py-28" onPointerLeave={() => setHeld(false)}>
      <div className="wrap">
        <h2 id="brands-title" className="font-display text-[clamp(1.8rem,3.8vw,3.4rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
          Brands I have built for
        </h2>
        <div className="mt-10 grid items-center gap-10 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-16">
          <div className="relative aspect-[16/10] overflow-hidden rounded-[18px] bg-surface">
            {near && (
              <video key={p.slug} ref={video} muted loop playsInline preload="metadata" poster={film.poster} aria-hidden="true" className="film-in absolute inset-0 h-full w-full object-cover">
                <source src={film.src.replace(/\.mp4$/, ".webm")} type="video/webm" />
                <source src={film.src} type="video/mp4" />
              </video>
            )}
          </div>
          <ul className="grid grid-cols-2 gap-x-6 gap-y-2 sm:gap-x-10">
            {LOGOS.map((l, i) => (
              <li key={l.slug}>
                <a
                  href={`/work/${l.slug}`}
                  aria-label={`${l.p.name}: read the case study`}
                  onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                  onFocus={() => pick(i)}
                  className={`flex h-[104px] items-center justify-center gap-3 transition-[color,transform] duration-300 ease-land hover:scale-[1.05] ${i === at ? "text-ink" : "text-ink/60 hover:text-ink"}`}
                >
                  {l.mark && (
                    <span
                      aria-hidden="true"
                      className="logo-mark block max-w-full shrink bg-current"
                      style={{ height: l.h, aspectRatio: l.ratio, "--logo": `url(/logos/${l.mark})` }}
                    />
                  )}
                  {l.text && <span aria-hidden="true" className="font-display text-[clamp(1.02rem,1.5vw,1.35rem)] font-semibold leading-tight tracking-[-0.03em]">{l.text}</span>}
                </a>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
