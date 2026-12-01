"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { animate, motion, useInView, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { ABOUT, CAPABILITIES } from "@/lib/profile";
import { PROJECTS, thumbOf } from "@/lib/projects";
import { useReduced } from "@/components/motion/useReduced";

const OUT = [0.23, 1, 0.32, 1];

// Three columns of the work drifting past each other, tilted back. Pure CSS
// animation (it keeps running smoothly while the page loads); still for
// reduced motion.
function WorkWall() {
  const cols = [0, 1, 2].map((c) => PROJECTS.filter((_, i) => i % 3 === c));
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden [mask-image:linear-gradient(to_bottom,transparent,black_18%,black_70%,transparent)]">
      <div className="absolute -right-[8%] top-[-20%] grid h-[140%] w-[min(64vw,880px)] grid-cols-3 gap-4 [transform:perspective(1400px)_rotateX(24deg)_rotateZ(-12deg)] max-lg:right-[-30%] max-lg:w-[110vw] max-lg:opacity-40">
        {cols.map((list, c) => (
          <div key={c} className={`wall-col flex flex-col ${c === 1 ? "wall-col-up" : ""}`}>
            {[...list, ...list].map((p, i) => (
              <img
                key={`${p.slug}-${i}`}
                src={thumbOf(p)}
                alt=""
                width={440}
                height={275}
                loading={i < 3 ? "eager" : "lazy"}
                className="mb-4 aspect-[16/10] w-full rounded-[10px] object-cover object-top ring-1 ring-ink/10"
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

// The heading, word by word. The words are decoration; the whole sentence is
// the accessible name.
function Words({ text, still }) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden="true">
        {words.map((w, i) => (
          <span key={i} className="inline-block overflow-hidden pb-[0.08em] align-top">
            <motion.span
              data-reveal=""
              className="inline-block"
              initial={still ? false : { transform: "translateY(105%)" }}
              animate={{ transform: "translateY(0%)" }}
              transition={{ duration: 0.8, delay: 0.1 + i * 0.06, ease: OUT }}
            >
              {w}
              {i < words.length - 1 ? " " : ""}
            </motion.span>
          </span>
        ))}
      </span>
    </>
  );
}

export function AboutHero() {
  const still = useReduced();
  return (
    <header className="relative isolate flex min-h-[92svh] items-end overflow-hidden pb-20 pt-36">
      <WorkWall />
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-bg" />
      <div className="absolute inset-0 bg-[linear-gradient(to_right,rgb(var(--bg))_25%,rgb(var(--bg)/0.6)_55%,transparent)] max-lg:bg-[linear-gradient(to_top,rgb(var(--bg))_35%,rgb(var(--bg)/0.7)_70%,transparent)]" />
      <div className="wrap relative">
        <p className="label">About · Karachi, Pakistan</p>
        <h1 className="mt-5 max-w-[15ch] font-display text-[clamp(2.1rem,5vw,4.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.02em]">
          <Words text={ABOUT.heading} still={still} />
        </h1>
        <motion.p
          data-reveal=""
          initial={still ? false : { opacity: 0, transform: "translateY(12px)" }}
          animate={{ opacity: 1, transform: "translateY(0px)" }}
          transition={{ duration: 0.6, delay: 0.7, ease: OUT }}
          className="mt-7 max-w-[52ch] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-relaxed text-ink/85"
        >
          {ABOUT.intro}
        </motion.p>
        <div className="mt-9 flex flex-wrap gap-3">
          <a href="/services" className="btn btn-primary">
            See my services
          </a>
          <a href="/work" className="btn btn-ghost">
            See the work
          </a>
        </div>
      </div>
    </header>
  );
}

// "225+" counts to 225 and keeps its "+"; "~50" counts to 50 and keeps its "~".
function Stat({ value, label, i, still }) {
  const el = useRef(null);
  const seen = useInView(el, { once: true, amount: 0.8 });
  const [, pre, num, rest] = value.match(/^(\D*)(\d+)(.*)$/) ?? [null, "", null, value];
  useEffect(() => {
    if (!seen || still || !num) return;
    const c = animate(0, Number(num), {
      duration: 1.2,
      delay: i * 0.08,
      ease: OUT,
      onUpdate: (v) => el.current && (el.current.textContent = Math.round(v)),
    });
    return () => c.stop();
  }, [seen, still, num, i]);
  return (
    <div className="flex flex-col-reverse justify-end border-t border-ink/15 pt-5">
      <dt className="mt-3 max-w-[20ch] text-[15px] leading-snug text-muted">{label}</dt>
      <dd className="font-display text-[clamp(2.6rem,5.4vw,4.8rem)] font-extrabold leading-none tracking-[-0.02em]">
        {pre && <span className="text-accent">{pre}</span>}
        <span ref={el} className="tabular-nums">
          {num ?? ""}
        </span>
        <span className="text-accent">{rest}</span>
      </dd>
    </div>
  );
}

export function AboutStory() {
  const still = useReduced();
  return (
    <section aria-labelledby="story-title" className="relative border-t border-ink/10 bg-bg py-24 sm:py-32">
      <div className="wrap">
        <dl className="grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-4">
          {ABOUT.facts.map((f, i) => (
            <Stat key={f.label} {...f} i={i} still={still} />
          ))}
        </dl>
        <div className="mt-24 grid gap-10 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-20">
          <div className="lg:sticky lg:top-28 lg:self-start">
            <p className="label">The story</p>
            <h2 id="story-title" className="mt-4 font-display text-[clamp(1.6rem,2.5vw,2.4rem)] font-extrabold uppercase leading-[0.95]">
              Design and development, under one roof
            </h2>
          </div>
          <div className="space-y-6">
            {ABOUT.paragraphs.map((p, i) => (
              <motion.p
                key={p}
                data-reveal=""
                initial={still ? false : { opacity: 0, transform: "translateY(16px)" }}
                whileInView={{ opacity: 1, transform: "translateY(0px)" }}
                viewport={{ once: true, amount: 0.5 }}
                transition={{ duration: 0.6, ease: OUT }}
                className={i === 0 ? "text-[clamp(1.2rem,1.9vw,1.55rem)] leading-[1.45] text-ink" : "max-w-[62ch] text-[17px] leading-relaxed text-ink/80"}
              >
                {p}
              </motion.p>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

// What each capability looks like in shipped work.
const PROOF = {
  "Websites and web apps": { slug: "aa-communication", src: "/work/aa-communication/poster.webp" },
  "Mobile apps": { slug: "ifund", src: "/work/ifund/app/04-dashboard.jpg", phone: true },
  "3D and interactive": { slug: "elysium-3d-store", src: "/work/elysium-3d-store/poster.webp" },
  "AI and automation": { slug: "amariya", src: "/work/amariya/poster.webp" },
};

function Capability({ c, i, still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start end", "end start"] });
  const transform = useTransform(scrollYProgress, (v) => `translateY(${(v - 0.5) * -12}%) scale(1.12)`);
  const proof = PROOF[c.title];
  const project = PROJECTS.find((p) => p.slug === proof?.slug);
  return (
    <motion.li
      ref={ref}
      data-reveal=""
      initial={still ? false : { opacity: 0, transform: "translateY(24px)" }}
      whileInView={{ opacity: 1, transform: "translateY(0px)" }}
      viewport={{ once: true, amount: 0.3 }}
      transition={{ duration: 0.6, delay: (i % 2) * 0.1, ease: OUT }}
    >
      <a href={`/work/${proof.slug}`} className="group block">
        <span className={`relative block aspect-[16/11] overflow-hidden rounded-[16px] ring-1 ring-ink/10 ${proof.phone ? "bg-[radial-gradient(circle_at_50%_70%,rgb(var(--accent)/0.25),rgb(var(--surface)))]" : "bg-surface"}`}>
          <motion.span style={still ? undefined : { transform }} className="absolute inset-0 block">
            <Image
              src={proof.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 45vw, 92vw"
              className={proof.phone ? "object-contain p-[8%] drop-shadow-[0_30px_40px_rgb(0_0_0/0.7)]" : "object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.04]"}
            />
          </motion.span>
          <span className="absolute left-4 top-4 rounded-full bg-bg/85 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] backdrop-blur-md">
            {String(i + 1).padStart(2, "0")} · {project?.name}
          </span>
        </span>
        <span className="mt-6 flex items-start justify-between gap-4">
          <span className="font-display text-[clamp(1.4rem,2.2vw,2rem)] font-extrabold uppercase leading-none transition-colors duration-150 group-hover:text-accent">
            {c.title}
          </span>
          <ArrowUpRight size={20} aria-hidden="true" className="mt-1 shrink-0 text-muted transition-colors duration-150 group-hover:text-accent" />
        </span>
        <span className="mt-3 block max-w-[52ch] text-[16px] leading-relaxed text-ink/75">{c.line}</span>
      </a>
    </motion.li>
  );
}

export function AboutCapabilities() {
  const still = useReduced();
  return (
    <section aria-labelledby="do-title" className="relative border-t border-ink/10 bg-bg py-24 sm:py-32">
      <div className="wrap">
        <p className="label">What I do</p>
        <h2 id="do-title" className="mt-4 max-w-[18ch] font-display text-[clamp(1.8rem,3.8vw,3.4rem)] font-extrabold uppercase leading-[0.95]">
          What I build, with the work to show for it
        </h2>
        <ul className="mt-16 grid gap-x-10 gap-y-20 md:grid-cols-2">
          {CAPABILITIES.map((c, i) => (
            <Capability key={c.title} c={c} i={i} still={still} />
          ))}
        </ul>
      </div>
    </section>
  );
}

// The vertical line beside the experience list, drawn as it scrolls past.
export function TimelineLine() {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 60%"] });
  const transform = useTransform(scrollYProgress, (v) => `scaleY(${Math.min(1, Math.max(0, v))})`);
  const still = useReduced();
  return (
    <span ref={ref} aria-hidden="true" className="absolute bottom-0 left-0 top-0 w-px bg-ink/10">
      <motion.span style={still ? undefined : { transform }} className="absolute inset-0 block origin-top bg-accent" />
    </span>
  );
}
