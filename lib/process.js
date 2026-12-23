// How the work gets made: six steps, each with examples from the case studies
// and a motion graphic built from that project's real media.

export const GRAPHICS = ["brief", "design", "build", "test", "ship", "handover"];

export const STEPS = [
  {
    title: "Brief",
    graphic: "brief",
    line: "Start from what the business needs to happen, and what must not break.",
    media: ["/work/aa-communication/poster.webp"],
    examples: [
      ["A&A Communication", "aa-communication", "the old site served an empty shell with no products, so the brief became a real store with an admin."],
      ["W Authority Group", "w-authority-group", "every approved word had to stay exactly as written, so the build fails if one changes."],
    ],
  },
  {
    title: "Design",
    graphic: "design",
    line: "Every project is designed before it is built, so you see and click through the screens first. I design projects myself or together with a product designer.",
    media: ["/images/shot-quran.jpg", "/images/shot-salah.jpg", "/images/shot-dhikr.jpg"],
    examples: [
      ["Boost Drink", "boost-drink", "designed with a product designer, then built around one moving 3D can."],
      ["Amariya", "amariya", "I designed every page myself: the sales site, the 3D demos, the widget and the staff dashboard."],
    ],
  },
  {
    title: "Build",
    graphic: "build",
    line: "The stack follows the job: Next.js and React for sites, React Native or Flutter for apps, Payload or Supabase when someone needs an admin, three.js when 3D earns its place.",
    media: ["/work/elysium-3d-store/walkthrough.webm", "/work/elysium-3d-store/walkthrough.mp4", "/work/elysium-3d-store/poster.webp"],
    stack: ["Next.js", "React", "React Native", "Flutter", "Payload", "Supabase", "three.js"],
    examples: [
      ["Elysium 3D Store", "elysium-3d-store", "a store modelled and lit in Blender, baked, and walked in React Three Fiber."],
      ["LDS HRMS", "hrms", "attendance, leave, payroll and accounts on Supabase, installable on staff phones."],
    ],
  },
  {
    title: "Test",
    graphic: "test",
    line: "Tests for the parts that must never be wrong, and browser checks for the parts people see.",
    media: ["/work/amariya/poster.webp"],
    // real tests from this portfolio's own suite (tests/corridor.test.mjs)
    tests: [
      "every frame of every project appears in the corridor",
      "chooseView picks the safe view first, then the visitor's choice",
      "every preset gives finite poses and a camera, at any time",
      "every project has a small trail thumbnail",
      "pre-paint script applies the remembered view before the page shows",
    ],
    examples: [
      ["Amariya", "amariya", "47 tests run the real booking SQL on an in-memory Postgres, where a room night is claimed in a single update so it is never sold twice."],
      ["This portfolio", null, "unit tests for the corridor's maths and checks on every page's search data."],
    ],
  },
  {
    title: "Ship",
    graphic: "ship",
    line: "Work goes to a preview link first, and to production once it has been checked and approved.",
    media: ["/work/krave/poster.webp"],
    url: "krave-lac.vercel.app",
    examples: [
      ["KRAVE", "krave", "live on Vercel, with order buttons that open a message to the brand."],
      ["W Authority Group", "w-authority-group", "exported to plain HTML for the client's own cPanel host, at the same addresses."],
    ],
  },
  {
    title: "Hand over",
    graphic: "handover",
    line: "The people who run it can change it without me: through an admin, or one content file.",
    media: ["/work/elysium-scent/poster.webp"],
    examples: [
      ["Elysium Scent", "elysium-scent", "the owner edits perfumes, prices and sales in an admin and presses Publish."],
      ["KRAVE", "krave", "brand facts, menu, story and reviews each live in one content file."],
    ],
  },
];
