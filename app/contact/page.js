import { PAGES, pageUrl } from "@/lib/pages";
import { social } from "@/lib/seo";
import Chrome from "@/components/site/Chrome";
import CommandPalette from "@/components/site/PaletteLoader";
import Terminal from "@/components/contact/Terminal";
import { PROJECTS } from "@/lib/projects";
import { SERVICES } from "@/lib/services";
import { SKILL_GROUPS } from "@/lib/profile";
import { EMAIL } from "@/lib/site";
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
          lede="Websites, mobile apps, online stores, AI automation and custom software. I work remotely from Karachi on Pakistan time (UTC+5), with clients in the USA, UK, Europe, Canada and Australia."
        />
        <div className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-20">
          <Terminal
            data={{
              projects: PROJECTS.map(({ slug, name }) => ({ slug, name })),
              services: SERVICES.map((s) => s.title),
              skills: SKILL_GROUPS.map((g) => `${g.title}: ${g.skills.join(", ")}`),
              email: EMAIL,
            }}
          />
        </div>
        <Contact />
      </main>
      <Footer />
      <CommandPalette />
    </>
  );
}
