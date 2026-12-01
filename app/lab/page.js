import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import { fieldProps } from "@/lib/field";
import Field from "@/components/field/Field";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/CommandPalette";
import PageHead from "@/components/site/PageHead";
import { Footer } from "@/components/site/Sections";
import { ImageTrail, MosaicWipe, PresetPlayground } from "@/components/lab/Experiments";

const page = PAGES.lab;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("lab") }),
};

const SHAPES = [
  ["cookie", "#a58ad8", "A cookie", "KRAVE's shape: a domed disc with a lumpy rim and chunks on top, 18,000 points."],
  ["arch", "#a48a62", "An arch of stones", "Stonebridge's crest: thirteen stones with gaps between them, over a deck."],
  ["bottle", "#e3a425", "A perfume bottle", "Elysium: a faceted body, a neck and a cap, sampled on the surface only."],
  ["room", "#e2337e", "A room", "The Flonk office from its corner: floor, two walls and a desk."],
  ["pill", "#5a86ff", "A notch", "Island's Dynamic Island: a capsule with album art and sound bars."],
];

// Panchang is wide: size a heading by its longest word so it fits its column
const headSize = (t) => {
  const longest = Math.max(...t.split(/\s+/).map((w) => w.length));
  return `clamp(1.2rem, ${Math.min(2.6, 20 / longest).toFixed(2)}vw, 2.3rem)`;
};

function Experiment({ n, title, how, children }) {
  return (
    <section aria-labelledby={`lab-${n}`} className="relative mx-auto w-full max-w-[1480px] border-t border-ink/10 px-[clamp(16px,3vw,40px)] py-20">
      <div className="grid gap-10 lg:grid-cols-[minmax(0,0.42fr)_minmax(0,1fr)]">
        <div>
          <p className="label">Experiment {String(n).padStart(2, "0")}</p>
          <h2 id={`lab-${n}`} style={{ fontSize: headSize(title) }} className="mt-4 font-display font-extrabold uppercase leading-[0.95]">
            {title}
          </h2>
          <p className="mt-4 max-w-[44ch] text-[15px] leading-relaxed text-muted">{how}</p>
        </div>
        <div>{children}</div>
      </div>
    </section>
  );
}

// Live experiments made from the portfolio's own parts.
export default function LabPage() {
  return (
    <>
      <Field />
      <div className="relative z-10">
        <Chrome />
        <main id="main">
          <PageHead
            label="Lab"
            title="The lab"
            lede="Experiments built from the same pieces as the rest of the site: the frames of the work, the showcase presets and the particle shapes. Play with them."
          />
          <Experiment
            n={1}
            title="Preset playground"
            how="Every case study opens with one of nine presets. Here any project goes into any of them: instanced tiles from a texture atlas, posed by a pure function of time, drawn in one call per atlas."
          >
            <PresetPlayground />
          </Experiment>
          <Experiment
            n={2}
            title="Particle shapes"
            how="The cloud behind this page is up to 18,000 points morphing between shapes as you scroll. Each shape is generated in code, and only built the first time it is needed."
          >
            <ol className="space-y-[30svh] pb-[10svh]">
              {SHAPES.map(([shape, accent, name, line]) => (
                <li key={shape} {...fieldProps({ shape, accent, anchor: "right", alpha: 0.9 })} className="min-h-[50svh] max-w-[30ch]">
                  <p className="font-display text-[clamp(1.2rem,2vw,1.8rem)] font-extrabold uppercase">{name}</p>
                  <p className="mt-3 text-[15px] leading-relaxed text-muted">{line}</p>
                </li>
              ))}
            </ol>
          </Experiment>
          <Experiment n={3} title="Image trail" how="Posters of the work dropped along the pointer's path, each fading after a second. On a touch screen, a tap scatters a handful.">
            <ImageTrail />
          </Experiment>
          <Experiment n={4} title="Mosaic wipe" how="Sixty cells, each holding its slice of two frames on its two faces, turning one after another along the diagonal. Hover or tap to flip.">
            <MosaicWipe />
          </Experiment>
        </main>
        <Footer />
      </div>
      <CommandPalette />
    </>
  );
}
