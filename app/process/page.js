import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import PageHead from "@/components/site/PageHead";
import { Contact, Footer } from "@/components/site/Sections";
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
        <PageHead label="Process" title="From brief to live" lede="Six steps from brief to live, with what each looked like on real projects." />
        <ProcessSteps />
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
