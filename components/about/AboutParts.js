"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import { animate, motion, useInView, useMotionValue, useScroll, useTransform } from "motion/react";
import { ArrowUpRight } from "@phosphor-icons/react";
import { ABOUT, CAPABILITIES, EDUCATION, ROLES } from "@/lib/profile";
import { ENGAGEMENT } from "@/lib/services";
import { PROJECTS } from "@/lib/projects";
import CodeCard from "@/components/about/CodeCard";
import { useReduced } from "@/components/motion/useReduced";

const OUT = [0.23, 1, 0.32, 1];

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

// Facts beside the photo: the short answers a client looks for first.
const AT_A_GLANCE = [
  ["Role", "Full Stack Developer, Legit Design Studio"],
  ["Based in", "Karachi, Pakistan (UTC+5)"],
  ["Works with", "USA, UK, Europe, Canada, Australia"],
  ["Studio", "Design&Dev, for larger projects"],
];

export function AboutHero() {
  const still = useReduced();
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end start"] });
  const drift = useTransform(scrollYProgress, (v) => `translateY(${v * 10}%) scale(${1.04 + v * 0.04})`);
  return (
    <header ref={ref} className="relative overflow-hidden pb-20 pt-32 sm:pt-40">
      <div className="wrap grid items-center gap-12 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,0.9fr)] lg:gap-20">
        <div className="lg:order-2">
          {ABOUT.photo ? (
            <motion.figure
              initial={still ? false : { opacity: 0, transform: "translateY(24px) scale(0.97)" }}
              animate={{ opacity: 1, transform: "translateY(0px) scale(1)" }}
              transition={{ duration: 0.9, ease: OUT }}
              className="relative mx-auto aspect-[4/5] w-full max-w-[min(460px,62vw)] overflow-hidden lg:max-w-[460px] rounded-[24px] bg-surface ring-1 ring-ink/10"
            >
              <motion.span style={still ? undefined : { transform: drift }} className="absolute inset-0 block">
                <Image src={ABOUT.photo} alt={ABOUT.photoAlt} fill priority sizes="(min-width: 1024px) 460px, 90vw" className="object-cover" />
              </motion.span>
              <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-bg/80 to-transparent" />
              <figcaption className="absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-bg/85 px-3.5 py-2 text-[13px] backdrop-blur-md">
                <span className="h-2 w-2 rounded-full bg-[#7fe0b0]" aria-hidden="true" />
                Available for new projects
              </figcaption>
            </motion.figure>
          ) : (
            <CodeCard />
          )}
        </div>
        <div>
          <p className="label">About</p>
          <h1 className="mt-5 max-w-[12ch] font-display tracking-[-0.035em] text-[clamp(2.4rem,5.6vw,5.4rem)] font-semibold leading-[1.02]">
            <Words text={ABOUT.heading} still={still} />
          </h1>
          <motion.p
            data-reveal=""
            initial={still ? false : { opacity: 0, transform: "translateY(12px)" }}
            animate={{ opacity: 1, transform: "translateY(0px)" }}
            transition={{ duration: 0.6, delay: 0.6, ease: OUT }}
            className="mt-7 max-w-[48ch] text-[clamp(1.05rem,1.5vw,1.25rem)] leading-relaxed text-ink/85"
          >
            {ABOUT.intro}
          </motion.p>
          <dl className="mt-10 grid gap-x-8 gap-y-5 border-t border-ink/10 pt-6 sm:grid-cols-2">
            {AT_A_GLANCE.map(([k, v]) => (
              <div key={k}>
                <dt className="label">{k}</dt>
                <dd className="mt-1.5 text-[15px] leading-snug text-ink/90">{v}</dd>
              </div>
            ))}
          </dl>
          <div className="mt-10 flex flex-wrap gap-3">
            <a href="/contact" className="btn btn-primary">
              Start a project
            </a>
            <a href="/work" className="btn btn-ghost">
              See the work
            </a>
          </div>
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
      <dd className="whitespace-nowrap font-display tracking-[-0.035em] text-[clamp(1.9rem,2.4vw,2.6rem)] font-semibold leading-none">
        {pre && <span className="text-accent">{pre}</span>}
        <span ref={el} className="tabular-nums">
          {num ?? ""}
        </span>
        <span className="text-accent">{rest}</span>
      </dd>
    </div>
  );
}

// What each capability looks like in shipped work.
const PROOF = {
  "Websites and web apps": { slug: "aa-communication", src: "/work/aa-communication/poster.webp" },
  "Mobile apps": { slug: "safalife", src: "/images/shot-salah.jpg", phone: true },
  "3D and interactive": { slug: "elysium-3d-store", src: "/work/elysium-3d-store/poster.webp" },
  "AI and automation": { slug: "amariya", src: "/work/amariya/poster.webp" },
};

// Fades a chapter's item in once the chapter's own progress passes `at`.
// Without a progress (stacked layout) it is simply shown.
function Rise({ local, at, as = "div", className, children }) {
  const shown = useMotionValue(1);
  const opacity = useTransform(local ?? shown, [at, at + 0.12], [0, 1]);
  const transform = useTransform(local ?? shown, [at, at + 0.12], ["translateY(18px)", "translateY(0px)"]);
  const Tag = motion[as];
  return (
    <Tag style={local ? { opacity, transform } : undefined} className={className}>
      {children}
    </Tag>
  );
}

function Story({ local, still }) {
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] lg:gap-16">
      <div className="space-y-4">
        {ABOUT.paragraphs.map((p, i) => (
          <Rise key={p} local={local} at={0.05 + i * 0.1} as="p" className={i === 0 ? "text-[clamp(1.05rem,1.4vw,1.3rem)] leading-[1.45] text-ink" : "max-w-[62ch] text-[15px] leading-relaxed text-ink/80"}>
            {p}
          </Rise>
        ))}
      </div>
      <dl className="grid grid-cols-2 content-start gap-x-6 gap-y-10">
        {ABOUT.facts.map((f, i) => (
          <Stat key={f.label} {...f} i={i} still={still} />
        ))}
      </dl>
    </div>
  );
}

function Build({ local }) {
  return (
    <ul className="grid gap-5 sm:grid-cols-2 lg:gap-6">
      {CAPABILITIES.map((c, i) => {
        const proof = PROOF[c.title];
        const project = PROJECTS.find((p) => p.slug === proof.slug);
        return (
          <Rise key={c.title} local={local} at={0.05 + i * 0.12} as="li">
            <a href={`/work/${proof.slug}`} className="group grid grid-cols-[minmax(0,0.75fr)_minmax(0,1.25fr)] items-center gap-5 rounded-[18px] border border-ink/10 bg-surface/60 p-4 transition-colors duration-200 hover:border-accent/50">
              <span className={`relative block aspect-[4/3] overflow-hidden rounded-[12px] ${proof.phone ? "bg-[radial-gradient(circle_at_50%_70%,rgb(var(--accent)/0.25),rgb(var(--surface)))]" : "bg-surface"}`}>
                <Image src={proof.src} alt="" fill sizes="(min-width: 1024px) 220px, 40vw" className={proof.phone ? "object-contain p-[6%]" : "object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.05]"} />
              </span>
              <span>
                <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-accent">{project?.name}</span>
                <span className="mt-2 flex items-start justify-between gap-2 font-display tracking-[-0.035em] text-[clamp(0.95rem,1.2vw,1.15rem)] font-semibold leading-[1.02] transition-colors duration-150 group-hover:text-accent">
                  {c.title}
                  <ArrowUpRight size={16} aria-hidden="true" className="mt-0.5 shrink-0" />
                </span>
                <span className="mt-2 block text-[14px] leading-relaxed text-ink/75">{c.line}</span>
              </span>
            </a>
          </Rise>
        );
      })}
    </ul>
  );
}

function How({ local }) {
  return (
    <ol className="grid gap-px overflow-hidden rounded-[18px] bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-3">
      {ENGAGEMENT.map(([t, d], i) => (
        <li key={t} className="bg-bg p-6 lg:p-7">
          <Rise local={local} at={0.04 + i * 0.09}>
            <span className="font-display tracking-[-0.035em] text-[2.2rem] font-semibold leading-none text-transparent [-webkit-text-stroke:1.2px_rgb(var(--accent))]">{String(i + 1).padStart(2, "0")}</span>
            <h3 className="mt-4 text-[1.15rem] font-semibold tracking-[-0.02em]">{t}</h3>
            <p className="mt-2 text-[14px] leading-relaxed text-muted">{d}</p>
          </Rise>
        </li>
      ))}
    </ol>
  );
}

function Experience({ local }) {
  const role = ROLES[0];
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)] lg:gap-16">
      <Rise local={local} at={0.05}>
        <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-ink/15 pt-5">
          <h3 className="font-display tracking-[-0.035em] text-[clamp(1.3rem,2vw,1.8rem)] font-semibold ">{role.title}</h3>
          <p className="font-mono text-[13px] text-muted">{role.period}</p>
        </div>
        <p className="mt-1 text-[15px] text-accent">{role.org}</p>
        <ul className="plus-list mt-5 space-y-3 text-[15px] leading-relaxed text-ink/80">
          {role.lines.map((l) => (
            <li key={l}>{l}</li>
          ))}
        </ul>
      </Rise>
      <Rise local={local} at={0.25}>
        <h3 className="label border-t border-ink/15 pt-5">Education</h3>
        <ul className="mt-4">
          {EDUCATION.map((e) => (
            <li key={e.title} className="border-b border-ink/10 py-4">
              <p className="text-[16px] font-medium">{e.title}</p>
              <p className="mt-0.5 flex justify-between gap-4 text-[14px] text-muted">
                {e.org} <span className="font-mono text-[13px]">{e.period}</span>
              </p>
            </li>
          ))}
        </ul>
      </Rise>
    </div>
  );
}

const CHAPTERS = [
  { id: "story", label: "Who I am", title: "One person who knows how every part fits", Body: Story },
  { id: "build", label: "What I build", title: "What I build, with the work to show for it", Body: Build },
  { id: "how", label: "How I work", title: "From first call to launch", Body: How },
  { id: "experience", label: "Experience", title: "Where the work happens", Body: Experience },
];
const N = CHAPTERS.length;

// One chapter on the pinned stage. Neighbours crossfade around each boundary,
// so the stage is never empty between chapters.
function Panel({ c, i, progress, still }) {
  const start = i / N;
  const end = (i + 1) / N;
  const edge = 0.12 / N;
  const first = i === 0;
  const last = i === N - 1;
  // kept inside 0..1: Motion hands these to the browser, which rejects offsets outside it
  const at = [Math.max(0, start - edge), start + edge, end - edge, Math.min(1, end + edge)];
  const opacity = useTransform(progress, at, [first ? 1 : 0, 1, 1, last ? 1 : 0]);
  const transform = useTransform(progress, at, [first ? "translateY(0px)" : "translateY(40px)", "translateY(0px)", "translateY(0px)", last ? "translateY(0px)" : "translateY(-40px)"]);
  const local = useTransform(progress, [start, end], [0, 1]);
  const visibility = useTransform(opacity, (v) => (v < 0.02 ? "hidden" : "visible"));
  const Body = c.Body;
  return (
    <motion.div style={{ opacity, transform, visibility }} className="absolute inset-0 flex flex-col justify-center">
      <ChapterHead c={c} i={i} />
      <div className="mt-8">
        <Body local={first ? undefined : local} still={still} />
      </div>
    </motion.div>
  );
}

function ChapterHead({ c, i }) {
  return (
    <div className="flex items-end gap-6">
      <span aria-hidden="true" className="font-display tracking-[-0.035em] text-[clamp(3rem,6vw,5.5rem)] font-semibold leading-[1.02] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--accent))]">
        {String(i + 1).padStart(2, "0")}
      </span>
      <div>
        <p className="label">{c.label}</p>
        <h2 className="mt-3 max-w-[24ch] font-display tracking-[-0.035em] text-[clamp(1.4rem,2.4vw,2.3rem)] font-semibold leading-[1.02]">{c.title}</h2>
      </div>
    </div>
  );
}

// The rail beside the stage: each chapter's name, the current one lit, and a
// line that fills with the scroll.
function Rail({ progress }) {
  const [at, setAt] = useState(0);
  useEffect(() => progress.on("change", (v) => setAt(Math.min(N - 1, Math.floor(v * N)))), [progress]);
  const fill = useTransform(progress, (v) => `scaleY(${Math.min(1, Math.max(0, v))})`);
  return (
    <nav aria-label="Chapters" className="relative pl-5">
      <span aria-hidden="true" className="absolute inset-y-0 left-0 w-px bg-ink/10">
        <motion.span style={{ transform: fill }} className="absolute inset-0 block origin-top bg-accent" />
      </span>
      <ol className="space-y-4">
        {CHAPTERS.map((c, i) => (
          <li key={c.id}>
            <a href={`#${c.id}`} className={`block font-mono text-[11px] uppercase tracking-[0.14em] transition-colors duration-200 ${i === at ? "text-ink" : "text-muted hover:text-ink"}`}>
              <span className={i === at ? "text-accent" : ""}>{String(i + 1).padStart(2, "0")}</span> {c.label}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}

// The story in four chapters. On a wide screen with motion allowed, a stage
// stays pinned while each chapter takes its turn as you scroll; on phones,
// short screens and reduced motion the chapters simply stack.
export function AboutChapters() {
  const still = useReduced();
  const [pinned, setPinned] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia("(min-width: 1024px) and (min-height: 720px)");
    const set = () => setPinned(mq.matches && !still);
    set();
    mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, [still]);
  if (!pinned) {
    return (
      <div className="border-t border-ink/10">
        {CHAPTERS.map((c, i) => (
          <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="wrap scroll-mt-24 border-b border-ink/10 py-20 sm:py-28">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:gap-6">
              <span aria-hidden="true" className="font-display tracking-[-0.035em] text-[clamp(3rem,12vw,5rem)] font-semibold leading-[1.02] text-transparent [-webkit-text-stroke:1.5px_rgb(var(--accent))]">
                {String(i + 1).padStart(2, "0")}
              </span>
              <div>
                <p className="label">{c.label}</p>
                <h2 id={`${c.id}-title`} className="mt-3 max-w-[22ch] font-display tracking-[-0.035em] text-[clamp(1.5rem,6vw,2.4rem)] font-semibold leading-[1.02]">
                  {c.title}
                </h2>
              </div>
            </div>
            <div className="mt-10">
              <c.Body still={still} />
            </div>
          </section>
        ))}
      </div>
    );
  }

  return <Pinned still={still} />;
}

// Its own component so the scroll tracker attaches when this section mounts
// (the stacked layout renders first, before the screen size is known).
function Pinned({ still }) {
  const ref = useRef(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start start", "end end"] });
  return (
    <section
      ref={ref}
      aria-label="About, in four chapters"
      className="relative border-t border-ink/10"
      style={{ height: `${N * 100}svh` }}
    >
      <div className="sticky top-0 h-[100svh] overflow-hidden">
        <div className="wrap grid h-full grid-cols-[180px_minmax(0,1fr)] gap-14 pb-10 pt-24">
          <div className="self-center">
            <Rail progress={scrollYProgress} />
          </div>
          <div className="relative">
            {CHAPTERS.map((c, i) => (
              <Panel key={c.id} c={c} i={i} progress={scrollYProgress} still={still} />
            ))}
          </div>
        </div>
      </div>
      {/* anchors at each chapter's stretch of scroll, for the rail and the palette */}
      <div aria-hidden="true" className="absolute inset-x-0 top-0">
        {CHAPTERS.map((c) => (
          <span key={c.id} id={c.id} className="block h-[100svh]" />
        ))}
      </div>
    </section>
  );
}
