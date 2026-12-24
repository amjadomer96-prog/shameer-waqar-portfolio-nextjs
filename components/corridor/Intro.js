"use client";

import { useEffect, useRef, useState } from "react";
import { useLight } from "@/lib/scheme";
import { whenEngaged } from "@/lib/whenEngaged";

const PHOTO = "/images/shameer-cutout.webp";
// visible between two points of the story (--p, 0 to 1)
const between = (a, b) => ({ opacity: `clamp(0, min((var(--p, 0) - ${a}) * 16, (${b} - var(--p, 0)) * 16), 1)` });

// The way in: Shameer coding at a desk. Scrolling turns him into code, takes
// the camera round to the laptop and through its screen into the corridor
// (components/gl/story). Until the 3D is ready, without WebGL and with reduced
// motion, it is a still of the same scene (scripts/intro-stills.mjs), framed
// exactly as the scene frames itself, so nothing jumps when it takes over.
export default function Intro({ count }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  const light = useLight();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop;
    let gone = false;
    const cancel = whenEngaged(async () => {
      const photo = new Image();
      photo.src = PHOTO;
      // the camera editor: `next dev`, then open the home page with ?studio
      if (process.env.NODE_ENV === "development" && window.location.search.includes("studio")) (await import("@theatre/studio")).default.initialize();
      const [{ default: story }] = await Promise.all([import("@/components/gl/story"), photo.decode()]);
      if (gone) return;
      try {
        stop = story(canvas.current, { section: section.current, photo });
        setLive(true);
      } catch {
        // no WebGL: the photograph stays
      }
    }, 1800);
    return () => {
      gone = true;
      cancel?.();
      stop?.();
      setLive(false);
    };
  }, [light]);
  return (
    <header ref={section} id="top" className="pointer-events-none intro relative">
      <div className="relative isolate h-[100svh] min-h-[560px] overflow-hidden intro-stage">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-bg transition-opacity duration-700 ${live ? "opacity-0" : ""}`} />
        <picture>
          <source media="(orientation: portrait) and (prefers-color-scheme: light)" srcSet="/images/intro/tall-light.webp" width={900} height={1500} />
          <source media="(orientation: portrait)" srcSet="/images/intro/tall-dark.webp" width={900} height={1500} />
          <source media="(prefers-color-scheme: light)" srcSet="/images/intro/wide-light.webp" width={2400} height={1000} />
          <img
            src="/images/intro/wide-dark.webp"
            alt="Shameer Waqar at a desk behind a laptop, in sunglasses and a cream shirt"
            width={2400}
            height={1000}
            fetchPriority="high"
            className={`absolute left-[67%] top-0 -z-10 h-full w-auto max-w-none -translate-x-[67%] transition-opacity duration-700 portrait:left-1/2 portrait:-translate-x-1/2 ${live ? "opacity-0" : ""}`}
          />
        </picture>
        <div aria-hidden="true" className={`absolute inset-0 -z-10 transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`}>
          <canvas key={light} ref={canvas} className="block h-full w-full" />
        </div>
        <div style={between(-1, 0.13)} className="absolute inset-x-[var(--edge)] bottom-[7svh] lg:bottom-[29svh]">
          <h1 className="max-w-[11ch] font-display text-[clamp(2.5rem,6.2vw,6rem)] font-semibold leading-[1] tracking-[-0.035em]">I build what you imagine</h1>
          <p className="mt-6 max-w-[38ch] text-[17px] leading-relaxed text-ink/90">
            I&apos;m Shameer Waqar, a full stack developer in Karachi. Websites, mobile apps, online stores, AI tools and business software. Scroll to step into my work.
          </p>
        </div>
        <p style={between(0.24, 0.46)} className="absolute left-[var(--edge)] max-w-[13ch] max-lg:bottom-[5svh] lg:top-[17svh] font-display text-[clamp(2rem,4.4vw,4.2rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
          Every idea goes in as code.
        </p>
        <div style={between(0.8, 0.97)} className="absolute inset-0 grid items-end">
          <p className="caption-card font-display text-[clamp(1.35rem,1.9vw,1.75rem)] font-semibold leading-[1.1] tracking-[-0.03em]">{count} projects came out. Step inside.</p>
        </div>
      </div>
    </header>
  );
}
