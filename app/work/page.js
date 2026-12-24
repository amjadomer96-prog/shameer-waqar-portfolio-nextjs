import { ALSO_SHIPPED, PROJECTS } from "@/lib/projects";
import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import ZoomVideo from "@/components/motion/ZoomVideo";
import WorkGrid from "@/components/work/WorkGrid";
import { Footer } from "@/components/site/Sections";

const page = PAGES.work;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("work") }),
};

export default function WorkPage() {
  return (
    <>
      <Chrome />
      <main id="main">
        <PageHead
          title="All the work"
          lede={`${PROJECTS.length} projects: sites and stores for clients, products for Legit Design Studio, my own products, and concepts. Filter by who it was for or what kind of work it is.`}
        />
        <div className="pb-14 md:pb-20">
          <ZoomVideo flat src="/reel.mp4" poster="/reel.webp" title="Showreel" line="A showreel of every project on this page, without sound." />
        </div>
        <WorkGrid projects={PROJECTS} />
        <section aria-labelledby="shipped-title" className="mx-auto w-full max-w-wrap border-t border-ink/10 px-[var(--gx)] py-20">
          <h2 id="shipped-title" className="font-display tracking-[-0.03em] text-[clamp(1.6rem,3vw,2.6rem)] font-semibold leading-[1.05]">
            Also shipped
          </h2>
          <ul className="mt-8 grid gap-8 sm:grid-cols-2">
            {ALSO_SHIPPED.map((s) => (
              <li key={s.name}>
                <a href={s.href} target="_blank" rel="noopener noreferrer" className="group block">
                  <span className="font-display tracking-[-0.03em] text-[1.25rem] font-semibold group-hover:text-accent">{s.name}</span>
                  <span className="mt-1 block max-w-[52ch] text-[15px] text-muted">{s.line}</span>
                </a>
              </li>
            ))}
          </ul>
          <p className="mt-10">
            <a href="/archive" className="text-accent hover:underline">
              More in the archive
            </a>
          </p>
        </section>
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
