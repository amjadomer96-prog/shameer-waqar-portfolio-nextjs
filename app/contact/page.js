import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/CommandPalette";
import PageHead from "@/components/site/PageHead";
import { Contact, Footer } from "@/components/site/Sections";

const page = PAGES.contact;

export const metadata = {
  title: page.title,
  description: page.description,
  alternates: { canonical: page.path },
  ...social({ title: page.title, description: page.description, url: pageUrl("contact") }),
};

export default function ContactPage() {
  return (
    <>
      <Chrome />
      <main id="main">
        <PageHead
          label="Contact"
          title="Let's build it"
          lede="Freelance web and mobile builds, stores with their own admin, 3D sites and AI products. I'm in Karachi on Pakistan time (UTC+5) and work remotely."
        />
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
