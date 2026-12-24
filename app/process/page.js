import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import { Contact, Footer } from "@/components/site/Sections";
import { Scene } from "@/components/gl/GL";
import ProcessSteps from "@/components/process/ProcessSteps";

const page = PAGES.process;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("process") }),
};

export default function ProcessPage() {
  return (
    <>
      <Chrome />
      <main id="main">
        <div className="relative isolate lg:flex lg:min-h-[92svh] lg:items-center">
          <PageHead title="From brief to live" lede="Six steps, and what each one looked like on real projects." />
          <Scene name="keyboard" className="h-[78vw] max-h-[460px] lg:absolute lg:inset-y-0 lg:right-0 lg:-z-10 lg:h-full lg:max-h-none lg:w-[52%]" />
        </div>
        <ProcessSteps />
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
