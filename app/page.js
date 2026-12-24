import { VISIBLE_PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";
import { HOME_DESCRIPTION, HOME_TITLE, homeJsonLd, social } from "@/lib/seo";
import JsonLd from "@/components/seo/JsonLd";
import Chrome from "@/components/site/Chrome";
import ProjectRail from "@/components/site/ProjectRail";
import CommandPalette from "@/components/site/PaletteLoader";
import WorkIndex from "@/components/site/WorkIndex";
import Skills from "@/components/site/Skills";
import { Contact, Footer } from "@/components/site/Sections";
import { Segments } from "@/components/corridor/HomeSections";
import Intro from "@/components/corridor/Intro";
import { Finish, World } from "@/components/corridor/Acts";
import Corridor from "@/components/corridor/Corridor";
import { EARLY_VIEW_SCRIPT } from "@/lib/corridor/view";

export const metadata = {
  // llms.txt is the same site as plain text, for AI assistants
  alternates: { canonical: "/", types: { "text/plain": "/llms.txt" } },
  ...social({ title: HOME_TITLE, description: HOME_DESCRIPTION, url: SITE_URL }),
};

// The corridor. The markup is the whole page on its own; the 3D canvas, when it
// runs, sits behind these sections and follows the scroll through them.
export default function Home() {
  return (
    <>
      <JsonLd data={homeJsonLd()} />
      <Corridor />
      <div className="relative z-10">
        <Chrome />
        <ProjectRail />
        {/* the pre-paint script below may change data-view before React loads */}
        <main id="main" data-corridor="" data-view="tunnel" suppressHydrationWarning>
          <script dangerouslySetInnerHTML={{ __html: EARLY_VIEW_SCRIPT + 'document.querySelector("main").dataset.js="1"' }} />
          <Intro count={VISIBLE_PROJECTS.length} />
          <Segments />
          <Finish />
          <World />
          <section id="index" aria-labelledby="index-title" className="relative bg-bg pb-24 pt-28 sm:pt-36">
            <div className="wrap">
              <h2
                id="index-title"
                className="font-display tracking-[-0.03em] text-[clamp(2rem,5vw,4.2rem)] font-semibold leading-[1.02]"
              >
                All {VISIBLE_PROJECTS.length} projects
              </h2>
              <WorkIndex />
            </div>
          </section>
          <div className="bg-bg">
            <Skills />
            <Contact />
          </div>
        </main>
        <div className="bg-bg">
          <Footer />
        </div>
      </div>
      <CommandPalette />
    </>
  );
}