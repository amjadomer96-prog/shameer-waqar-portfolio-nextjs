export const ABOUT = {
  heading: "I design and build websites, apps and software for businesses.",
  intro:
    "I'm Shameer Waqar, a full stack developer in Karachi. I plan, design and build websites, mobile apps, online stores, AI tools and custom business software, and I stay with each project after launch.",
  paragraphs: [
    "Most projects need several things built at once: a website, an app, an admin panel, a payment or WhatsApp integration, sometimes an AI assistant. I handle all of them, so you deal with one person who knows how every part fits together, from the first plan to launch and after. I work with clients in Pakistan and abroad.",
    "I'm a Full Stack Developer at Legit Design Studio. There I built the iFund mobile app for a client, built SafaLife from the app to its server, designed and built LDS Library, and designed, built and shipped Amariya, an AI voice receptionist for hotels and clinics. I'm now designing and developing Flonk, a team of AI agents.",
    "For larger projects I work with the product designer Ubaid Qureshi through our studio, Ubaid & Shameer (designdev.net), so a client gets a dedicated designer and developer on one team.",
    "What I care about most is what your customers feel without noticing: pages that open fast, apps that make sense the first time, and software your team can run without calling me.",
  ],
  facts: [
    { value: "16", label: "projects in this portfolio" },
    { value: "~50", label: "screens in the iFund mobile app" },
    { value: "47", label: "automated tests in Amariya" },
    { value: "225+", label: "resources in LDS Library" },
  ],
};

export const CAPABILITIES = [
  {
    title: "Websites and web apps",
    line: "Fast websites built to be found on Google, and web apps with logins, payments and admin panels, built in Next.js and React on Node.js or Supabase back ends.",
  },
  {
    title: "Mobile apps",
    line: "iPhone and Android apps in React Native or Flutter, with sign-in, real-time data, chat, push notifications and subscriptions.",
  },
  {
    title: "3D and interactive",
    line: "3D product scenes, walk-through stores and scroll-driven stories in Three.js, with a lighter version for phones that can't run 3D.",
  },
  {
    title: "AI and automation",
    line: "AI voice receptionists, AI agent teams and automations that answer customers, take bookings and take repetitive work off your staff.",
  },
];

// Shown as a list and on the 3D skill sphere.
export const SKILL_GROUPS = [
  { title: "Frontend", skills: ["React", "Next.js", "TypeScript", "JavaScript", "Astro", "Tailwind CSS", "HTML", "CSS"] },
  { title: "Mobile", skills: ["React Native", "Expo", "Flutter", "Dart"] },
  { title: "Backend", skills: ["Node.js", "Express", "MongoDB", "Supabase", "REST APIs", "JWT auth", "Serverless"] },
  { title: "3D and motion", skills: ["Three.js", "React Three Fiber", "WebGL", "GLSL shaders", "Motion", "Lenis"] },
  { title: "AI and data", skills: ["Python", "Machine learning", "Deep learning", "Data visualization"] },
  { title: "Tools", skills: ["Git", "GitHub", "Figma", "Vercel", "TanStack Query", "Sentry"] },
];

export const ROLES = [
  {
    title: "Full Stack Developer",
    org: "Legit Design Studio",
    period: "2026 to present",
    lines: [
      "Built the complete iFund mobile app in React Native and Expo for a client: about 50 screens for borrowers and lenders, with real-time leads, chat, subscriptions and biometric sign-in on Supabase.",
      "Designed, built and shipped Amariya, an AI voice receptionist that talks to customers on a business's website and books rooms and appointments, with its staff dashboard.",
      "Built SafaLife end to end: the Flutter app and its Node.js, Express and MongoDB API, with points, progress tracking and scheduled reminders.",
      "Designed and built LDS Library in Astro, with command-palette search and an automated weekly newsletter.",
      "Designing and developing Flonk, a team of AI agents, and its walkable 3D office.",
    ],
  },
];

export const EDUCATION = [
  { title: "BS Computer Science", org: "UIT University", period: "2023 - 2027" },
  { title: "Diploma in Artificial Intelligence", org: "NED Academy", period: "2023 - 2024" },
];

// Shown on the about page and sent as FAQPage structured data. Answers lead
// with the answer, so search engines and AI assistants can quote them whole.
export const FAQ = [
  {
    q: "Who is Shameer Waqar?",
    a: "Shameer Waqar is a full stack developer in Karachi, Pakistan, who designs and builds websites, mobile apps, online stores, AI automation and custom business software. He is a Full Stack Developer at Legit Design Studio and runs the design and development studio Ubaid & Shameer (designdev.net) with the product designer Ubaid Qureshi.",
  },
  {
    q: "What services do you offer?",
    a: "UI/UX design, websites and web apps, iPhone and Android apps, AI automation and AI agents, online stores including Shopify, custom software such as HRMS, POS, inventory and CRM systems, Windows desktop apps, integrations and APIs, and 3D websites. The services page has each one with the work behind it.",
  },
  {
    q: "Which technologies do you work with?",
    a: "On the web I use React, Next.js, TypeScript, Astro and Tailwind CSS. For mobile I build with React Native and Expo, and with Flutter and Dart. Behind them I write Node.js and Express APIs on MongoDB, or use Supabase for sign-in, data, storage and real-time updates. For 3D I use Three.js, React Three Fiber and GLSL shaders, and for desktop apps Electron.",
  },
  {
    q: "Can you design and build a complete mobile app?",
    a: "Yes. iFund is a finished React Native and Expo app of about 50 screens, with Google and Apple sign-in, Face ID, a real-time leads pipeline, in-app chat, push notifications and subscription billing on Supabase. SafaLife is a Flutter app I built together with its Node.js server.",
  },
  {
    q: "Do you build the back end as well?",
    a: "Yes. For SafaLife I wrote the Node.js, Express and MongoDB API: 11 route modules behind JWT authentication, scheduled jobs for nightly streaks and reminders, and prayer times and scoring calculated on the server. On iFund and the LDS HRMS the back end is Supabase, which handles sign-in, the database, file storage and real-time updates.",
  },
  {
    q: "Can you build an online store with its own admin panel?",
    a: "Yes. A&A Communication, a phone and repair shop in Hackney, London, has a store on Next.js and Payload CMS where staff add products, manage stock and run repairs from an admin with no code. The Elysium Scent shop has its own admin on Supabase: the owner changes perfumes, prices and sales, presses Publish, and orders arrive on WhatsApp. I also build stores on Shopify when that suits the business better.",
  },
  {
    q: "Do you build AI automation and AI agents?",
    a: "Yes. Amariya is an AI voice receptionist I designed, built and shipped: it talks to a business's customers by voice or text on its website, in their language, and books rooms or appointments straight into a staff dashboard, with 47 automated tests. I'm also designing and developing Flonk, a team of AI agents.",
  },
  {
    q: "Can you build custom business software like an HRMS, POS or CRM?",
    a: "Yes. The LDS HRMS handles attendance, leave, payroll and accounts on Supabase and installs on staff phones. I build management systems around how a business already works, including POS, inventory, CRM, booking and school, clinic or restaurant systems.",
  },
  {
    q: "Do you build 3D websites?",
    a: "Yes. The Elysium 3D store is a perfume house you walk into and pick testers up in, Boost Drink has one real-time can that travels down the page, Revocalize has a voice ribbon that moves with sound, and W Authority Group has a live globe. I model in Blender when there is no 3D file, and every 3D page has a still version for phones that cannot run it.",
  },
  {
    q: "Are you available for new projects?",
    a: "Yes. I take on projects from clients in Pakistan and abroad and work remotely on Pakistan time (UTC+5). Email shameerwaqarr@gmail.com with what you need and when, and I'll reply with questions, a plan and a quote.",
  },
];
