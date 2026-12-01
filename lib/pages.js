import { SITE_URL } from "./site.js";

// The site's own pages besides the home page, case studies and /about.
// Titles get " | Shameer Waqar" from the layout's template.
export const PAGES = {
  work: {
    path: "/work",
    label: "Work",
    title: "All work: websites, apps, stores and 3D",
    description: "Every project in one place: client work, Legit Design Studio products, my own products and concepts, filterable by web, app, desktop, 3D and AI.",
  },
  services: {
    path: "/services",
    label: "Services",
    title: "Services: web, apps, AI and custom software",
    description: "Design, websites, mobile apps, AI automation, Shopify and custom stores, HRMS, POS and CRM systems, desktop apps and integrations, all in one place.",
  },
  lab: {
    path: "/lab",
    label: "Lab",
    title: "Lab: live 3D and motion experiments",
    description: "Live experiments built from the portfolio's own pieces: showcase presets, particle shapes, an image trail and a mosaic wipe.",
  },
  process: {
    path: "/process",
    label: "Process",
    title: "Process: from brief to live website",
    description: "How a project goes from a brief to a live site or app: brief, design, build, test, ship and hand over, with real examples from the work.",
  },
  archive: {
    path: "/archive",
    label: "Archive",
    title: "Archive: tools and smaller builds",
    description: "Smaller builds and tools beyond the case studies: the studio site, a live presence API, and the source of this portfolio itself.",
  },
  contact: {
    path: "/contact",
    label: "Contact",
    title: "Contact: hire a full stack developer",
    description: "Start a project with Shameer Waqar, a full stack developer in Karachi: email, phone, LinkedIn and GitHub. Available for new projects.",
  },
};

export const pageUrl = (key) => `${SITE_URL}${PAGES[key].path}`;
