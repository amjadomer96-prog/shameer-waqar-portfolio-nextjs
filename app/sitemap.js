import { PROJECTS } from "@/lib/projects";
import { SITE_URL } from "@/lib/site";
import { ABOUT_URL, caseStudyUrl } from "@/lib/seo";
import { PAGES, pageUrl } from "@/lib/pages";

// The home page, the about page and one page per case study. lastModified is the build date.
export default function sitemap() {
  const lastModified = new Date();
  return [
    { url: SITE_URL, lastModified, changeFrequency: "monthly", priority: 1 },
    { url: ABOUT_URL, lastModified, changeFrequency: "monthly", priority: 0.7 },
    ...Object.keys(PAGES).map((k) => ({ url: pageUrl(k), lastModified, changeFrequency: "monthly", priority: 0.7 })),
    ...PROJECTS.map((p) => ({
      url: caseStudyUrl(p.slug),
      lastModified,
      changeFrequency: "yearly",
      priority: 0.8,
    })),
  ];
}
