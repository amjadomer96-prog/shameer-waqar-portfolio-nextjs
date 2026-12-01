import { FAQ } from "@/lib/profile";
import { ABOUT_DESCRIPTION, ABOUT_TITLE, ABOUT_URL, aboutJsonLd, social } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/CommandPalette";
import Skills3D from "@/components/site/Skills3D";
import { About, Contact, Faq, Footer, Path } from "@/components/site/Sections";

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
        <main id="main" className="pt-16">
          <h1 className="sr-only">About Shameer Waqar</h1>
          <About />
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
