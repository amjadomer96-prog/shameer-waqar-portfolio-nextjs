"use client";

import { useEffect, useRef, useState } from "react";
import { whenEngaged } from "@/lib/whenEngaged";

const PHOTO = "/images/shameer-cutout.webp";
// visible between two points of the story (--p, 0 to 1)
const between = (a, b) => ({ opacity: `clamp(0, min((var(--p, 0) - ${a}) * 16, (${b} - var(--p, 0)) * 16), 1)` });

// The way in: Shameer coding at a desk. Scrolling turns him into code, takes
// the camera round to the laptop and through its screen into the corridor
// (components/gl/story). Until the 3D is ready, without WebGL and with reduced
// motion, it is a photograph and the same words.
export default function Intro({ count }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop;
    let gone = false;
    const cancel = whenEngaged(async () => {
      const photo = new Image();
      photo.src = PHOTO;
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
    };
  }, []);
  return (
    <header ref={section} id="top" className="pointer-events-none relative motion-safe:h-[460svh]">
      <div className="relative isolate h-[100svh] min-h-[560px] overflow-hidden motion-safe:sticky motion-safe:top-0">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-bg transition-opacity duration-700 ${live ? "opacity-0" : ""}`} />
        <img
          src={PHOTO}
          alt="Shameer Waqar in sunglasses and a cream shirt"
          width={1000}
          height={1000}
          fetchPriority="high"
          className={`absolute bottom-0 right-[6vw] -z-10 h-[72svh] w-auto max-w-none transition-opacity duration-700 [mask-image:linear-gradient(to_top,transparent,black_38%)] max-lg:bottom-[42svh] max-lg:left-1/2 max-lg:right-auto max-lg:h-[min(44svh,96vw)] max-lg:-translate-x-1/2 ${live ? "opacity-0" : ""}`}
        />
        <div aria-hidden="true" className={`absolute inset-0 -z-10 transition-opacity duration-700 ${live ? "opacity-100" : "opacity-0"}`}>
          <canvas ref={canvas} className="block h-full w-full" />
        </div>
        <div style={between(-1, 0.13)} className="absolute inset-x-[clamp(16px,3vw,40px)] bottom-[9svh]">
          <h1 className="max-w-[11ch] font-display text-[clamp(2.5rem,6.2vw,6rem)] font-semibold leading-[1] tracking-[-0.035em]">I build what you imagine</h1>
          <p className="mt-6 max-w-[38ch] text-[17px] leading-relaxed text-ink/90">
            I&apos;m Shameer Waqar, a full stack developer in Karachi. Websites, mobile apps, online stores, AI tools and business software. Scroll to step into my work.
          </p>
        </div>
        <p style={between(0.24, 0.46)} className="absolute left-[clamp(16px,3vw,40px)] max-w-[13ch] max-lg:bottom-[5svh] lg:top-[17svh] font-display text-[clamp(2rem,4.4vw,4.2rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
          Every idea goes in as code.
        </p>
        <p style={between(0.76, 0.97)} className="absolute inset-x-6 top-1/2 mx-auto max-w-[16ch] -translate-y-1/2 text-center font-display text-[clamp(1.8rem,3.6vw,3.4rem)] font-semibold leading-[1.04] tracking-[-0.03em]">
          {count} projects came out. Step inside.
        </p>
      </div>
    </header>
  );
}
