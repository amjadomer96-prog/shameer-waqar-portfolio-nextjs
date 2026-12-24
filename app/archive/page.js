import { ALSO_SHIPPED } from "@/lib/projects";
import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import { Footer } from "@/components/site/Sections";

const page = PAGES.archive;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("archive") }),
};

// Long words need room: size each name by its longest word so it fits its column
const nameSize = (n) => {
  const longest = Math.max(...n.split(/\s+/).map((w) => w.length));
  return `clamp(1.1rem, ${Math.min(2.6, 22 / longest).toFixed(2)}vw, 2.2rem)`;
};


// Smaller builds and tools that are not full case studies.
export default function ArchivePage() {
  return (
    <>
      <Chrome />
      <main id="main">
        <PageHead title="The archive" lede="Tools, experiments and smaller builds. Each one is live or open source; the case studies are under Work." />
        <ul className="mx-auto w-full max-w-wrap px-[var(--gx)] pb-24">
          {ALSO_SHIPPED.map((s) => (
            <li key={s.name} className="border-t border-ink/10">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid gap-3 py-8 sm:grid-cols-[minmax(0,0.6fr)_minmax(0,1fr)] sm:gap-8"
              >
                <span style={{ fontSize: nameSize(s.name) }} className="font-display tracking-[-0.03em] font-semibold leading-none group-hover:text-accent">
                  {s.name}
                </span>
                <span className="max-w-[56ch] text-[16px] leading-relaxed text-muted">
                  {s.line}
                  <span className="sr-only"> (opens in a new tab)</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
