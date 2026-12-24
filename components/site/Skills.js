"use client";

import { useEffect, useRef, useState } from "react";
import { useInView } from "motion/react";
import { SKILL_GROUPS } from "@/lib/profile";
import { Scene } from "@/components/gl/GL";
import { useReduced } from "@/components/motion/useReduced";

// The stack, twice: as a readable list, and as a cluster of 3D keys that sorts
// itself around the chosen group. It moves on by itself until someone chooses.
export default function Skills() {
  const ref = useRef(null);
  const seen = useInView(ref, { amount: 0.4 });
  const still = useReduced();
  const [active, setActive] = useState(0);
  const [held, setHeld] = useState(false);
  useEffect(() => {
    if (!seen || held || still) return;
    const id = setInterval(() => setActive((i) => (i + 1) % SKILL_GROUPS.length), 3600);
    return () => clearInterval(id);
  }, [seen, held, still]);
  const pick = (i) => {
    setActive(i);
    setHeld(true);
  };
  return (
    <section id="skills" ref={ref} data-group={active} aria-labelledby="skills-title" className="relative overflow-hidden border-t border-ink/10 py-20 sm:py-28">
      <div className="wrap grid items-center gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)] lg:gap-12">
        <div>
          <h2 id="skills-title" className="font-display text-[clamp(2rem,4.4vw,3.8rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            The stack I build with
          </h2>
          <Scene name="skills" className="-mx-[var(--gx)] mt-4 h-[min(104vw,60svh)] lg:hidden" />
          <ul className="mt-6 lg:mt-10">
            {SKILL_GROUPS.map((g, i) => {
              const on = i === active;
              return (
                <li key={g.title}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => pick(i)}
                    onFocus={() => pick(i)}
                    onPointerEnter={(e) => e.pointerType === "mouse" && pick(i)}
                    className="block w-full py-3 text-left"
                  >
                    <span className={`block text-[clamp(1.15rem,1.5vw,1.4rem)] font-semibold tracking-[-0.02em] transition-[color,transform] duration-300 ease-land ${on ? "translate-x-2 text-accent" : "text-ink"}`}>{g.title}</span>
                    <span className={`mt-1 block text-[15px] leading-relaxed transition-[color,transform] duration-300 ease-land ${on ? "translate-x-2 text-ink" : "text-muted"}`}>{g.skills.join(", ")}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
        <Scene name="skills" className="h-[min(78svh,760px)] max-lg:hidden" />
      </div>
    </section>
  );
}
