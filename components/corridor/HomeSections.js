import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { VISIBLE_PROJECTS } from "@/lib/projects";
import { accentVars } from "@/lib/field";

// What the corridor is made of, as plain markup: one screen per project, with its
// name on a small card in the corner, so nothing covers the work. The 3D canvas sits behind these sections and
// follows them; without it (no JS, no WebGL, reduced motion) they read as a
// complete page on their own.

const ORIGIN = { client: "Client", studio: "Studio", own: "Own product", concept: "Concept" };

export function Segments() {
  return VISIBLE_PROJECTS.map((p, i) => (
    <section
      key={p.slug}
      id={p.slug}
      data-segment={i}
      data-accent={p.accent}
      aria-labelledby={`${p.slug}-name`}
      style={accentVars(p.accent)}
      className="pointer-events-none relative grid min-h-[100svh] items-end"
    >
      <div className="segment-stage">
      <div className="caption-card [&_a]:pointer-events-auto">
        <h2 id={`${p.slug}-name`} className="font-display text-[clamp(1.35rem,1.9vw,1.75rem)] font-semibold leading-[1.1] tracking-[-0.03em]">
          {p.name}
        </h2>
        <p className="mt-2 text-[15px] leading-snug text-ink">{p.headline}</p>
        <p className="mt-2 text-[14px] text-accent">
          {ORIGIN[p.origin] ? `${ORIGIN[p.origin]}, ` : ""}
          {p.year}
        </p>
        <a
          href={`/work/${p.slug}`}
          className="mt-5 inline-flex h-11 items-center gap-2 rounded-full bg-ink px-5 text-[14px] font-medium text-bg transition-colors duration-150 hover:bg-accent"
        >
          Open the case study
          <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>
      </div>
    </section>
  ));
}