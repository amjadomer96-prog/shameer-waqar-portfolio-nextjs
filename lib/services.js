// What I offer, in plain words. Each service lists what it covers and links
// to shipped work where there is some. Rendered on /services and sent to
// search engines as Service structured data.

export const SERVICES = [
  {
    id: "design",
    title: "UI/UX and product design",
    line: "Clear, good-looking screens planned around what your customers need to do, designed before a line of code is written.",
    covers: ["Website and app design", "Dashboards and admin panels", "Design systems and brand style", "Clickable prototypes"],
    proof: ["amariya", "lds-library", "hrms"],
  },
  {
    id: "web",
    title: "Websites and web apps",
    line: "Fast websites built to be found on Google, and web apps with logins, payments and admin panels, built in Next.js and React.",
    covers: ["Business and marketing websites", "Web apps and SaaS products", "Admin panels and dashboards", "Search-ready pages that load fast"],
    proof: ["w-authority-group", "krave", "crumble"],
  },
  {
    id: "mobile",
    title: "Mobile apps",
    line: "iPhone and Android apps from one codebase in React Native or Flutter, with sign-in, chat, notifications and subscriptions.",
    covers: ["iOS and Android apps", "Real-time data and in-app chat", "Push notifications and reminders", "In-app subscriptions and payments"],
    proof: ["ifund", "safalife"],
  },
  {
    id: "ai",
    title: "AI automation and AI agents",
    line: "AI that talks to your customers by voice or chat, books appointments and takes repetitive work off your team.",
    covers: ["AI voice receptionists", "AI chat assistants", "Teams of AI agents", "Workflow automation"],
    proof: ["amariya", "flonk-office"],
  },
  {
    id: "ecommerce",
    title: "E-commerce and Shopify",
    line: "Online stores that are easy to run: products, stock, orders and sales managed by your own team without touching code.",
    covers: ["Custom stores with their own admin", "Shopify stores and themes", "Payments, delivery and order alerts", "Product pages that sell on mobile"],
    proof: ["aa-communication", "elysium-scent"],
  },
  {
    id: "software",
    title: "Custom software and management systems",
    line: "Software shaped around how your business runs, so your team stops juggling spreadsheets.",
    covers: ["HRMS: attendance, leave and payroll", "POS and inventory systems", "CRM and sales pipelines", "ERP, booking and school, clinic or restaurant systems"],
    proof: ["hrms", "amariya"],
  },
  {
    id: "desktop",
    title: "Desktop apps",
    line: "Windows desktop apps built with Electron and React that sit alongside the rest of your tools.",
    covers: ["Windows desktop software", "Always-on-top and system tray tools", "Internal tools for your team", "Windows installers"],
    proof: ["island"],
  },
  {
    id: "integrations",
    title: "Integrations and APIs",
    line: "Your website, app and business tools talking to each other, with the back end and APIs to connect them.",
    covers: ["Payment gateways", "WhatsApp, email and SMS alerts", "CRM, POS and third-party APIs", "Back ends, databases and REST APIs"],
    proof: ["elysium-scent", "amariya", "safalife"],
  },
  {
    id: "3d",
    title: "3D websites and interactive experiences",
    line: "3D product scenes, walk-through stores and scroll-driven stories that make a brand stand out, with a lighter version for older phones.",
    covers: ["3D product showcases", "Walk-through virtual stores and offices", "Scroll-driven animation", "3D models made in Blender"],
    proof: ["elysium-3d-store", "boost-drink", "revocalize"],
  },
];

// How a project runs, start to finish.
export const ENGAGEMENT = [
  ["A short call", "You tell me what you need and why. I ask questions until the goal is clear."],
  ["A plan and a quote", "A written scope with what gets built, in what order, the timeline and the price."],
  ["Design", "Screens you can see and click through before development starts."],
  ["Build, with previews", "You get a working preview link early and see progress as it happens."],
  ["Launch", "Tested on real devices, then put live on your domain, app stores or servers."],
  ["Support", "Fixes, updates and new features after launch, and a hand-over so your team can run it."],
];

export const SERVICES_FAQ = [
  {
    q: "What services does Shameer Waqar offer?",
    a: "UI/UX design, websites and web apps, iPhone and Android apps, AI automation and AI agents, online stores including Shopify, custom software and management systems such as HRMS, POS, inventory and CRM, Windows desktop apps, integrations and APIs, and 3D websites. I cover the whole project, from design to launch and support, with the designer Ubaid Qureshi on larger projects.",
  },
  {
    q: "How much does a project cost?",
    a: "Every project is quoted after a short call, because the price depends on what gets built. The quote is written and fixed to an agreed scope, with the timeline next to it.",
  },
  {
    q: "Do you work with clients outside Pakistan?",
    a: "Yes. I work remotely from Karachi (UTC+5) with clients in Pakistan and abroad, including a phone and repair shop in London whose store and admin I built.",
  },
  {
    q: "Can you take over or improve an existing website or app?",
    a: "Yes. I can review what you have, fix what is broken, and either improve it or rebuild it where that costs less in the long run.",
  },
  {
    q: "Who handles larger projects?",
    a: "Larger projects run through Ubaid & Shameer (designdev.net), the design and development studio I run with the product designer Ubaid Qureshi, so you get a dedicated designer alongside me.",
  },
];
