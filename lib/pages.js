import { SITE_URL } from "./site.js";

// The site's own pages besides the home page, case studies and /about.
// Titles get " | Shameer Waqar" from the layout's template.
export const PAGES = {
  work: {
    path: "/work",
    label: "Work",
    title: "All work: websites, apps, stores and 3D",
    description: "Every project in one place: client sites, Legit Design Studio products and concepts, filterable by web, app, 3D, store and AI work.",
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
    description: "Smaller builds and tools beyond the case studies: a Dynamic Island for Windows, the studio site, a presence API and this portfolio.",
  },
  contact: {
    path: "/contact",
    label: "Contact",
    title: "Contact: hire a full stack developer",
    description: "Email, LinkedIn and GitHub for Shameer Waqar, a full stack and mobile developer in Karachi, available for freelance work.",
  },
};

export const pageUrl = (key) => `${SITE_URL}${PAGES[key].path}`;
