"use client";

import { useRef } from "react";
import { motion, useAnimationFrame, useInView, useMotionValue, useScroll, useSpring, useTransform, useVelocity } from "motion/react";
import { useReduced } from "@/components/motion/useReduced";

function Row({ words, dir }) {
  const box = useRef(null);
  const seen = useInView(box);
  const still = useReduced();
  const x = useMotionValue(0);
  const { scrollY } = useScroll();
  const speed = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 320 });
  const skewX = useTransform(speed, [-3000, 3000], [9 * dir, -9 * dir]);
  // a slow drift that the scroll speeds up and can turn round
  useAnimationFrame((_, ms) => {
    if (!seen || still) return;
    const push = (1.1 + speed.get() * 0.006) * dir * -(ms / 1000);
    x.set((((x.get() + push) % 25) - 25) % 25);
  });
  const transform = useTransform(x, (v) => `translateX(${v}%)`);
  return (
    <div ref={box} className="overflow-hidden">
      <motion.div style={{ transform }} className="flex w-max will-change-transform">
        {[0, 1, 2, 3].map((k) => (
          <motion.span key={k} style={{ skewX: still ? 0 : skewX }} className="flex shrink-0 whitespace-nowrap">
            {words.map((w, i) => (
              <span key={w} className={`px-[0.22em] ${(i + (dir > 0 ? 0 : 1)) % 2 ? "text-accent" : "text-ink"}`}>
                {w}
              </span>
            ))}
          </motion.span>
        ))}
      </motion.div>
    </div>
  );
}

// Rows of very large words that run past each other, faster as you scroll.
// Decoration: the same words are in the page as real text.
export default function VelocityRows({ rows }) {
  return (
    <div aria-hidden="true" className="select-none overflow-hidden border-y border-ink/10 py-[4vh] font-display text-[clamp(3rem,11vw,10rem)] font-semibold leading-[1.08] tracking-[-0.035em]">
      {rows.map((words, i) => (
        <Row key={i} words={words} dir={i % 2 ? -1 : 1} />
      ))}
    </div>
  );
}
