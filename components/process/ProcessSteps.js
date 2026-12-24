"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useScroll, useTransform } from "motion/react";
import { Check } from "@phosphor-icons/react";
import { STEPS } from "@/lib/process";
import { useReduced } from "@/components/motion/useReduced";

// Strong ease-out for everything arriving.
const OUT = [0.23, 1, 0.32, 1];

// The box every graphic sits in.
function Frame({ children, className = "" }) {
  return <div className={`relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-surface ring-1 ring-ink/10 lg:h-full ${className}`}>{children}</div>;
}

// 01: the old state and the brief, as two notes laid over the real site.
function BriefGraphic({ step, progress, still }) {
  const transform = useTransform(progress, [0, 1], ["scale(1.12)", "scale(1)"]);
  const notes = [
    ["Before", "An empty shell with no products"],
    ["Brief", "A real store, with an admin"],
  ];
  return (
    <Frame>
      <motion.img src={step.media[0]} alt="" loading="lazy" style={still ? undefined : { transform }} className="absolute inset-0 h-full w-full object-cover object-top opacity-70" />
      <div className="absolute inset-x-5 bottom-5 space-y-3 sm:inset-x-auto sm:left-6 sm:w-[min(80%,360px)]">
        {notes.map(([k, v], i) => (
          <motion.div
            key={k}
            data-reveal=""
            initial={still ? false : { opacity: 0, transform: "translateX(-24px)" }}
            whileInView={{ opacity: 1, transform: "translateX(0px)" }}
            viewport={{ once: true, amount: 0.6 }}
            transition={{ duration: 0.6, delay: 0.25 + i * 0.35, ease: OUT }}
            className={`rounded-[12px] px-4 py-3 shadow-[0_20px_40px_-20px_rgb(var(--shade)/var(--shade-a))] ${i ? "bg-accent text-bg" : "bg-bg/90 text-ink backdrop-blur-md"}`}
          >
            <p className={`text-[13px] ${i ? "text-bg/70" : "text-muted"}`}>{k}</p>
            <p className="mt-1 text-[15px] font-medium leading-snug">{v}</p>
          </motion.div>
        ))}
      </div>
    </Frame>
  );
}

// 02: three of the designed screens fanning out as the step passes.
function DesignGraphic({ step, progress, still }) {
  const spread = useTransform(progress, [0.1, 0.5], [0, 1]);
  const fan = (k) => (v) => `translateX(${k * v * 62}%) rotate(${k * v * 9}deg) translateY(${Math.abs(k) * v * 6}%)`;
  const t = [useTransform(spread, fan(-1)), useTransform(spread, fan(0)), useTransform(spread, fan(1))];
  return (
    <Frame className="grid place-items-center bg-[radial-gradient(circle_at_50%_60%,rgb(var(--accent)/0.22),transparent_65%)]">
      {step.media.map((src, i) => (
        <motion.img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          style={still ? { transform: `translateX(${(i - 1) * 62}%) rotate(${(i - 1) * 9}deg)` } : { transform: t[i] }}
          className={`absolute h-[78%] w-auto rounded-[18px] shadow-[0_30px_60px_-25px_rgb(var(--shade)/var(--shade-a))] ring-1 ring-ink/10 ${i === 1 ? "z-10" : ""}`}
        />
      ))}
    </Frame>
  );
}

// 03: the walkthrough of a finished build, with the stack arriving one by one.
function BuildGraphic({ step, progress, still }) {
  const box = useRef(null);
  const near = useInView(box, { margin: "20% 0px" });
  useEffect(() => {
    const v = box.current;
    if (!v) return;
    if (near && !still) v.play().catch(() => {});
    else v.pause();
  }, [near, still]);
  return (
    <Frame>
      <video ref={box} muted loop playsInline preload="none" poster={step.media[2]} className="absolute inset-0 h-full w-full object-cover" aria-hidden="true">
        <source src={step.media[0]} type="video/webm" />
        <source src={step.media[1]} type="video/mp4" />
      </video>
      <ul className="absolute inset-x-4 bottom-4 flex flex-wrap gap-1.5">
        {step.stack.map((s, i) => (
          <motion.li
            key={s}
            data-reveal=""
            initial={still ? false : { opacity: 0, transform: "translateY(10px) scale(0.95)" }}
            whileInView={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
            viewport={{ once: true, amount: 0.5 }}
            transition={{ duration: 0.35, delay: 0.2 + i * 0.07, ease: OUT }}
            className="rounded-full bg-bg/85 px-3 py-1.5 text-[13px] text-ink backdrop-blur-md ring-1 ring-ink/10"
          >
            {s}
          </motion.li>
        ))}
      </ul>
    </Frame>
  );
}

// A number that counts up once it is seen.
function Count({ to, still }) {
  const el = useRef(null);
  const seen = useInView(el, { once: true, amount: 0.8 });
  useEffect(() => {
    if (!seen || still) return;
    const c = animate(0, to, { duration: 1.4, ease: OUT, onUpdate: (v) => el.current && (el.current.textContent = Math.round(v)) });
    return () => c.stop();
  }, [seen, still, to]);
  return (
    <span ref={el} className="tabular-nums">
      {to}
    </span>
  );
}

// 04: the suite running: real test names from this site, each ticking green.
function TestGraphic({ step, progress, still }) {
  return (
    <Frame className="bg-surface">
      <div className="absolute inset-0 flex flex-col p-5 font-mono text-[12px] leading-relaxed sm:p-7 sm:text-[13px]">
        <p className="text-muted">
          $ npm run test:unit <span className="text-ink/60"># this portfolio&apos;s own suite</span>
        </p>
        <ul className="mt-4 space-y-2">
          {step.tests.map((t, i) => (
            <motion.li
              key={t}
              data-reveal=""
              initial={still ? false : { opacity: 0, transform: "translateY(6px)" }}
              whileInView={{ opacity: 1, transform: "translateY(0px)" }}
              viewport={{ once: true, amount: 0.4 }}
              transition={{ duration: 0.3, delay: 0.3 + i * 0.28, ease: OUT }}
              className="flex gap-2.5"
            >
              <Check size={15} weight="bold" className="mt-[3px] shrink-0 text-code" aria-hidden="true" />
              <span className="text-ink/85">{t}</span>
            </motion.li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-4 border-t border-ink/10 pt-4">
          <p className="text-muted">
            Separately, Amariya&apos;s
            <br />
            booking suite, <span className="text-code">passing</span>
          </p>
          <p className="font-display tracking-[-0.03em] text-[clamp(2.6rem,5vw,4rem)] font-semibold leading-none text-ink">
            <Count to={47} still={still} />
            <span className="ml-2 font-mono text-[12px] font-normal text-muted">tests</span>
          </p>
        </div>
      </div>
    </Frame>
  );
}

// 05: a browser, its address typed in, the status moving from preview to live.
function ShipGraphic({ step, progress, still }) {
  const typed = useTransform(progress, [0.1, 0.32], [100, 0]);
  const clipPath = useTransform(typed, (v) => `inset(0 ${v}% 0 0)`);
  const reveal = useTransform(progress, [0.16, 0.42], [0.35, 1]);
  const [live, setStage] = useState(0);
  // reduced motion (known only after mount) shows the end state
  const stage = still ? 2 : live;
  useEffect(() => {
    if (still) return;
    return progress.on("change", (v) => setStage(v > 0.55 ? 2 : v > 0.4 ? 1 : 0));
  }, [progress, still]);
  const stages = ["Preview", "Checked", "Live"];
  return (
    <Frame className="flex flex-col">
      <div className="flex h-11 shrink-0 items-center gap-3 border-b border-ink/10 bg-surface-2 px-4">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-full bg-bg/70 px-3 py-1 font-mono text-[12px] text-ink/85">
          <motion.span style={still ? undefined : { clipPath }} className="inline-block">
            {step.url}
          </motion.span>
        </span>
      </div>
      <div className="relative flex-1">
        <motion.img src={step.media[0]} alt="" loading="lazy" style={still ? undefined : { opacity: reveal }} className="absolute inset-0 h-full w-full object-cover object-top" />
        <ol className="absolute bottom-4 left-4 flex gap-1.5">
          {stages.map((s, i) => (
            <li
              key={s}
              className={`rounded-full px-3 py-1.5 text-[13px] backdrop-blur-md transition-colors duration-300 ${
                i <= stage ? (i === 2 ? "bg-code text-bg" : "bg-ink text-bg") : "bg-bg/80 text-muted"
              }`}
            >
              {s}
            </li>
          ))}
        </ol>
      </div>
    </Frame>
  );
}

// 06: what the owner changes on their own, ending on Publish.
function HandoverGraphic({ step, progress, still }) {
  const [ticked, setDone] = useState(0);
  const done = still ? 4 : ticked;
  useEffect(() => {
    if (still) return;
    return progress.on("change", (v) => setDone(Math.max(0, Math.min(4, Math.floor((v - 0.15) / 0.08)))));
  }, [progress, still]);
  const rows = ["Perfumes", "Prices", "Sales"];
  return (
    <Frame>
      <img src={step.media[0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top opacity-45" />
      <div className="absolute inset-x-5 bottom-5 rounded-[14px] bg-bg/90 p-4 backdrop-blur-md ring-1 ring-ink/10 sm:left-auto sm:w-[300px]">
        <p className="text-[13px] text-muted">The owner, in the admin</p>
        <ul className="mt-3 space-y-2">
          {rows.map((r, i) => (
            <li key={r} className="flex items-center justify-between text-[14px]">
              {r}
              <span
                className={`grid h-5 w-5 place-items-center rounded-full transition-[background-color,transform] duration-300 ${
                  i < done ? "scale-100 bg-accent text-bg" : "scale-90 bg-ink/10 text-transparent"
                }`}
              >
                <Check size={12} weight="bold" aria-hidden="true" />
              </span>
            </li>
          ))}
        </ul>
        <span
          className={`mt-4 flex h-10 items-center justify-center rounded-full text-[14px] font-medium transition-[background-color,color] duration-300 ${
            done >= 4 ? "bg-code text-bg" : "bg-ink text-bg"
          }`}
        >
          {done >= 4 ? "Published" : "Publish"}
        </span>
      </div>
    </Frame>
  );
}

const GRAPHIC = { brief: BriefGraphic, design: DesignGraphic, build: BuildGraphic, test: TestGraphic, ship: ShipGraphic, handover: HandoverGraphic };

// One graphic on the pinned stage. It rises over the one before it as its step
// scrolls in, and only starts playing then.
function Layer({ step, i, target }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start end", "end start"] });
  const clipPath = useTransform(scrollYProgress, [0.16, 0.42], [`inset(${i ? 100 : 0}% 0% 0% 0% round 20px)`, "inset(0% 0% 0% 0% round 20px)"]);
  const transform = useTransform(scrollYProgress, [0.16, 0.42, 0.62, 0.9], [`translateY(${i ? 8 : 0}%) scale(1)`, "translateY(0%) scale(1)", "translateY(0%) scale(1)", "translateY(-3%) scale(0.95)"]);
  const [on, setOn] = useState(i === 0);
  useEffect(() => {
    if (scrollYProgress.get() > 0.18) setOn(true);
    return scrollYProgress.on("change", (v) => v > 0.18 && setOn(true));
  }, [scrollYProgress]);
  const Graphic = GRAPHIC[step.graphic];
  return (
    <motion.div style={{ clipPath, transform }} className="absolute inset-0">
      {on && <Graphic step={step} progress={scrollYProgress} still={false} />}
    </motion.div>
  );
}

// "3 / 6", the first figure rolling like a counter.
function Counter({ at }) {
  return (
    <p className="flex items-baseline font-display text-[clamp(1.5rem,2vw,1.9rem)] font-medium tabular-nums tracking-[-0.03em]">
      <span className="inline-block h-[1.2em] overflow-hidden leading-[1.2]">
        <span className="block transition-transform duration-700 ease-land" style={{ transform: `translateY(-${at * 1.2}em)` }}>
          {STEPS.map((s, i) => (
            <span key={s.title} className="block h-[1.2em]">
              {i + 1}
            </span>
          ))}
        </span>
      </span>
      <span className="text-muted">&nbsp;/ {STEPS.length}</span>
    </p>
  );
}

function Step({ step, i, wide, still, innerRef }) {
  const { scrollYProgress } = useScroll({ target: innerRef, offset: ["start end", "end start"] });
  const opacity = useTransform(scrollYProgress, [0.2, 0.38, 0.62, 0.8], [0.7, 1, 1, 0.7]);
  const Graphic = GRAPHIC[step.graphic];
  return (
    <li id={`step-${i + 1}`} ref={innerRef} className="scroll-mt-28 py-14 lg:flex lg:min-h-[100svh] lg:scroll-mt-0 lg:items-center lg:py-0">
      <motion.div style={wide ? { opacity } : undefined} className="w-full">
        {!wide && (
          <div aria-hidden="true" className="mb-8">
            <Graphic step={step} progress={scrollYProgress} still={still} />
          </div>
        )}
        <h2 className="font-display text-[clamp(2.4rem,5.2vw,5rem)] font-semibold leading-[1] tracking-[-0.035em]">
          <span className="sr-only">Step {i + 1}: </span>
          {step.title}
        </h2>
        <p className="mt-6 max-w-[40ch] text-[clamp(1.1rem,1.35vw,1.3rem)] leading-[1.5] text-ink/85">{step.line}</p>
        <ul className="mt-9 max-w-[52ch] divide-y divide-ink/10 border-y border-ink/10">
          {step.examples.map(([name, slug, what]) => (
            <li key={name} className="py-4 text-[16px] leading-[1.55] text-ink/80">
              {slug ? (
                <a href={`/work/${slug}`} className="font-medium text-ink underline decoration-ink/25 underline-offset-4 transition-colors duration-150 hover:text-accent hover:decoration-accent">
                  {name}
                </a>
              ) : (
                <span className="font-medium text-ink">{name}</span>
              )}
              : {what}
            </li>
          ))}
        </ul>
      </motion.div>
    </li>
  );
}

// The process, step by step. On a wide screen the words scroll on the left
// while one stage stays put on the right and changes with them; on phones, and
// with reduced motion, each step carries its own graphic.
export default function ProcessSteps() {
  const still = useReduced();
  const refs = useRef(STEPS.map(() => ({ current: null })));
  const list = useRef(null);
  const [wide, setWide] = useState(false);
  const [at, setAt] = useState(0);
  const { scrollYProgress } = useScroll({ target: list, offset: ["start 50%", "end 50%"] });
  useEffect(() => scrollYProgress.on("change", (v) => setAt(Math.max(0, Math.min(STEPS.length - 1, Math.floor(v * STEPS.length))))), [scrollYProgress]);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px)");
    const set = () => setWide(mq.matches && !still);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [still]);
  return (
    <div data-nosplit="" className="mx-auto grid w-full max-w-wrap gap-x-[clamp(2rem,6vw,7rem)] px-[var(--gx)] lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1fr)]">
      <ol ref={list}>
        {STEPS.map((s, i) => (
          <Step key={s.title} step={s} i={i} wide={wide} still={still} innerRef={refs.current[i]} />
        ))}
      </ol>
      {wide && (
        <div className="relative">
          <div className="sticky top-0 flex h-[100svh] flex-col justify-center pt-12">
            <div aria-hidden="true" className="relative aspect-[4/3] max-h-[68svh] w-full">
              {STEPS.map((s, i) => (
                <Layer key={s.title} step={s} i={i} target={refs.current[i]} />
              ))}
            </div>
            <nav aria-label="Steps" className="mt-6 flex items-center justify-between gap-6">
              <Counter at={at} />
              <ol className="flex gap-1">
                {STEPS.map((s, i) => (
                  <li key={s.title}>
                    <a href={`#step-${i + 1}`} aria-current={i === at ? "step" : undefined} className={`block rounded-full px-3 py-2 text-[14px] transition-colors duration-200 ${i === at ? "bg-ink text-bg" : "text-muted hover:text-ink"}`}>
                      {s.title}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          </div>
        </div>
      )}
    </div>
  );
}
