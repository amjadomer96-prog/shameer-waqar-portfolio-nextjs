import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { VISIBLE_PROJECTS } from "@/lib/projects";
import { hexToTriplet } from "@/lib/field";

// What the corridor is made of, as plain markup: one screen per project, its
// name at the vanishing point. The 3D canvas sits behind these sections and
// follows them; without it (no JS, no WebGL, reduced motion) they read as a
// complete page on their own.

const ORIGIN = { client: "Client", studio: "Studio", own: "Own product", concept: "Concept" };

// Long words need room: size each name by its longest word so it never runs off
// the screen ("COMMUNICATION" needs much less than "KRAVE").
const nameSize = (name) => {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  return `clamp(1.25rem, ${Math.min(8, 100 / longest).toFixed(2)}vw, 7.5rem)`;
};

export function Intro() {
  return (
    <header id="top" className="pointer-events-none relative isolate flex min-h-[100svh] flex-col justify-end px-[clamp(16px,3vw,40px)] pb-[12vh] pt-28">
      {/* a shade under the words, so they read over the brightest tiles */}
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10 bg-[linear-gradient(to_top,rgb(var(--bg))_0%,rgb(var(--bg)/0.88)_30%,rgb(var(--bg)/0.35)_62%,transparent_82%),linear-gradient(to_right,rgb(var(--bg)/0.55),transparent_70%)]"
      />
      <p className="label rise">Full stack developer · Karachi</p>
      <h1 className="mt-5 max-w-[14ch] font-display tracking-[-0.035em] text-[clamp(2.6rem,7.4vw,7rem)] font-semibold leading-[1.02] [text-shadow:0_4px_40px_rgb(12_17_15/0.8)]">
        Walk through the work
      </h1>
      <p className="rise mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink/85">
        I&apos;m Shameer Waqar. I design and build websites, mobile apps, online stores, AI tools
        and business software. {VISIBLE_PROJECTS.length} projects line this corridor: scroll to walk through them,
        or open the index.
      </p>
    </header>
  );
}

export function Segments() {
  return VISIBLE_PROJECTS.map((p, i) => (
    <section
      key={p.slug}
      id={p.slug}
      data-segment={i}
      data-accent={p.accent}
      aria-labelledby={`${p.slug}-name`}
      style={{ "--accent": hexToTriplet(p.accent) }}
      className="pointer-events-none relative grid min-h-[100svh] place-items-center px-[clamp(16px,3vw,40px)] text-center"
    >
      <div className="max-w-[min(92vw,1100px)] [&_a]:pointer-events-auto">
        <p className="inline-block rounded-full bg-bg/75 px-3 py-1.5 font-mono text-[12px] uppercase tracking-[0.18em] text-accent backdrop-blur-md">
          <span className="tabular-nums">{String(i + 1).padStart(2, "0")}</span>
          <span className="text-muted"> / {VISIBLE_PROJECTS.length}</span>
          <span className="mx-3 text-ink/25" aria-hidden="true">
            ·
          </span>
          {ORIGIN[p.origin] ?? ""} {p.year}
        </p>
        <h2
          id={`${p.slug}-name`}
          style={{ fontSize: nameSize(p.name) }}
          className="mt-4 font-display tracking-[-0.035em] font-semibold leading-[1.02] [overflow-wrap:anywhere] [text-shadow:0_2px_30px_rgb(12_17_15/0.65)]"
        >
          {p.name}
        </h2>
        <p className="mx-auto mt-5 max-w-[40ch] text-[16px] leading-snug sm:text-[18px]">
          <span className="rounded-md bg-bg/70 px-2 py-0.5 text-ink/90 [box-decoration-break:clone] backdrop-blur-md">{p.headline}</span>
        </p>
        <a
          href={`/work/${p.slug}`}
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full border border-ink/20 bg-bg/60 px-5 text-[14px] backdrop-blur-md transition-colors duration-150 hover:border-accent hover:text-accent"
        >
          Open the case study
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
    </section>
  ));
}