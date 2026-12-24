"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { Pause, Play } from "@phosphor-icons/react";
import { useReduced } from "@/components/motion/useReduced";

// A silent, looping film that starts as a tilted card and grows to fill the
// screen as it is scrolled past, or, when flat, simply fills the page's width.
// Reduced motion shows the poster at full width.
export default function ZoomVideo({ src, poster, title, line, flat = false }) {
  const ref = useRef(null);
  const video = useRef(null);
  const still = useReduced();
  const fixed = still || flat;
  const [paused, setPaused] = useState(false);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end end"] });
  const transform = useTransform(scrollYProgress, [0.1, 0.78], ["perspective(1400px) rotateX(26deg) scale(0.52)", "perspective(1400px) rotateX(0deg) scale(1)"]);
  const borderRadius = useTransform(scrollYProgress, [0.1, 0.78], ["44px", "0px"]);
  const opacity = useTransform(scrollYProgress, [0.72, 0.84], [0, 1]);
  useEffect(() => {
    const v = video.current;
    const io = new IntersectionObserver(([e]) => (e.isIntersecting && !paused && !still ? v.play().catch(() => {}) : v.pause()), { rootMargin: "15% 0px" });
    io.observe(v);
    return () => io.disconnect();
  }, [paused, still]);
  return (
    <section ref={ref} aria-label={title} className={`relative ${fixed ? "" : "h-[210svh] portrait:h-[150svh]"}`}>
      <div className={fixed ? "relative aspect-[16/10] max-h-[92svh] w-full" : "sticky top-0 h-[100svh] overflow-hidden"}>
        <motion.div style={fixed ? undefined : { transform, borderRadius }} className="absolute inset-0 overflow-hidden bg-surface will-change-transform portrait:m-auto portrait:aspect-[16/10] portrait:h-auto portrait:w-full">
          <video ref={video} muted loop playsInline preload="none" poster={poster} aria-label={line} className="h-full w-full object-cover">
            <source src={src.replace(/\.mp4$/, ".webm")} type="video/webm" />
            <source src={src} type="video/mp4" />
            <track kind="captions" srcLang="en" label="English" src={src.replace(/\.mp4$/, ".vtt")} />
          </video>
        </motion.div>
        <motion.button
          type="button"
          style={fixed ? undefined : { opacity }}
          onClick={() => setPaused(!paused)}
          aria-label={paused ? "Play the film" : "Pause the film"}
          className="absolute bottom-5 right-[var(--gx)] grid h-11 w-11 place-items-center rounded-full bg-bg/80 text-ink backdrop-blur-md"
        >
          {paused || still ? <Play size={15} weight="fill" aria-hidden="true" /> : <Pause size={15} weight="fill" aria-hidden="true" />}
        </motion.button>
      </div>
    </section>
  );
}
