"use client";

import { useEffect, useRef, useState } from "react";
import { animate, motion, useInView, useScroll, useSpring, useTransform } from "motion/react";
import { Check } from "@phosphor-icons/react";
import { STEPS } from "@/lib/process";
import { useReduced } from "@/components/motion/useReduced";

// Strong ease-out for everything arriving.
const OUT = [0.23, 1, 0.32, 1];
const pad = (n) => String(n).padStart(2, "0");

// The six steps as a line across the top that fills as the page is read, with
// the current step lit. Sticks under the menu bar.
function Pipeline({ target }) {
  const { scrollYProgress } = useScroll({ target, offset: ["start 60%", "end 60%"] });
  const fill = useSpring(scrollYProgress, { stiffness: 140, damping: 30, mass: 0.4 });
  const transform = useTransform(fill, (v) => `scaleX(${Math.min(1, Math.max(0, v))})`);
  const [at, setAt] = useState(0);
  useEffect(() => scrollYProgress.on("change", (v) => setAt(Math.min(STEPS.length - 1, Math.floor(v * STEPS.length)))), [scrollYProgress]);
  return (
    <div className="sticky top-0 z-20 border-b border-ink/10 bg-bg/90 pt-16 backdrop-blur-md">
      <div className="relative mx-auto max-w-[1480px] px-[clamp(16px,3vw,40px)]">
        <ol className="grid grid-cols-6">
          {STEPS.map((s, i) => (
            <li key={s.title}>
              <a
                href={`#step-${i + 1}`}
                aria-label={`Step ${i + 1}: ${s.title}`}
                className={`flex h-12 items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 ${
                  i <= at ? "text-ink" : "text-muted"
                }`}
              >
                <span className={i === at ? "text-accent" : ""}>{pad(i + 1)}</span>
                <span className="hidden md:inline">{s.title}</span>
              </a>
            </li>
          ))}
        </ol>
        <motion.span aria-hidden="true" style={{ transform }} className="absolute inset-x-0 bottom-[-1px] block h-[2px] origin-left bg-accent" />
      </div>
    </div>
  );
}

// A frame the graphics sit in: it opens from a smaller rounded window as the
// step scrolls in.
function Frame({ progress, still, children, className = "" }) {
  const clipPath = useTransform(progress, [0, 0.38], ["inset(14% 10% 14% 10% round 28px)", "inset(0% 0% 0% 0% round 16px)"]);
  return (
    <motion.div
      style={still ? undefined : { clipPath }}
      className={`relative aspect-[4/3] w-full overflow-hidden rounded-[16px] bg-surface ring-1 ring-ink/10 ${className}`}
    >
      {children}
    </motion.div>
  );
}

// 01: the old state and the brief, as two notes laid over the real site.
function BriefGraphic({ step, progress, still }) {
  const transform = useTransform(progress, [0, 1], ["scale(1.12)", "scale(1)"]);
  const notes = [
    ["Before", "An empty shell with no products"],
    ["Brief", "A real store, with an admin"],
  ];
  return (
    <Frame progress={progress} still={still}>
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
            className={`rounded-[12px] px-4 py-3 shadow-[0_20px_40px_-20px_rgb(0_0_0/0.9)] ${i ? "bg-accent text-bg" : "bg-bg/90 text-ink backdrop-blur-md"}`}
          >
            <p className={`font-mono text-[10px] uppercase tracking-[0.16em] ${i ? "text-bg/70" : "text-muted"}`}>{k}</p>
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
    <Frame progress={progress} still={still} className="grid place-items-center bg-[radial-gradient(circle_at_50%_60%,rgb(var(--accent)/0.22),transparent_65%)]">
      {step.media.map((src, i) => (
        <motion.img
          key={src}
          src={src}
          alt=""
          loading="lazy"
          style={still ? { transform: `translateX(${(i - 1) * 62}%) rotate(${(i - 1) * 9}deg)` } : { transform: t[i] }}
          className={`absolute h-[78%] w-auto rounded-[18px] shadow-[0_30px_60px_-25px_rgb(0_0_0/0.95)] ring-1 ring-ink/10 ${i === 1 ? "z-10" : ""}`}
        />
      ))}
      <p className="absolute bottom-4 left-5 font-mono text-[10px] uppercase tracking-[0.16em] text-muted">iFund · designed by Ubaid, built by me</p>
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
    <Frame progress={progress} still={still}>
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
            className="rounded-full bg-bg/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] text-ink backdrop-blur-md ring-1 ring-ink/10"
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
    <Frame progress={progress} still={still} className="bg-[#07080a]">
      <div className="absolute inset-0 flex flex-col p-5 font-mono text-[12px] leading-relaxed sm:p-7 sm:text-[13px]">
        <p className="text-muted">
          $ npm run test:unit <span className="text-ink/40"># this portfolio&apos;s own suite</span>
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
              <Check size={15} weight="bold" className="mt-[3px] shrink-0 text-[#3ddc97]" aria-hidden="true" />
              <span className="text-ink/85">{t}</span>
            </motion.li>
          ))}
        </ul>
        <div className="mt-auto flex items-end justify-between gap-4 border-t border-ink/10 pt-4">
          <p className="text-muted">
            Separately, Amariya&apos;s
            <br />
            booking suite, <span className="text-[#3ddc97]">passing</span>
          </p>
          <p className="font-display text-[clamp(2.6rem,5vw,4rem)] font-extrabold leading-none text-ink">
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
  const typed = useTransform(progress, [0.12, 0.42], [100, 0]);
  const clipPath = useTransform(typed, (v) => `inset(0 ${v}% 0 0)`);
  const reveal = useTransform(progress, [0.3, 0.55], [0, 1]);
  const [live, setStage] = useState(0);
  // reduced motion (known only after mount) shows the end state
  const stage = still ? 2 : live;
  useEffect(() => {
    if (still) return;
    return progress.on("change", (v) => setStage(v > 0.55 ? 2 : v > 0.4 ? 1 : 0));
  }, [progress, still]);
  const stages = ["Preview", "Checked", "Live"];
  return (
    <Frame progress={progress} still={still} className="flex flex-col">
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
              className={`rounded-full px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.1em] backdrop-blur-md transition-colors duration-300 ${
                i <= stage ? (i === 2 ? "bg-[#3ddc97] text-bg" : "bg-ink text-bg") : "bg-bg/80 text-muted"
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
    <Frame progress={progress} still={still}>
      <img src={step.media[0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full object-cover object-top opacity-45" />
      <div className="absolute inset-x-5 bottom-5 rounded-[14px] bg-bg/90 p-4 backdrop-blur-md ring-1 ring-ink/10 sm:left-auto sm:w-[300px]">
        <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">The owner, in the admin</p>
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
            done >= 4 ? "bg-[#3ddc97] text-bg" : "bg-ink text-bg"
          }`}
        >
          {done >= 4 ? "Published" : "Publish"}
        </span>
      </div>
    </Frame>
  );
}

const GRAPHIC = { brief: BriefGraphic, design: DesignGraphic, build: BuildGraphic, test: TestGraphic, ship: ShipGraphic, handover: HandoverGraphic };

function Step({ step, i, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const numTransform = useTransform(scrollYProgress, (v) => `translateY(${(0.5 - v) * 60}%)`);
  const Graphic = GRAPHIC[step.graphic];
  const flip = i % 2 === 1;
  return (
    <li id={`step-${i + 1}`} ref={ref} className="relative scroll-mt-32 border-t border-ink/10 py-20 sm:py-28">
      <div className="grid items-center gap-12 lg:grid-cols-2 lg:gap-20">
        <div className={flip ? "lg:order-2" : ""}>
          <motion.span
            aria-hidden="true"
            style={still ? undefined : { transform: numTransform }}
            className="block font-display text-[clamp(4.5rem,11vw,10rem)] font-extrabold leading-[0.8] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--accent))]"
          >
            {pad(i + 1)}
          </motion.span>
          <motion.div
            data-reveal=""
            initial={still ? false : { opacity: 0, transform: "translateY(18px)" }}
            whileInView={{ opacity: 1, transform: "translateY(0px)" }}
            viewport={{ once: true, amount: 0.4 }}
            transition={{ duration: 0.6, ease: OUT }}
          >
            <h2 className="mt-6 font-display text-[clamp(1.8rem,3.4vw,3rem)] font-extrabold uppercase leading-[0.95]">
              <span className="sr-only">Step {i + 1}: </span>
              {step.title}
            </h2>
            <p className="mt-5 max-w-[46ch] text-[17px] leading-relaxed text-ink/85">{step.line}</p>
            <ul className="mt-8 space-y-5 border-l border-ink/15 pl-5">
              {step.examples.map(([name, slug, what]) => (
                <li key={name} className="text-[15px] leading-relaxed text-muted">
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
        </div>
        <div className={flip ? "lg:order-1" : ""} aria-hidden="true">
          <Graphic step={step} progress={scrollYProgress} still={still} />
        </div>
      </div>
    </li>
  );
}

// The process, step by step: each with its examples and a motion graphic that
// plays as it scrolls past. Reduced motion shows every graphic in its end state.
export default function ProcessSteps() {
  const list = useRef(null);
  const still = useReduced();
  return (
    <div ref={list}>
      <Pipeline target={list} />
      <ol className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-10">
        {STEPS.map((s, i) => (
          <Step key={s.title} step={s} i={i} still={still} />
        ))}
      </ol>
    </div>
  );
}
