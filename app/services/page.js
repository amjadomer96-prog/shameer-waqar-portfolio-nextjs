import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { PAGES, pageUrl } from "@/lib/pages";
import { servicesJsonLd, social } from "@/lib/seo";
import { ENGAGEMENT, SERVICES, SERVICES_FAQ } from "@/lib/services";
import { PROJECTS, thumbOf } from "@/lib/projects";
import { hexToTriplet } from "@/lib/field";
import JsonLd from "@/components/seo/JsonLd";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import { Scene } from "@/components/gl/GL";
import VelocityRows from "@/components/motion/VelocityRows";
import Reveal from "@/components/motion/Reveal";
import { Contact, Footer } from "@/components/site/Sections";

const page = PAGES.services;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("services") }),
};

const H2 = "font-display tracking-[-0.03em] text-[clamp(1.8rem,3.8vw,3.4rem)] font-semibold leading-[1.02]";

// One service: what it is, what it covers, and the shipped work behind it.
function Service({ s, i }) {
  const proof = s.proof.map((slug) => PROJECTS.find((p) => p.slug === slug)).filter(Boolean);
  return (
    <Reveal
      as="li"
      id={s.id}
      className="group grid scroll-mt-28 gap-6 border-t border-ink/10 py-12 lg:grid-cols-[minmax(0,0.12fr)_minmax(0,0.5fr)_minmax(0,0.6fr)] lg:gap-10"
    >
      <span className="font-mono text-[13px] text-accent">{String(i + 1).padStart(2, "0")}</span>
      <div>
        <h3 className="font-display tracking-[-0.03em] text-[clamp(1.4rem,2.4vw,2.1rem)] font-semibold leading-[1.02]">{s.title}</h3>
        <p className="mt-4 max-w-[46ch] text-[17px] leading-relaxed text-ink/85">{s.line}</p>
        <ul className="mt-6 flex flex-wrap gap-2">
          {s.covers.map((c) => (
            <li key={c} className="rounded-full border border-ink/15 px-3.5 py-1.5 text-[13px] text-ink/80">
              {c}
            </li>
          ))}
        </ul>
      </div>
      <div>
        {proof.length > 0 && (
          <>
            <p className="label">Shipped work</p>
            <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
              {proof.map((p) => (
                <li key={p.slug} style={{ "--accent": hexToTriplet(p.accent) }}>
                  <a href={`/work/${p.slug}`} className="group/p block">
                    <span className="block overflow-hidden rounded-[10px] bg-surface ring-1 ring-ink/10">
                      <img
                        src={thumbOf(p)}
                        alt=""
                        width={440}
                        height={275}
                        loading="lazy"
                        className="aspect-[16/10] w-full object-cover object-top transition-transform duration-500 ease-out group-hover/p:scale-[1.05]"
                      />
                    </span>
                    <span className="mt-2 flex items-center gap-1 text-[14px] font-medium transition-colors duration-150 group-hover/p:text-accent">
                      {p.name}
                      <ArrowUpRight size={12} aria-hidden="true" />
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </>
        )}
      </div>
    </Reveal>
  );
}

export default function ServicesPage() {
  return (
    <>
      <JsonLd data={servicesJsonLd(SERVICES, SERVICES_FAQ, pageUrl("services"))} />
      <Chrome />
      <main id="main">
        <div className="relative isolate">
        <PageHead
          label="Services"
          title="Design, development and AI, under one roof"
          lede="I design and build websites, mobile apps, online stores, AI tools and the software businesses run on. You work with me from the first call to launch, with a dedicated designer on larger projects."
        >
          <nav aria-label="Services on this page" className="mt-10 flex flex-wrap gap-2">
            {SERVICES.map((s) => (
              <a
                key={s.id}
                href={`#${s.id}`}
                className="rounded-full border border-ink/15 px-4 py-2 text-[14px] text-ink/85 transition-colors duration-150 hover:border-accent hover:text-accent"
              >
                {s.title}
              </a>
            ))}
          </nav>
        </PageHead>
          <Scene name="layers" className="h-[340px] lg:absolute lg:right-0 lg:top-0 lg:-z-10 lg:h-[86%] lg:w-[43%]" />
        </div>

        <section aria-labelledby="services-title" className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-16">
          <h2 id="services-title" className="sr-only">
            What I offer
          </h2>
          <ol>
            {SERVICES.map((s, i) => (
              <Service key={s.id} s={s} i={i} />
            ))}
          </ol>
        </section>

        <VelocityRows rows={[["Websites", "Mobile apps", "AI agents"], ["Online stores", "3D", "Business software"]]} />

        <section aria-labelledby="how-title" className="border-t border-ink/10 py-24 sm:py-32">
          <div className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)]">
            <p className="label">How we work together</p>
            <h2 id="how-title" className={`mt-4 max-w-[20ch] ${H2}`}>
              Six steps from first call to launch
            </h2>
            <ol className="mt-14 grid gap-px overflow-hidden rounded-[16px] bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-3">
              {ENGAGEMENT.map(([t, d], i) => (
                <Reveal as="li" key={t} delay={0.05 * i} className="bg-bg p-7 sm:p-9">
                  <span className="font-display tracking-[-0.03em] text-[2.4rem] font-semibold leading-none text-accent">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  <h3 className="mt-5 text-[1.25rem] font-semibold tracking-[-0.02em]">{t}</h3>
                  <p className="mt-2 text-[15px] leading-relaxed text-muted">{d}</p>
                </Reveal>
              ))}
            </ol>
            <p className="mt-8 text-[15px] text-muted">
              See each step on real projects in the{" "}
              <a href="/process" className="text-accent underline decoration-accent/40 underline-offset-4 hover:decoration-accent">
                process
              </a>
              .
            </p>
          </div>
        </section>

        <section aria-labelledby="sfaq-title" className="border-t border-ink/10 py-24 sm:py-32">
          <div className="mx-auto grid w-full max-w-[1480px] gap-12 px-[clamp(16px,3vw,40px)] lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20">
            <div>
              <p className="label">Questions</p>
              <h2 id="sfaq-title" className={`mt-4 max-w-[14ch] ${H2}`}>
                Before we start
              </h2>
            </div>
            <div className="border-t border-ink/10">
              {SERVICES_FAQ.map((f, i) => (
                <Reveal key={f.q} delay={0.04 * i} className="border-b border-ink/10 py-7">
                  <h3 className="text-[1.2rem] font-semibold tracking-[-0.025em]">{f.q}</h3>
                  <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink/80">{f.a}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
