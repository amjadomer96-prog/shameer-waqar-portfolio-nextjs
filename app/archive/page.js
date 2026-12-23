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

const MORE = [{ name: "Legit Design Studio", line: "The studio's website, rebuilt in Next.js.", href: "https://legitdesign.studio" }];

// Smaller builds and tools that are not full case studies.
export default function ArchivePage() {
  const items = [...ALSO_SHIPPED, ...MORE];
  return (
    <>
      <Chrome />
      <main id="main">
        <PageHead label="Archive" title="The archive" lede="Tools, experiments and smaller builds. Each one is live or open source; the case studies are under Work." />
        <ul className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-24">
          {items.map((s, i) => (
            <li key={s.name} className="border-t border-ink/10">
              <a
                href={s.href}
                target="_blank"
                rel="noopener noreferrer"
                className="group grid grid-cols-[3rem_minmax(0,1fr)] gap-4 py-8 sm:grid-cols-[4rem_minmax(0,0.5fr)_minmax(0,1fr)]"
              >
                <span className="font-mono text-[12px] text-muted">{String(i + 1).padStart(2, "0")}</span>
                <span style={{ fontSize: nameSize(s.name) }} className="font-display tracking-[-0.035em] font-semibold leading-none group-hover:text-accent">
                  {s.name}
                </span>
                <span className="col-start-2 max-w-[56ch] text-[15px] leading-relaxed text-muted sm:col-start-3">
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
