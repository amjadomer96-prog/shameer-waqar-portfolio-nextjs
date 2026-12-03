import { ALSO_SHIPPED, VISIBLE_PROJECTS } from "@/lib/projects";
import { ABOUT, EDUCATION, FAQ, ROLES, SKILL_GROUPS } from "@/lib/profile";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, SITE_URL } from "@/lib/site";
import { HOME_DESCRIPTION, caseStudyUrl } from "@/lib/seo";
import { PAGES, pageUrl } from "@/lib/pages";

// A plain-text summary of the site for AI assistants (llmstxt.org), built from
// the same data as the pages. Generated once at build time.
export const dynamic = "force-static";

export function GET() {
  const lines = [
    "# Shameer Waqar",
    "",
    `> ${HOME_DESCRIPTION}`,
    "",
    ...ABOUT.paragraphs,
    "",
    "## Case studies",
    "",
    ...VISIBLE_PROJECTS.map((p) => `- [${p.name}](${caseStudyUrl(p.slug)}): ${p.headline}. ${p.summary}`),
    "",
    "## Pages",
    "",
    ...Object.keys(PAGES).map((k) => `- [${PAGES[k].label}](${pageUrl(k)}): ${PAGES[k].description}`),
    "",
    "## Also shipped",
    "",
    ...ALSO_SHIPPED.map((p) => `- [${p.name}](${p.href}): ${p.line}`),
    "- [Legit Design Studio](https://legitdesign.studio): the studio's website, rebuilt in Next.js",
    "",
    "## Studio",
    "",
    "With the product designer Ubaid Qureshi I run Ubaid & Shameer, a design and development studio: https://www.designdev.net (services: https://www.designdev.net/services).",
    "",
    "## Experience",
    "",
    ...ROLES.map((r) => `- ${r.title}, ${r.org} (${r.period})`),
    "",
    "## Education",
    "",
    ...EDUCATION.map((e) => `- ${e.title}, ${e.org} (${e.period})`),
    "",
    "## Skills",
    "",
    ...SKILL_GROUPS.map((g) => `- ${g.title}: ${g.skills.join(", ")}`),
    "",
    "## Questions",
    "",
    ...FAQ.flatMap((f) => [`### ${f.q}`, "", f.a, ""]),
    "## Contact",
    "",
    `- Email: ${EMAIL}`,
    `- Website: ${SITE_URL}`,
    `- GitHub: ${GITHUB_URL}`,
    `- LinkedIn: ${LINKEDIN_URL}`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}