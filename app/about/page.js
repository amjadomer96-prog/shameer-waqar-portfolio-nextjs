import { FAQ } from "@/lib/profile";
import { ABOUT_DESCRIPTION, ABOUT_TITLE, ABOUT_URL, aboutJsonLd, social } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import Skills3D from "@/components/site/Skills3D";
import { Contact, Faq, Footer, Path } from "@/components/site/Sections";
import { AboutCapabilities, AboutHero, AboutStory } from "@/components/about/AboutParts";
import Field from "@/components/field/Field";

export const metadata = {
  title: ABOUT_TITLE,
  description: ABOUT_DESCRIPTION,
  alternates: { canonical: "/about" },
  ...social({ title: ABOUT_TITLE, description: ABOUT_DESCRIPTION, url: ABOUT_URL }),
};

// Who Shameer is: the sections that used to sit under the work on the home page.
export default function AboutPage() {
  return (
    <>
      <JsonLd data={aboutJsonLd(FAQ)} />
      {/* the particle field draws the skills globe and the faint waves behind sections */}
      <Field />
      <div className="relative z-10">
        <Chrome />
        <main id="main">
          <AboutHero />
          <AboutStory />
          <AboutCapabilities />
          <Skills3D />
          <Path />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </div>
      <CommandPalette />
    </>
  );
}
