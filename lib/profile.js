export const ABOUT = {
  heading: "I take a product from the Figma file to the release build.",
  paragraphs: [
    "I'm Shameer Waqar, a full stack and mobile developer in Karachi, Pakistan. I write React and Next.js front ends, React Native and Flutter apps, and the Node.js, Express, MongoDB and Supabase back ends they run on. Most products need all of those at once, and I like owning the whole build.",
    "I joined Legit Design Studio as a developer intern in February 2026 and moved into a permanent full stack role in September 2026. Since then I've built the complete iFund mobile app, built SafaLife on my own as a Flutter app with a Node.js API, designed and built LDS Library in Astro, and developed the front end of Amariya.",
    "I also build real-time 3D for the web with Three.js and custom GLSL shaders, including the particle systems on Amariya and on this site. Alongside work I'm in the final year of a BS in Computer Science at UIT University, and I hold a Diploma in Artificial Intelligence from NED Academy, a nine-month program I completed in May 2024.",
    "I care most about the parts people notice without thinking about them: a screen that opens fast and a flow that makes sense the first time.",
  ],
  facts: [
    { value: "2", label: "mobile apps built end to end" },
    { value: "50", label: "screens in the iFund app" },
    { value: "225+", label: "resources in LDS Library" },
    { value: "9 mo", label: "AI diploma, NED Academy" },
  ],
};

export const CAPABILITIES = [
  {
    title: "Full-stack web",
    line: "React and Next.js front ends on Node.js and Express APIs, with MongoDB or Supabase behind them. Authentication, REST APIs, serverless functions and scheduled jobs.",
  },
  {
    title: "Mobile apps",
    line: "React Native and Flutter apps taken from Figma to release builds: navigation, auth, real-time data, chat, push notifications, biometrics and in-app subscriptions.",
  },
  {
    title: "3D and motion",
    line: "Three.js, React Three Fiber and custom GLSL shaders for particle systems and scroll-driven scenes, with Motion and Lenis for interface animation.",
  },
  {
    title: "AI and data",
    line: "Python, machine learning, deep learning and data visualization from a nine-month diploma, plus voice-agent integration with ElevenLabs.",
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
    period: "Sep 2026 to now",
    lines: [
      "Built the complete iFund mobile app in React Native and Expo: about 50 screens covering borrower and lender flows, real-time leads, chat, subscriptions and biometric security, on a Supabase backend.",
      "Develop full-stack features across studio products with React, Next.js, Node.js, Express and MongoDB.",
      "Designed and built LDS Library in Astro, including command-palette search and an automated weekly newsletter on serverless functions.",
      "Build 3D and motion for the web with Three.js, WebGL shaders and React Three Fiber, including the particle systems on Amariya and on this site.",
    ],
  },
  {
    title: "Developer Intern",
    org: "Legit Design Studio",
    period: "Feb 2026 to Sep 2026",
    lines: [
      "Built SafaLife end to end: the Flutter app and its Node.js, Express and MongoDB API, with points, progress tracking and scheduled reminder jobs.",
      "Started the iFund mobile app from the Figma designs and carried it through to completion after joining full-time.",
      "Worked from design files to production builds, with reusable components and front-end to back-end integration.",
    ],
  },
];

export const EDUCATION = [
  { title: "BS Computer Science", org: "UIT University", period: "2023 - 2027" },
  {
    title: "Diploma in Artificial Intelligence",
    org: "NED Academy, nine months, completed",
    period: "Aug 2023 - May 2024",
  },
  { title: "Intermediate, A-1", org: "Bahria College Karsaz", period: "2021 - 2023" },
  { title: "Matriculation, A-1", org: "Cadet College Karachi", period: "2020 - 2021" },
];

// Shown on the home page and sent as FAQPage structured data.
export const FAQ = [
  {
    q: "Who is Shameer Waqar?",
    a: "I'm a full stack and mobile developer in Karachi, Pakistan. I joined Legit Design Studio as a developer intern in February 2026 and became a permanent Full Stack Developer there in September 2026. I built the complete iFund mobile app and SafaLife, designed and built LDS Library, and developed the front end of Amariya. With the product designer Ubaid Qureshi I also run Ubaid & Shameer (designdev.net), a design and development studio: he designs, I build.",
  },
  {
    q: "Which technologies do you work with?",
    a: "On the web I use React, Next.js, TypeScript, Astro and Tailwind CSS. For mobile I build with React Native and Expo, and with Flutter and Dart. Behind them I write Node.js and Express APIs on MongoDB, or use Supabase for auth, data, storage and realtime. For 3D I use Three.js, React Three Fiber and GLSL shaders.",
  },
  {
    q: "Can you build a complete mobile app from Figma designs?",
    a: "Yes. I took iFund from its Figma designs to a finished React Native and Expo app: about 50 screens across seven navigators, with Google and Apple sign-in, Face ID, a real-time leads pipeline, in-app chat, push notifications and subscription billing, all on Supabase.",
  },
  {
    q: "Do you build the back end as well?",
    a: "Yes. For SafaLife I wrote the Node.js, Express and MongoDB API myself: 11 route modules behind JWT authentication, scheduled jobs for the nightly streak rollover and reminders, and prayer times and scoring calculated on the server. On iFund the back end is Supabase, which handles auth, the database, file storage and realtime updates.",
  },
  {
    q: "Can you build an online store with its own admin panel?",
    a: "Yes. A&A Communication, a phone and repair shop in Hackney, London, has a store on Next.js and Payload CMS where staff add products, manage stock and run repairs from an admin with no code. The Elysium Scent shop has its own admin on Supabase: the owner changes perfumes, prices and sales, presses Publish, and orders arrive on WhatsApp.",
  },
  {
    q: "Do you build 3D websites?",
    a: "Yes. I build real-time 3D with Three.js and React Three Fiber: the Elysium 3D store is a perfume house you walk into and pick testers up in, Boost Drink has one real-time can that travels down the page, Revocalize has a voice ribbon that moves with sound, and W Authority Group has a live globe. I model in Blender when there is no 3D file, and every 3D page has a still fallback for phones that cannot run it.",
  },
  {
    q: "Are you available for freelance projects?",
    a: "Yes. I take on freelance web and mobile projects: MERN builds, React Native and Flutter apps, Next.js sites and early AI product work such as voice agents. I'm in Karachi on Pakistan time (UTC+5) and comfortable working remotely. Email me at shameerwaqarr@gmail.com with what you're building and when you need it.",
  },
];
