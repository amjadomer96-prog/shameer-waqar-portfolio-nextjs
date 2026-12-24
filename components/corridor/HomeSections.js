import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { VISIBLE_PROJECTS } from "@/lib/projects";
import { accentVars } from "@/lib/field";

// What the corridor is made of, as plain markup: one screen per project, its
// name at the vanishing point. The 3D canvas sits behind these sections and
// follows them; without it (no JS, no WebGL, reduced motion) they read as a
// complete page on their own.

const ORIGIN = { client: "Client", studio: "Studio", own: "Own product", concept: "Concept" };

// Long words need room: size each name by its longest word so it never runs off
// the screen ("COMMUNICATION" needs much less than "KRAVE").
const nameSize = (name) => {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  return `clamp(1.25rem, ${Math.min(5.2, 88 / longest).toFixed(2)}vw, 5.2rem)`;
};

export function Segments() {
  return VISIBLE_PROJECTS.map((p, i) => (
    <section
      key={p.slug}
      id={p.slug}
      data-segment={i}
      data-accent={p.accent}
      aria-labelledby={`${p.slug}-name`}
      style={accentVars(p.accent)}
      className="pointer-events-none relative grid min-h-[100svh] place-items-center px-[var(--gx)] text-center"
    >
      <div className="segment-stage">
      <div className="segment-title max-w-[min(92vw,1100px)] [&_a]:pointer-events-auto">
        <h2
          id={`${p.slug}-name`}
          style={{ fontSize: nameSize(p.name) }}
          className="font-display tracking-[-0.03em] font-semibold leading-[1.02] [overflow-wrap:anywhere] [text-shadow:0_2px_30px_rgb(var(--bg)/0.8)]"
        >
          {p.name}
        </h2>
        <p className="mx-auto mt-5 max-w-[36ch] text-[16px] leading-snug text-ink sm:text-[19px]">{p.headline}</p>
        <p className="mt-2 text-[15px] text-accent">
          {ORIGIN[p.origin] ? `${ORIGIN[p.origin]}, ` : ""}
          {p.year}
        </p>
        <a
          href={`/work/${p.slug}`}
          className="mt-8 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-bg transition-colors duration-150 hover:bg-accent"
        >
          Open the case study
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      </div>
    </section>
  ));
}