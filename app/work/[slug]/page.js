import { notFound } from "next/navigation";
import { ArrowRight, ArrowUpRight } from "@phosphor-icons/react/ssr";
import { PROJECTS, teaserOf } from "@/lib/projects";
import { hexToTriplet } from "@/lib/field";
import { NAME, caseStudyJsonLd, caseStudyUrl, social } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import Showcase from "@/components/case/Showcase";
import ZoomVideo from "@/components/motion/ZoomVideo";
import Chapters from "@/components/case/Chapters";
import { AMARIYA_CHAPTERS } from "@/lib/amariya";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import { Contact, Footer } from "@/components/site/Sections";
import { ProjectDetails } from "@/components/showcase/ProjectParts";
import CaseMedia from "@/components/work/CaseMedia";

// One page per project. Only listed projects exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return PROJECTS.map((p) => ({ slug: p.slug }));
}

const find = (slug) => PROJECTS.find((p) => p.slug === slug);

export async function generateMetadata({ params }) {
  const { slug } = await params;
  const project = find(slug);
  if (!project) return {};
  const { title, description } = project.seo;
  return {
    title,
    description,
    alternates: { canonical: `/work/${slug}` },
    ...social({
      title: `${title} | ${NAME}`,
      description,
      url: caseStudyUrl(slug),
      type: "article",
      images: [{ url: `/og/${slug}.jpg`, width: 1200, height: 630, alt: `${project.name}: ${project.headline}` }],
    }),
  };
}

// Long words need room: size a name by its longest word so it never runs off screen
const nameSize = (name) => {
  const longest = Math.max(...name.split(/\s+/).map((w) => w.length));
  return `clamp(1.25rem, ${Math.min(8, 100 / longest).toFixed(2)}vw, 7.5rem)`;
};

const H2 = "text-[clamp(2rem,4.6vw,3.6rem)] font-semibold leading-[1] tracking-[-0.035em]";

export default async function CaseStudy({ params }) {
  const { slug } = await params;
  const project = find(slug);
  if (!project) notFound();

  const index = PROJECTS.indexOf(project);
  const next = PROJECTS[(index + 1) % PROJECTS.length];

  const ORIGIN = { client: "Client work", studio: "Legit Design Studio", own: "My own product", concept: "Concept" };
  const facts = [
    ["Role", project.role],
    ["For", ORIGIN[project.origin]],
    ["Year", <time dateTime={project.year}>{project.year}</time>],
  ];

  return (
    <>
      <JsonLd data={caseStudyJsonLd(project)} />
      <div className="relative z-10" style={{ "--accent": hexToTriplet(project.accent) }}>
        <Chrome />
        <main id="main">
          {/* the opener: the project's own frames in motion, the name over them */}
          <section id="top" aria-labelledby="case-title" className="relative flex min-h-[100svh] flex-col justify-end overflow-hidden">
            {/* phones: the showcase takes the top half and the text sits below it */}
            <Showcase project={project} priority lift={0.32} className="max-lg:bottom-auto max-lg:h-[50svh]" />
            {/* shade only under the text, so the work above stays at full strength */}
            <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 h-[74%] bg-[linear-gradient(to_top,rgb(var(--bg))_0%,rgb(var(--bg)/0.94)_50%,rgb(var(--bg)/0.6)_78%,transparent)] max-lg:h-[60%]" />
            <div className="relative z-10 mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-14 pt-32 max-lg:pt-[46svh]">
              <nav aria-label="Breadcrumb">
                <ol className="label flex flex-wrap items-center gap-x-2 gap-y-1">
                  <li>
                    <a href="/" className="inline-flex min-h-11 items-center hover:text-ink md:min-h-0">
                      {NAME}
                    </a>
                  </li>
                  <li aria-hidden="true" className="text-ink/25">
                    /
                  </li>
                  <li>
                    <a href="/#index" className="inline-flex min-h-11 items-center hover:text-ink md:min-h-0">
                      Work
                    </a>
                  </li>
                  <li aria-hidden="true" className="text-ink/25">
                    /
                  </li>
                  <li aria-current="page" className="text-accent">
                    {project.name}
                  </li>
                </ol>
              </nav>
              <h1 id="case-title" className="mt-5">
                <span className="block font-display tracking-[-0.03em] font-semibold leading-[1.02] [overflow-wrap:anywhere] [text-shadow:0_4px_40px_rgb(12_17_15/0.85)]" style={{ fontSize: nameSize(project.name) }}>
                  {project.name}
                </span>{" "}
                <span className="rise mt-5 block max-w-[30ch] text-[clamp(1.25rem,2.4vw,2rem)] font-medium leading-[1.15] tracking-[-0.03em] text-ink/85">
                  {project.headline}
                </span>
              </h1>
              <dl className="rise mt-10 grid grid-cols-2 gap-x-6 border-t border-ink/15 lg:grid-cols-4 lg:gap-x-8" style={{ "--d": "0.15s" }}>
                {facts.map(([k, v]) => (
                  <div key={k} className="border-b border-ink/10 py-4 lg:border-b-0">
                    <dt className="label">{k}</dt>
                    <dd className="mt-2 text-[15px] leading-snug text-ink/85">{v}</dd>
                  </div>
                ))}
                <div className="py-4">
                  <dt className="label">Live</dt>
                  <dd className="mt-2 text-[15px] leading-snug">
                    {project.live ? (
                      <a href={project.live} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-accent hover:underline">
                        {project.domain}
                        <ArrowUpRight size={14} aria-hidden="true" />
                        <span className="sr-only">(opens in a new tab)</span>
                      </a>
                    ) : (
                      <span className="text-muted">{project.domain ?? "No public link"}</span>
                    )}
                  </dd>
                </div>
              </dl>
            </div>
          </section>

          <section aria-label="Introduction" className="border-t border-ink/10 py-16 sm:py-24">
            <p className="wrap max-w-[62ch] text-[clamp(1.15rem,1.9vw,1.45rem)] leading-relaxed text-ink/85">{project.intro}</p>
          </section>

          <ZoomVideo {...teaserOf(project)} title={`${project.name} in motion`} line={`A short motion piece made from the screens of ${project.name}, without sound.`} />

          <div>
            <CaseMedia project={project} />
            {project.slug === "amariya" && <Chapters chapters={AMARIYA_CHAPTERS} />}

            <section aria-label="Brief and result" className="border-t border-ink/10 py-20 sm:py-28">
              <div className="wrap grid gap-12 md:grid-cols-2 md:gap-16">
                <div>
                  <h2 className="label">The brief</h2>
                  <p className="mt-5 max-w-[34ch] text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium leading-[1.25] tracking-[-0.025em]">
                    {project.brief}
                  </p>
                </div>
                <div>
                  <h2 className="label">The result</h2>
                  <p className="mt-5 max-w-[34ch] text-[clamp(1.35rem,2.4vw,1.85rem)] font-medium leading-[1.25] tracking-[-0.025em] text-ink/80">
                    {project.outcome}
                  </p>
                </div>
              </div>
            </section>

            <section aria-labelledby="built-title" className="border-t border-ink/10">
              <div className="wrap pt-20 sm:pt-28">
                <p className="label">Features</p>
                <h2 id="built-title" className={`mt-4 ${H2}`}>
                  What I built.
                </h2>
              </div>
              <ProjectDetails project={project} caseStudy={false} />
            </section>

            <section aria-labelledby="next-title" className="border-t border-ink/10" style={{ "--accent": hexToTriplet(next.accent) }}>
              <a
                href={`/work/${next.slug}`}
                aria-label={`Next case study: ${next.name}`}
                className="group relative flex min-h-[78svh] flex-col justify-end overflow-hidden"
              >
                <Showcase project={next} preset="cardTunnel" />
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-bg via-bg/40 to-bg/30" />
                <span className="relative z-10 mx-auto flex w-full max-w-[1480px] items-end justify-between gap-8 px-[clamp(16px,3vw,40px)] pb-14">
                  <span>
                    <span id="next-title" className="label block">
                      Next case study
                    </span>
                    <span className="mt-4 block font-display tracking-[-0.03em] font-semibold leading-[1.02] transition-colors duration-200 group-hover:text-accent [overflow-wrap:anywhere]" style={{ fontSize: nameSize(next.name) }}>
                      {next.name}
                    </span>
                    <span className="mt-3 block max-w-[48ch] text-[17px] text-ink/80">{next.headline}</span>
                  </span>
                  <ArrowRight
                    size={44}
                    aria-hidden="true"
                    className="mb-2 shrink-0 text-ink/70 transition-transform duration-200 ease-snap group-hover:translate-x-1.5 group-hover:text-accent"
                  />
                </span>
              </a>
            </section>
          </div>

          <Contact />
        </main>
        <Footer />
      </div>
      <CommandPalette />
    </>
  );
}
