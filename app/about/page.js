import { FAQ } from "@/lib/profile";
import { ABOUT_DESCRIPTION, ABOUT_TITLE, ABOUT_URL, aboutJsonLd, social } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import ZoomVideo from "@/components/motion/ZoomVideo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import Skills3D from "@/components/site/Skills3D";
import { Contact, Faq, Footer } from "@/components/site/Sections";
import { AboutChapters, AboutHero } from "@/components/about/AboutParts";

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
      <div className="relative z-10">
        <Chrome />
        <main id="main">
          <AboutHero />
          <ZoomVideo src="/reel.mp4" poster="/reel.webp" title="Showreel" line="A showreel of the projects in this portfolio, without sound." />
          <AboutChapters />
          <Skills3D />
          <Faq />
          <Contact />
        </main>
        <Footer />
      </div>
      <CommandPalette />
    </>
  );
}
