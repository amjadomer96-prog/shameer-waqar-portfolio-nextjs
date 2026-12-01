import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import { Contact, Footer } from "@/components/site/Sections";

const page = PAGES.process;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("process") }),
};

// How the work gets made, each step with examples from the case studies.
const STEPS = [
  {
    title: "Brief",
    line: "Start from what the business needs to happen, and what must not break.",
    examples: [
      ["A&A Communication", "aa-communication", "the old site served an empty shell with no products, so the brief became a real store with an admin."],
      ["W Authority Group", "w-authority-group", "every approved word had to stay exactly as written, so the build fails if one changes."],
    ],
  },
  {
    title: "Design",
    line: "Figma first. Some projects I design with the product designer Ubaid Qureshi; others I design myself.",
    examples: [
      ["Boost Drink", "boost-drink", "built from a Figma design Ubaid and I made, then turned into one moving 3D can."],
      ["iFund", "ifund", "Ubaid's design for about fifty screens, which I built in React Native."],
    ],
  },
  {
    title: "Build",
    line: "The stack follows the job: Next.js and React for sites, React Native or Flutter for apps, Payload or Supabase when someone needs an admin, three.js when 3D earns its place.",
    examples: [
      ["Elysium 3D Store", "elysium-3d-store", "a store modelled and lit in Blender, baked, and walked in React Three Fiber."],
      ["LDS HRMS", "hrms", "attendance, leave, payroll and accounts on Supabase, installable on staff phones."],
    ],
  },
  {
    title: "Test",
    line: "Tests for the parts that must never be wrong, and browser checks for the parts people see.",
    examples: [
      ["Amariya", "amariya", "47 tests run the real booking SQL on an in-memory Postgres, where a room night is claimed in a single update so it is never sold twice."],
      ["This portfolio", null, "unit tests for the corridor's maths and checks on every page's search data."],
    ],
  },
  {
    title: "Ship",
    line: "Work goes to a preview link first, and to production once it has been checked and approved.",
    examples: [
      ["KRAVE", "krave", "live on Vercel, with order buttons that open a message to the brand."],
      ["W Authority Group", "w-authority-group", "exported to plain HTML for the client's own cPanel host, at the same addresses."],
    ],
  },
  {
    title: "Hand over",
    line: "The people who run it can change it without me: through an admin, or one content file.",
    examples: [
      ["Elysium Scent", "elysium-scent", "the owner edits perfumes, prices and sales in an admin and presses Publish."],
      ["KRAVE", "krave", "brand facts, menu, story and reviews each live in one content file."],
    ],
  },
];

export default function ProcessPage() {
  return (
    <>
      <Chrome />
      <main id="main">
        <PageHead label="Process" title="From brief to live" lede="Six steps from brief to live, with what each looked like on real projects." />
        <ol className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-10">
          {STEPS.map((s, i) => (
            <li key={s.title} className="grid gap-8 border-t border-ink/10 py-14 lg:grid-cols-[minmax(0,0.15fr)_minmax(0,0.45fr)_minmax(0,0.6fr)]">
              <span className="font-display text-[clamp(2rem,4vw,3.4rem)] font-extrabold text-accent">{String(i + 1).padStart(2, "0")}</span>
              <div>
                <h2 className="font-display text-[clamp(1.5rem,2.8vw,2.4rem)] font-extrabold uppercase leading-[0.95]">{s.title}</h2>
                <p className="mt-4 max-w-[44ch] text-[16px] leading-relaxed text-ink/80">{s.line}</p>
              </div>
              <ul className="space-y-5">
                {s.examples.map(([name, slug, what]) => (
                  <li key={name} className="text-[15px] leading-relaxed text-muted">
                    {slug ? (
                      <a href={`/work/${slug}`} className="font-medium text-ink hover:text-accent">
                        {name}
                      </a>
                    ) : (
                      <span className="font-medium text-ink">{name}</span>
                    )}
                    : {what}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ol>
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
