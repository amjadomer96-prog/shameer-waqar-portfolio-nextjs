// Every project has its own accent colour, its own particle shape in the
// background field, and its own showcase component (see components/showcase).
// Feature lists describe what is actually in each codebase. The case-study
// fields (platform, headline, seo, intro, brief, outcome) feed /work/[slug].

const HIDDEN_SLUGS = new Set(["ifund", "flonk-office"]);

export const ALL_PROJECTS = [
  {
    slug: "ifund",
    name: "iFund",
    kind: "Funding marketplace app",
    role: "Client work at Legit Design Studio. I developed the complete app.",
    year: "2026",
    platform: "iOS and Android",
    headline: "A React Native funding marketplace app",
    seo: {
      title: "iFund: React Native marketplace app",
      description:
        "How I built iFund, a funding marketplace app: about 50 screens in React Native and Expo on Supabase, with live leads and chat.",
    },
    intro:
      "iFund connects people who need property and business funding with lenders looking for the right deals. I built the complete mobile app in React Native and Expo on a Supabase backend, covering both the borrower and the lender side, from the finished designs to the working app.",
    brief:
      "One app had to serve two very different users. Borrowers post what they need. Lenders need to find the strongest requests quickly, follow up and close, without leaving the app.",
    outcome:
      "The finished app runs on iOS and Android: about 50 screens across seven navigators, built on a shared library of sheets, sliders, charts and form controls, with error reporting and over-the-air updates in place for every release.",
    accent: "#35d6a0",
    shape: "bars",
    summary:
      "A two-sided marketplace for property and business funding. Borrowers post what they need, every lender match is scored, and both sides talk and close inside the app. I built the complete mobile app in React Native.",
    stack: ["React Native", "Expo", "TypeScript", "Supabase", "TanStack Query", "RevenueCat", "Sentry"],
    live: "https://www.ifund.realestate",
    domain: "ifund.realestate",
    // scroll-scrubbed through the phone, one step per screen
    screens: [
      { src: "/work/ifund/app/01-splash.jpg", label: "Launch", line: "Intelligent funding for real estate, on iOS and Android." },
      { src: "/work/ifund/app/02-signin.jpg", label: "Sign in", line: "Email and password, or one tap with Google or Apple." },
      { src: "/work/ifund/app/03-signup.jpg", label: "Choose a side", line: "One account form for both roles: lender or borrower." },
      { src: "/work/ifund/app/04-dashboard.jpg", label: "Lender dashboard", line: "Exposures, match score, enquiries and the best matches of the day." },
      { src: "/work/ifund/app/05-leads.jpg", label: "Leads pipeline", line: "Every lead by stage, from first match to funded." },
      { src: "/work/ifund/app/06-filters.jpg", label: "Filter leads", line: "By location, amount, date posted and funding type." },
      { src: "/work/ifund/app/07-matches.jpg", label: "Scored matches", line: "Each request carries a match score, so the strongest leads come first." },
      { src: "/work/ifund/app/08-chats.jpg", label: "Chat", line: "Lenders and borrowers message in the app, with attachments." },
      { src: "/work/ifund/app/09-settings.jpg", label: "Security and plan", line: "Face ID, two-factor sign-in, login activity and subscription billing." },
    ],
    features: [
      {
        title: "Accounts and security",
        items: [
          "Sign-up with a lender or borrower role, email verification and password reset.",
          "Google and Apple sign-in.",
          "Face ID unlock, two-factor authentication and a login-activity log.",
        ],
      },
      {
        title: "Borrower side",
        items: [
          "Three-step onboarding and funding-request form: purpose, amount, property and timeline.",
          "Create, edit and delete requests, each with its own status.",
          "Scored lender matches with filters, lender profiles, reviews and verification badges.",
        ],
      },
      {
        title: "Lender side",
        items: [
          "Three-step onboarding with a profile preview and plan selection.",
          "Dashboard with exposures, match score, enquiries, best matches and analytics.",
          "Leads pipeline that updates in real time, with stages from match to funded.",
          "Matching preferences, lead settings and service areas.",
          "Starter, Professional and Elite plans with in-app purchase and billing.",
        ],
      },
      {
        title: "Messaging and notifications",
        items: [
          "In-app chat with attachments, presence and unread counts.",
          "Push notifications with instant, daily or weekly preferences, plus a notification centre.",
          "Help centre, contact support and an in-app rating prompt.",
        ],
      },
      {
        title: "Under the hood",
        items: [
          "About 50 screens across seven navigators, on a shared library of sheets, sliders, charts and form controls.",
          "Supabase for auth, database, storage and realtime; TanStack Query for caching and background refresh.",
          "Sentry error reporting, over-the-air updates, deep links and secure token storage.",
        ],
      },
    ],
  },
  {
    slug: "lds-library",
    name: "LDS Library",
    kind: "Design reference library",
    role: "A Legit Design Studio product. I designed and developed it.",
    year: "2026",
    platform: "Web",
    headline: "A design resource library built in Astro",
    seo: {
      title: "LDS Library: design library in Astro",
      description:
        "LDS Library is a searchable library of 225+ design resources I built in Astro, with a weekly newsletter sent by Vercel Cron.",
    },
    intro:
      "LDS Library is a searchable collection of 225+ hand-picked design resources for Legit Design Studio. I designed and built it in Astro, and wired up a weekly newsletter that assembles itself from the same data and goes out on schedule.",
    brief:
      "The studio's resources needed one home that is quick to search and easy to keep current, and a newsletter that goes out every week without anyone building each issue by hand.",
    outcome:
      "Live at lds-library.vercel.app: static Astro pages with serverless endpoints on Vercel, where one data file drives the pages, the Finder and the newsletter.",
    accent: "#93a5ff",
    shape: "shelf",
    summary:
      "A searchable library of 225+ hand-picked design resources for Legit Design Studio, with a weekly newsletter that assembles and sends itself.",
    stack: ["Astro", "TypeScript", "Vercel Functions", "Vercel Cron", "Resend"],
    live: "https://lds-library.vercel.app",
    domain: "lds-library.vercel.app",
    video: "/work/lds-library/walkthrough.mp4",
    poster: "/work/lds-library/poster.webp",
    captions: "/work/lds-library/captions.vtt",
    mobile: "/work/lds-library/m-home.webp",
    features: [
      {
        title: "The library",
        items: [
          "225+ resources in six categories, 51 topic pages and 8 role-based toolkits, all generated from one data file.",
          "Home page with shelf tiles, a featured carousel, latest additions and AI essentials.",
          "One card template shared by every page and the Finder, so cards never drift apart.",
        ],
      },
      {
        title: "Search and discovery",
        items: [
          "Command palette on every page, opened with Ctrl K or /.",
          "Finder with search plus category, topic, pricing, studio-pick and saved filters, all kept in the URL.",
          "Save resources for later, a latest-additions page and an RSS feed.",
        ],
      },
      {
        title: "Automated newsletter",
        items: [
          "A weekly issue built from the data and sent by a scheduled job through Resend.",
          "Double opt-in signup with signed confirmation links, with no database to run.",
          "A web archive that always matches the email, with duplicate sends prevented.",
          "A suggest-a-resource form that emails the team.",
        ],
      },
      {
        title: "Tooling",
        items: [
          "Scripts that validate the data, check every link and fetch cover images.",
          "Static Astro pages with serverless endpoints, deployed on Vercel.",
        ],
      },
    ],
  },
  {
    slug: "amariya",
    name: "Amariya",
    kind: "AI voice receptionist product",
    role: "A Legit Design Studio product. I designed, developed and shipped it end to end.",
    year: "2026",
    platform: "Web",
    headline: "An AI voice receptionist, from sales site to staff dashboard",
    seo: {
      title: "Amariya: AI voice receptionist, end to end",
      description:
        "I designed and built Amariya, an ElevenLabs voice receptionist that books rooms and appointments into Postgres, with a widget and staff dashboard.",
    },
    intro: "Amariya is an AI receptionist for hotels, clinics and dental practices. I designed, developed and shipped all of it: the sales site, three live 3D demos, a one-tag website widget, the booking service her ElevenLabs agents call, and the dashboard staff use.",
    brief: "Selling a voice product means people have to hear it work. The receptionist had to make real bookings against real availability, never double-book, hand over what she can't do, and leave staff a record of every conversation.",
    outcome: "Live at amariya.legitdesign.studio. Three demo businesses each have their own agent; bookings land in Postgres and on a staff dashboard, and 47 automated tests pass.",
    accent: "#f2a65e",
    shape: "orb",
    summary: "An AI receptionist that books rooms and appointments by voice or text, in the caller's language, with a sales site, 3D demos, an embeddable widget and a staff dashboard.",
    stack: ["Next.js", "React", "PostgreSQL", "Supabase", "ElevenLabs", "WebGL", "Zod", "Vitest"],
    live: "https://amariya.legitdesign.studio",
    domain: "amariya.legitdesign.studio",
    video: "/work/amariya/walkthrough.mp4",
    poster: "/work/amariya/poster.webp",
    captions: "/work/amariya/captions.vtt",
    mobile: "/work/amariya/m-home.webp",
    features: [
      {
        title: "Voice agent",
        items: [
          "A separate ElevenLabs agent for each business, its prompt and tools kept in code.",
          "Webhook tools for booking, changing, cancelling and looking up, behind a shared secret.",
          "Reads every booking back before it books, and says she is an AI in her first reply.",
          "Hands over to staff with a summary and the caller's contact details.",
        ],
      },
      {
        title: "Booking engine",
        items: [
          "Postgres functions for rooms by the night and appointments in 15-minute slots.",
          "Never sells a room twice and never double-books a practitioner.",
          "Changes are all or nothing: if the new dates are full, the booking stays as it was.",
          "A signed post-call webhook saves every conversation with its booking.",
        ],
      },
      {
        title: "Front end and staff tools",
        items: [
          "3D demo hotel, clinic and dental practice with a particle orb.",
          "A one-script-tag widget with three themes, booking progress and an optional 3D window.",
          "A staff dashboard with today's view, bookings, a rate grid, hand-overs and transcripts.",
          "A sales site with a voice guide on every page.",
        ],
      },
    ],
  },
  {
    slug: "safalife",
    name: "SafaLife",
    kind: "Habit-building app, gamified",
    role: "A Legit Design Studio product. I developed the Flutter app and the Node.js API.",
    year: "2026",
    platform: "Mobile app",
    headline: "A gamified Islamic habit tracker in Flutter",
    seo: {
      title: "SafaLife: Flutter Islamic habit app",
      description:
        "SafaLife turns Salah, Quran, Dhikr and Charity into daily streaks and points. I built the Flutter app and its Node.js API on my own.",
    },
    intro:
      "SafaLife helps Muslims build daily habits around Salah, Quran, Dhikr and Charity, with streaks, points and rewards that make consistency visible. I built all of it on my own: the Flutter app and the Node.js, Express and MongoDB API behind it.",
    brief:
      "One app for four daily habits, with prayer times based on where the user is and a reward loop that brings people back the next day.",
    outcome:
      "A complete app and API from one developer. Scoring runs on the server, so points and streaks always come from a single source of truth.",
    accent: "#c08bff",
    shape: "crescent",
    summary:
      "An Islamic habit-building app around Salah, Quran, Dhikr and Charity. Streaks, points and rewards turn daily consistency into progress you can see.",
    stack: ["Flutter", "Dart", "Node.js", "Express", "MongoDB", "JWT"],
    live: null,
    domain: null,
    // slides sideways as the page scrolls; each card adds to the points counter
    deck: [
      { src: "/images/shot-salah.jpg", label: "Salah", w: 520, h: 650, points: 50 },
      { src: "/images/shot-quran.jpg", label: "Quran", w: 520, h: 924, points: 40 },
      { src: "/images/shot-dhikr.jpg", label: "Dhikr", w: 520, h: 924, points: 30 },
      { src: "/images/shot-charity.jpg", label: "Charity", w: 520, h: 924, points: 60 },
      { src: "/images/shot-points.jpg", label: "Points", w: 520, h: 924, points: 50 },
      { src: "/images/shot-iftar.jpg", label: "Iftar", w: 520, h: 650, points: 20 },
    ],
    features: [
      {
        title: "Daily worship",
        items: [
          "Salah: prayer times from the user's location, a daily prayer log and a post-prayer checklist.",
          "Quran: a reader by Surah and Juz that keeps reading progress.",
          "Dhikr: a counter with daily targets and a catalogue of adhkar.",
          "Charity: a giving log with goals and campaigns.",
        ],
      },
      {
        title: "Progress and rewards",
        items: [
          "Points for every completed habit, with a reward screen.",
          "A home dashboard, daily progress and a detail view for each habit.",
          "Streaks across days, kept in step by a nightly rollover job.",
        ],
      },
      {
        title: "Accounts",
        items: [
          "Email sign-up plus Google, Apple and Facebook sign-in.",
          "Profile with avatar upload, a notification centre and accessibility settings.",
          "Onboarding flow and Hijri dates.",
        ],
      },
      {
        title: "API",
        items: [
          "Node.js, Express and MongoDB API with 11 route modules behind JWT authentication.",
          "Scheduled jobs for the daily rollover and reminder notifications.",
          "Prayer times and scoring calculated on the server.",
        ],
      },
    ],
  },
  {
    slug: "rute-health",
    name: "Rüte Health",
    kind: "Telehealth website with a treatment shop",
    role: "Client work at Legit Design Studio. I developed the site.",
    year: "2026",
    platform: "Web",
    headline: "A telehealth site where people move before products do",
    seo: {
      title: "Rüte Health: a telehealth site in Next.js",
      description:
        "How I built the Rüte Health telehealth website at Legit Design Studio: Next.js, TypeScript and GSAP, with a treatment shop and scroll-led motion.",
    },
    intro:
      "Rüte Health is a telehealth brand offering licensed, physician-guided treatments. I built its website at Legit Design Studio in Next.js and TypeScript, from the studio's design to a fast, animated page.",
    brief:
      "The treatments are new to most people. The site had to feel energetic and clear, let visitors look through what is offered, and put one eligibility check in front of them the whole way down.",
    outcome:
      "The finished front end: one long page, scaled from a 390px phone to a 4K screen, with all its copy and product data kept in one file.",
    accent: "#c8f03c",
    shape: "wave",
    summary:
      "A telehealth website for a physician-guided treatment brand: a drawn-in logo, photo-led sections, a searchable product catalogue and a cart. Built in Next.js and GSAP.",
    stack: ["Next.js", "TypeScript", "GSAP", "Lenis"],
    live: "https://healthcare-website-1.vercel.app",
    domain: "healthcare-website-1.vercel.app",
    video: "/work/rute-health/walkthrough.mp4",
    poster: "/work/rute-health/poster.webp",
    captions: "/work/rute-health/captions.vtt",
    mobile: "/work/rute-health/m-home.webp",
    features: [
      {
        title: "Motion",
        items: [
          "A loading screen where the brand's lightning bolt draws itself, then hands over to the hero.",
          "Scroll-led reveals, parallax and tickers in GSAP and ScrollTrigger, on Lenis smooth scrolling.",
          "Endless loops pause while they are off screen, and reduced motion is respected.",
        ],
      },
      {
        title: "Finding a treatment",
        items: [
          "Health goals as photo cards, and a slider through the treatment categories.",
          "A product catalogue with search and a carousel.",
          "A cart, and an offer countdown in the header.",
        ],
      },
      {
        title: "Under the hood",
        items: [
          "Sections are server components, so only the interactive parts ship JavaScript.",
          "The layout is fitted before the first paint, from phones to 2K and 4K screens.",
          "Images are imported by the code, so a missing file fails the build.",
        ],
      },
    ],
  },
  {
    slug: "legit-design-studio",
    name: "Legit Design Studio",
    kind: "Design studio website with its own game",
    role: "The studio's own site. I work on it as Full Stack Developer.",
    year: "2026",
    platform: "Web",
    headline: "A studio site that draws itself by hand, and has a game in it",
    seo: {
      title: "Legit Design Studio: the studio's own site",
      description:
        "Legit Design Studio's website: hand-drawn sketch animations, case studies, a paddle game with a live leaderboard, and pages that load without React.",
    },
    intro:
      "Legit Design Studio is the studio I work at as Full Stack Developer. Its website shows the studio's work, services and programs, draws its own sketches as you scroll, and has a paddle game with a public leaderboard.",
    brief:
      "A design studio is judged by its own site first. It had to show taste in the details, explain six services and fixed-price programs clearly, and still load quickly on a phone.",
    outcome:
      "Live at legitdesign.studio, with case studies, services, industries, programs and a blog, all served as ready-drawn pages.",
    accent: "#4f74ff",
    shape: "ring",
    summary:
      "The website of the studio I work at: sketches that draw themselves, case studies, services and programs, and a paddle game with a live leaderboard.",
    stack: ["JavaScript", "Node.js", "Supabase", "Vercel Functions"],
    live: "https://www.legitdesign.studio",
    domain: "legitdesign.studio",
    video: "/work/legit-design-studio/walkthrough.mp4",
    poster: "/work/legit-design-studio/poster.webp",
    captions: "/work/legit-design-studio/captions.vtt",
    mobile: "/work/legit-design-studio/m-home.webp",
    features: [
      {
        title: "The site",
        items: [
          "Browser windows and wireframes that sketch themselves as you scroll.",
          "A pencil for a cursor, and a page transition of about a second.",
          "Case studies, services, industries, programs and a blog at clean addresses.",
        ],
      },
      {
        title: "The game",
        items: [
          "TingPong, a paddle game with four difficulty levels and eight surprise modes.",
          "A public leaderboard stored in Supabase.",
          "Each run is checked for bots, once in the browser and again on the server.",
        ],
      },
      {
        title: "Speed",
        items: [
          "Every page is saved already drawn, so visitors never download React.",
          "Slow measuring work was cut into slices of eight milliseconds or less.",
          "An automated device test checks changed pages before they go live.",
        ],
      },
    ],
  },
  {
    slug: "boost-drink",
    name: "Boost Drink",
    kind: "3D concept site for an energy drink",
    role: "Designed with a product designer. I built the whole site.",
    year: "2026",
    platform: "Web",
    headline: "A scroll-driven energy drink site with one real-time 3D can",
    seo: {
      title: "Boost Drink: a React Three Fiber 3D site",
      description:
        "A concept site for a Moringa energy drink where one real-time 3D can travels down the page. Built with Next.js, React Three Fiber and GSAP.",
    },
    intro:
      "Boost is a concept site for a Moringa energy drink, designed with a product designer. One real-time 3D can travels down the page: it drops into the hero, stands in a ring of live lightning, leans behind frosted glass and lands on a pedestal where you pick a flavour.",
    brief:
      "The design showed a different can render in every section. The site had to turn those stills into one object that moves with the page, stay smooth while scrolling, and still work on phones and with reduced motion.",
    outcome:
      "Live as a concept at boost-drink.vercel.app: a one-page site where the can follows the scroll without trailing the page, four flavours recolour the whole site, and phones and reduced-motion visitors get the design's renders instead.",
    accent: "#fd27e7",
    shape: "can",
    summary:
      "A concept site for an energy drink. One real-time 3D can travels down the page, and a 3D lineup lets you pick the flavour.",
    stack: ["Next.js", "TypeScript", "React Three Fiber", "three.js", "GSAP", "Lenis", "Tailwind CSS"],
    live: "https://boost-drink.vercel.app",
    domain: "boost-drink.vercel.app",
    video: "/work/boost-drink/walkthrough.mp4",
    poster: "/work/boost-drink/poster.webp",
    captions: "/work/boost-drink/captions.vtt",
    mobile: "/work/boost-drink/m-home.webp",
    features: [
      {
        title: "3D and motion",
        items: [
          "One can built in code: lathe geometry, generated labels for four flavours, condensation and a neon light rig.",
          "Invisible anchors in each section place the can. It glides between them in page coordinates, so it never trails the scroll.",
          "The renderer runs on the same clock as the smooth scroll, so the can and the page update in the same frame.",
          "The can drops into the hero with a fizz burst, leans with scroll speed and spins when you drag it.",
        ],
      },
      {
        title: "The page",
        items: [
          "A 3D flavour lineup driven by arrows, arrow keys, swipe or a click on a can. Each flavour recolours the page.",
          "Procedural lightning, rising fizz, split headlines and scroll parallax.",
          "A reviews carousel with a pause button, and a newsletter form that validates and stores nothing.",
        ],
      },
      {
        title: "Performance and fallbacks",
        items: [
          "Shaders compile in the background before the first frame. Phones load the 3D on the first touch.",
          "With reduced motion, no WebGL or a lost graphics context, the design's still can renders take over.",
          "Unit and end-to-end tests cover the scroll maths, flavours, form, fallbacks and resizing.",
        ],
      },
    ],
  },
  {
    slug: "revocalize",
    name: "Revocalize AI",
    kind: "Concept site for an AI voice tool",
    role: "Designed with a product designer. I built the whole site.",
    year: "2026",
    platform: "Web",
    headline: "An AI voice site that opens on a 3D ribbon of light you can hear",
    seo: {
      title: "Revocalize AI: a three.js voice ribbon site",
      description:
        "A concept site for an AI voice tool. A 3D ribbon of light moves with a voice sung in the browser. Built with Next.js, three.js shaders and Web Audio.",
    },
    intro:
      "Revocalize AI is a concept site for a tool that turns one singer's take into another voice, designed with a product designer. It opens on a 3D voice ribbon: up to two hundred fibres of light that move with a phrase sung live in the browser, or with your own voice through the microphone.",
    brief:
      "The design described the product with stills of its app. The new site had to let musicians hear and try the idea without an account or licensed audio, and stay smooth on older phones.",
    outcome:
      "Live as a concept at revocalize-concept.vercel.app: six pages where each claim has something to try. The ribbon sings and changes voice, a Generate Audio panel takes a rough vocal to a finished one, the plug-in's knobs turn, and pricing switches between monthly and yearly.",
    accent: "#a76dfa",
    shape: "ribbon",
    summary:
      "A concept site for an AI voice tool. A 3D ribbon of light sings in the browser, and every product page has something to try.",
    stack: ["Next.js", "TypeScript", "three.js", "GLSL shaders", "Web Audio API", "Lenis"],
    live: "https://revocalize-concept.vercel.app",
    domain: "revocalize-concept.vercel.app",
    video: "/work/revocalize/walkthrough.mp4",
    poster: "/work/revocalize/poster.webp",
    captions: "/work/revocalize/captions.vtt",
    mobile: "/work/revocalize/m-home.webp",
    features: [
      {
        title: "3D and sound",
        items: [
          "Up to two hundred fibres (110 on phones) in one WebGL draw call, shaped in a vertex shader by an envelope, a twist and 64 frequency bands.",
          "A phrase sung in the browser with the Web Audio API: formant voices, vibrato, breath and a room reverb, so no licensed audio is needed.",
          "Switch to Revocalized and the voice moves up an octave with a harmony a third above, while the ribbon's colours turn warm.",
          "Sing into it: the microphone is analysed in the browser only, and nothing is recorded or sent.",
        ],
      },
      {
        title: "The pages",
        items: [
          "A Generate Audio panel where a rough take passes through its settings and comes out revocalized.",
          "A working VST faceplate: the knobs are sliders you can drag or turn with the arrow keys, and Revocalize runs a take.",
          "A voice console for emotion, language, pitch and speed, six singing styles, and pricing with a monthly and yearly switch.",
        ],
      },
      {
        title: "Performance and fallbacks",
        items: [
          "Phones show a still poster and mount the ribbon on the first touch or scroll. Desktops mount it when the browser is idle.",
          "The ribbon draws only while it is on screen, and reduced motion keeps the poster.",
          "Reveals play once as each section arrives, so nothing runs while you scroll. Checked from 280px folding phones to 2560px screens.",
        ],
      },
    ],
  },
  {
    slug: "krave",
    name: "KRAVE",
    kind: "Brand site for a cookie bakery",
    role: "Client work. I designed and built the whole site.",
    year: "2026",
    platform: "Web",
    headline: "A cookie brand's site that shows the cookie being made as you scroll",
    seo: {
      title: "KRAVE: a scroll-story cookie brand site",
      description:
        "A site for KRAVE, a cookie brand in Hyderabad, Pakistan: a 3D cookie that turns as you scroll, a pinned making-of film and a menu that starts an order.",
    },
    intro:
      "KRAVE is a cookie brand from Hyderabad, Pakistan, started in 2026. The site opens on a 3D KRAVE cookie that turns as you scroll, then holds the screen while nine steps show how a cookie is made, ending with one breaking open.",
    brief:
      "KRAVE sold through Instagram and needed one place for the menu, the story and a quick way to order. The site had to use KRAVE's own logo, photos and words, and send orders to the channels they already answer.",
    outcome:
      "Live at krave-lac.vercel.app with KRAVE's logo, their five cookies and cross-section photos. Every Order button opens a message to KRAVE with the cookie already named.",
    accent: "#a58ad8",
    shape: "cookie",
    summary:
      "A scroll-story site for a cookie brand in Hyderabad: a 3D cookie made from KRAVE's own photo, a pinned making-of film, and a menu that starts an order in one tap.",
    stack: ["Next.js", "TypeScript", "Motion", "Lenis", "Tailwind CSS", "Blender"],
    live: "https://krave-lac.vercel.app",
    domain: "krave-lac.vercel.app",
    video: "/work/krave/walkthrough.mp4",
    poster: "/work/krave/poster.webp",
    captions: "/work/krave/captions.vtt",
    mobile: "/work/krave/m-home.webp",
    features: [
      {
        title: "3D and motion",
        items: [
          "The hero cookie is a Blender render made from KRAVE's own photo: a 72-frame turntable drawn on a canvas.",
          "It turns slowly at rest. Scrolling takes over the spin while the cookie rises and grows.",
          "The making-of is one pinned frame. Nine steps fade into each other, each with its own camera move, a step counter and a progress bar.",
          "The last step is a 60-frame Blender sequence of a KRAVE cookie breaking open.",
        ],
      },
      {
        title: "The page",
        items: [
          "A menu of three Classic cookies at Rs 250 and two Premium at Rs 350, each with KRAVE's cross-section photo and an Order link.",
          "Order links open a message to KRAVE that already names the cookie.",
          "\"The KRAVE way\" (warm it for 10 to 15 seconds), a founder section and creator reviews linked to their reels.",
          "Brand facts, menu, story and reviews each live in one content file, so changes need no code.",
        ],
      },
      {
        title: "Performance and fallbacks",
        items: [
          "Story frames are WebP sequences in separate desktop and phone sizes. Each step shows a still first and plays once its frames arrive.",
          "Reduced motion stops the spin, the camera moves and the parallax.",
          "Bakery structured data and share images point at the live address.",
        ],
      },
    ],
  },
  {
    slug: "crumble",
    name: "Crumble",
    kind: "Homepage concept for a cookie brand",
    role: "A pitch. I designed and built the concept.",
    year: "2026",
    platform: "Web",
    headline: "A homepage concept where every cookie is shown broken open",
    seo: {
      title: "Crumble: a cookie brand homepage concept",
      description:
        "A free homepage concept for Crumble Pakistan, built from their real menu and photos: cookies that fan out on scroll, a stretching S'mores, real links.",
    },
    intro:
      "Crumble ships cookies across Pakistan in a blue box. I made this homepage concept as a pitch, using their real catalogue, prices and story. Every cookie is shown broken open, and every Order link goes to the live store.",
    brief:
      "Show what Crumble's homepage could feel like without inventing anything. The menu, prices, delivery times and story all come from Crumble's own site, and the concept is clearly labelled and kept out of search.",
    outcome:
      "Live as a concept at crumble-concept.vercel.app. A badge marks it as a concept, it is set to noindex, and all ordering goes to Crumble's real stores.",
    accent: "#6b85ff",
    shape: "cookies",
    summary:
      "A free homepage concept for Crumble Pakistan, built from their real menu. Cookies fan apart on scroll, a S'mores photo stretches to full screen, and every link orders from the real store.",
    stack: ["Next.js", "TypeScript", "Motion", "Lenis", "Tailwind CSS"],
    live: "https://crumble-concept.vercel.app",
    domain: "crumble-concept.vercel.app",
    video: "/work/crumble/walkthrough.mp4",
    poster: "/work/crumble/poster.webp",
    captions: "/work/crumble/captions.vtt",
    mobile: "/work/crumble/m-home.webp",
    features: [
      {
        title: "Motion",
        items: [
          "The three best sellers fan out in the hero and spread further apart as you scroll.",
          "\"That stretch though\": a S'mores photo grows from a rounded card to full screen while the section is pinned.",
          "A flavour marquee, and sections that rise in once as they arrive.",
        ],
      },
      {
        title: "The page",
        items: [
          "An order switch up front, nationwide shipping or local delivery and pickup, with the right store behind each.",
          "This month's drop, eight flavours and three assortment boxes, each linked to its product page.",
          "Four steps from oven to door, and Crumble's story from a university dorm room to a bakery in Rawalpindi.",
        ],
      },
      {
        title: "Honest by design",
        items: [
          "Names, descriptions, prices and delivery times come from Crumble's site and sit in one content file.",
          "A fixed badge says it is a concept and not the live store, and search engines are told not to index it.",
          "Reduced motion turns off the fan, the stretch and the reveals.",
        ],
      },
    ],
  },
  {
    slug: "stonebridge",
    name: "Stonebridge",
    kind: "Redesign concept for a publishing firm",
    role: "A redesign concept. I designed and built it.",
    year: "2026",
    platform: "Web",
    headline: "A publishing firm's site rebuilt around an arch, a bridge and books you can open",
    seo: {
      title: "Stonebridge: a redesign with CSS 3D books",
      description:
        "A redesign concept of Stonebridge's home and Publishing pages: walk through the crest's arch, open CSS 3D books, and watch the process build as an arch.",
    },
    intro:
      "Stonebridge Creative Technologies helps authors and experts with publishing, PR, marketing and technology. I redesigned its home and Publishing pages. The first screen is the crest's arch opening onto a bridge, and scrolling walks you through it. The books are built in CSS 3D and open when you hover them.",
    brief:
      "The live site needed a calmer look, new type, a better top navigation and real motion. The redesign had to keep every original link and section, use the firm's own covers, press and clients, and send any page I didn't rebuild back to the live site.",
    outcome:
      "Live as a concept at stonebridge-redesign.vercel.app, kept out of search. The home and Publishing pages are rebuilt in Next.js, and every other link goes to the live site.",
    accent: "#a48a62",
    shape: "arch",
    summary:
      "A redesign concept for a publishing firm. You walk through the crest's arch, books open in CSS 3D, and the four-step process is built as an arch of stones.",
    stack: ["Next.js", "React", "TypeScript", "Lenis", "CSS scroll-driven animations"],
    live: "https://stonebridge-redesign.vercel.app",
    domain: "stonebridge-redesign.vercel.app",
    video: "/work/stonebridge/walkthrough.mp4",
    poster: "/work/stonebridge/poster.webp",
    captions: "/work/stonebridge/captions.vtt",
    mobile: "/work/stonebridge/m-home.webp",
    features: [
      {
        title: "Scroll scenes",
        items: [
          "On wide screens the hero pins: the words step back, the arch opens to full width and the picture walks toward the light.",
          "The four-step Authority Engine is drawn as an arch. Each step's stone drops in as it lights up, and the keystone locks it last.",
          "A line drawing of a stone bridge draws itself in the footer.",
          "The scenes run on CSS scroll timelines, so phones, older browsers and reduced motion get still versions.",
        ],
      },
      {
        title: "Books in 3D",
        items: [
          "Each book is pure CSS 3D from the firm's real cover: boards, a page block and leaves that fan once the cover opens on hover or focus.",
          "A rail of books with previous and next buttons that turn a full set of covers.",
          "On the Publishing page, five books stand in an arc that fans out on load and tilts toward the pointer.",
        ],
      },
      {
        title: "Built to hand over",
        items: [
          "A header that hides on scroll, with menus that open without JavaScript.",
          "Smooth scrolling only for a mouse or trackpad. Touch screens scroll natively.",
          "A script checks that every original link and id from the live site is still there.",
        ],
      },
    ],
  },
  {
    slug: "aa-communication",
    name: "A&A Communication",
    kind: "Online store for a phone and repair shop",
    role: "Client work. I designed and built the store, the admin and the 3D.",
    year: "2026",
    platform: "Web",
    headline: "A reserve-and-collect store with repair quotes, trade-ins and a staff admin",
    seo: {
      title: "A&A Communication: Next.js + Payload store",
      description:
        "A store for a Hackney phone and repair shop: catalogue, accounts, reserve-and-collect checkout, repair quotes and a Payload admin for staff.",
    },
    intro:
      "A&A Communication is an independent tech shop on Mare Street in Hackney, London. It sells new and refurbished phones, laptops, consoles and TVs, repairs devices and buys them in. I rebuilt their site as a working store on Next.js and Payload CMS, with an admin where staff put products live without code.",
    brief:
      "The old site served an empty page shell with no products, prices or basket, and every page ended at a contact form. The shop wanted a clean store with 3D, customer accounts, an admin for the counter, and fast pages on phones.",
    outcome:
      "The first milestone is live on a preview address: browse the catalogue, reserve and pay in store, price and book a repair, get a trade-in estimate, and run it all from the staff admin. Card payments and delivery come in the next milestone.",
    accent: "#38a8e0",
    shape: "phone",
    summary:
      "A real Hackney phone shop's store: catalogue, accounts, reserve-and-collect checkout and repair booking, run from a Payload admin.",
    stack: ["Next.js", "TypeScript", "Payload CMS", "PostgreSQL", "Vercel Blob", "three.js", "Tailwind CSS", "Playwright"],
    live: "https://aa-communication.vercel.app",
    domain: "aa-communication.vercel.app",
    video: "/work/aa-communication/walkthrough.mp4",
    poster: "/work/aa-communication/poster.webp",
    captions: "/work/aa-communication/captions.vtt",
    mobile: "/work/aa-communication/m-home.webp",
    features: [
      {
        title: "Store",
        items: [
          "A catalogue with filters search engines can crawl, and instant search.",
          "Product pages with a variant picker, specs, a 3D viewer and structured data.",
          "A basket that catches out-of-date lines, and a one-page reserve-and-collect checkout that creates the account inline.",
          "Customer accounts with order history and account deletion.",
        ],
      },
      {
        title: "Repairs and trade-ins",
        items: [
          "Repair prices per device, worked out on the server, with booking.",
          "A \"ready by\" time based on the shop's real opening hours.",
          "A trade-in estimator, with rate limits on sign-up and every form.",
        ],
      },
      {
        title: "Staff admin",
        items: [
          "A Payload admin with a task-first dashboard for the counter.",
          "Stock buttons, a bench view for repairs and CSV product import.",
          "Stock is held for reserved orders, and a daily job releases any that expire.",
        ],
      },
    ],
  },
  {
    slug: "elysium-scent",
    name: "Elysium Scent",
    kind: "Perfume shop with its own admin",
    role: "Client work. I built the shop and the admin.",
    year: "2026",
    platform: "Web",
    headline: "A perfume shop that takes orders on WhatsApp, run from its own admin",
    seo: {
      title: "Elysium Scent: perfume shop and admin",
      description:
        "An online perfume shop that takes orders on WhatsApp, with an admin on Supabase and every page prerendered so search engines can read it.",
    },
    intro:
      "Elysium Scent sells long-lasting perfumes for men and women. I built the shop at elysiumscent.com and the admin behind it, so the owner changes perfumes, prices, sales and page text without code.",
    brief:
      "Customers order on WhatsApp and pay cash on delivery or by transfer. The owner needed a shop that search engines can read, and a way to run it without a developer.",
    outcome:
      "Live at elysiumscent.com with eleven perfumes. The owner edits everything in the admin and presses Publish, and the shop rebuilds in about a minute.",
    accent: "#e9b949",
    shape: "bottle",
    summary:
      "A perfume shop that takes orders on WhatsApp, with an admin on Supabase and every page prerendered for search.",
    stack: ["React", "TypeScript", "Vite", "Supabase", "Vercel Functions", "Vitest"],
    live: "https://www.elysiumscent.com",
    domain: "elysiumscent.com",
    video: "/work/elysium-scent/walkthrough.mp4",
    poster: "/work/elysium-scent/poster.webp",
    captions: "/work/elysium-scent/captions.vtt",
    mobile: "/work/elysium-scent/m-home.webp",
    features: [
      {
        title: "Shop",
        items: [
          "Home, all perfumes, For him, For her and a page for each perfume.",
          "A bag and a checkout that opens WhatsApp with the order already written.",
          "The order is saved to the database at the same moment, so nothing depends on the chat.",
        ],
      },
      {
        title: "Admin",
        items: [
          "Perfumes, photos, prices, sale prices, a store-wide sale, discount codes, orders, FAQ and page text in one panel.",
          "Photos are resized in the browser before upload.",
          "Publish triggers a rebuild, so the live shop stays static and fast.",
        ],
      },
      {
        title: "Data and search",
        items: [
          "Database functions work out every price and discount, so the browser can't set one.",
          "Row-level rules: only listed admin accounts can sign in.",
          "Each page is prerendered with its title, canonical link and structured data, plus a sitemap and llms.txt.",
        ],
      },
    ],
  },
  {
    slug: "elysium-3d-store",
    name: "Elysium 3D Store",
    kind: "Walk-in 3D perfume boutique",
    role: "Client work. I built it: the Blender model, the baked light and the site.",
    year: "2026",
    platform: "Web",
    headline: "A perfume house you walk into in the browser",
    seo: {
      title: "Elysium: a walk-in 3D perfume store",
      description:
        "A 3D perfume boutique built in Blender and React Three Fiber: walk in, pick up and spray the testers, ask for a recommendation, order on WhatsApp.",
    },
    intro:
      "A perfume house you can walk into. You enter through bronze doors into a garden hall, pick up and spray the testers, keep paper test strips, ask the Oracle for a recommendation and check out at the counter, with gift wrap.",
    brief:
      "Elysium wanted the feel of a real boutique on a phone. The light had to look like film without making the visitor's device calculate it, and orders had to reach the shop even when the customer forgets to press send.",
    outcome:
      "Live at elysium-scent-store.vercel.app with the full eleven-perfume collection. Each order is emailed to the shop automatically and opens WhatsApp with the order typed in.",
    accent: "#e3a425",
    shape: "bottle",
    summary:
      "A walk-in 3D perfume boutique: walk the garden hall, spray the testers, ask the Oracle and order at the counter.",
    stack: ["React", "TypeScript", "React Three Fiber", "three.js", "Zustand", "Blender", "Vite"],
    live: "https://elysium-scent-store.vercel.app",
    domain: "elysium-scent-store.vercel.app",
    video: "/work/elysium-3d-store/walkthrough.mp4",
    poster: "/work/elysium-3d-store/poster.webp",
    captions: "/work/elysium-3d-store/captions.vtt",
    mobile: "/work/elysium-3d-store/m-home.webp",
    features: [
      {
        title: "The store",
        items: [
          "Walks between the shelves and around the pool; tap a gold circle on the floor to move.",
          "Pick up a tester, turn it, spray it and keep a paper test strip.",
          "The Oracle suggests a perfume from the time of day and your style.",
          "Gift wrap and checkout at the counter; the order is emailed to the shop and sent on WhatsApp.",
        ],
      },
      {
        title: "3D craft",
        items: [
          "The building is made and lit by Python scripts in Blender, with baked lightmaps and the owner's logo traced into 3D.",
          "Bottles, names and prices stay live, so adding a perfume needs no new bake.",
          "Links like ?p=asrar walk straight to a perfume and pick it up.",
        ],
      },
      {
        title: "Sound and fallbacks",
        items: [
          "An oud and qanun piece, a fountain that grows louder near the pool, and every effect are generated in the browser, with no audio files.",
          "Weaker phones drop post-processing and render resolution.",
          "Reduced motion turns walks into instant moves.",
        ],
      },
    ],
  },
  {
    slug: "w-authority-group",
    name: "W Authority Group",
    kind: "Website redesign for a Wikipedia writing firm",
    role: "Client work. I redesigned and rebuilt the site.",
    year: "2026",
    platform: "Web",
    headline: "A firm's site rebuilt around a live 3D globe, still served as plain HTML",
    seo: {
      title: "W Authority Group: a three.js globe site",
      description:
        "A redesign for W Authority Group on Next.js with a three.js globe that travels down the page, exported to plain HTML for the client's own host.",
    },
    intro:
      "W Authority Group helps people and companies with disclosed, paid Wikipedia writing. I redesigned the site on Next.js with a live three.js globe, and it still builds to plain HTML for their host, at the same addresses.",
    brief:
      "Every approved word had to stay exactly as written: the build fails if a single word changes. The site had to run on the client's existing cPanel host, keep its old addresses and stay fast on phones.",
    outcome:
      "Live on the client's own domain, wauthoritygroup.com, with the old domain redirecting to it.",
    accent: "#5a86ff",
    shape: "globe",
    summary:
      "A redesign for a Wikipedia writing firm: a live 3D globe that travels down the page, a six-question eligibility quiz, served as plain HTML.",
    stack: ["Next.js", "React", "three.js", "Lenis"],
    live: "https://wauthoritygroup.com",
    domain: "wauthoritygroup.com",
    video: "/work/w-authority-group/walkthrough.mp4",
    poster: "/work/w-authority-group/poster.webp",
    captions: "/work/w-authority-group/captions.vtt",
    mobile: "/work/w-authority-group/m-home.webp",
    features: [
      {
        title: "Motion",
        items: [
          "A live globe travels from the hero into the \"What counts\" ledger.",
          "A pinned \"Five steps\" section with a pencil running down a ruler.",
          "A starting screen where the seal flies into the header, and a pencil cursor.",
        ],
      },
      {
        title: "The page",
        items: [
          "A six-question eligibility quiz that carries over from the home page.",
          "Password-protected private pages for clients.",
          "Light CSS globes stand in until the 3D one is ready, so the first paint stays fast.",
        ],
      },
      {
        title: "Hosting",
        items: [
          "A static export that runs on the client's Apache host, with clean addresses.",
          "Security headers, and an open redirect closed in the address rules.",
          "A build check that fails if any approved word changes.",
        ],
      },
    ],
  },
  {
    slug: "flonk-office",
    name: "Flonk virtual office",
    kind: "AI agent team with a walkable 3D office",
    role: "Legit Design Studio, in development. I design and develop Flonk's AI agent teams, and built its 3D office.",
    year: "2026",
    platform: "Web",
    headline: "A 3D office where you walk among an AI team at work",
    seo: {
      title: "Flonk: a walkable three.js virtual office",
      description:
        "A three.js office where eleven robot agents work at desks. Walk with WASD, follow an agent, open its task board or start a meeting.",
    },
    intro:
      "Flonk is Legit Design Studio's team of AI agents, which I design and develop; it is still in development. Its virtual office makes the team visible: eleven robots work at their desks, walk to meetings and sit in the boardroom, and you walk among them in the browser.",
    brief:
      "Make the agents' work something you can see and walk through, in one page that loads in a browser without an install.",
    outcome:
      "The 3D office is live at flonkertons-office-3d.vercel.app: walk the office, follow any agent, open its task board, start a meeting or switch to night mood. The agent teams behind it are in development.",
    accent: "#e2337e",
    shape: "room",
    summary:
      "A walkable three.js office for an AI agent team: follow an agent, read its task board, start a meeting.",
    stack: ["three.js", "JavaScript", "glTF"],
    live: "https://flonkertons-office-3d.vercel.app",
    domain: "flonkertons-office-3d.vercel.app",
    video: "/work/flonk-office/walkthrough.mp4",
    poster: "/work/flonk-office/poster.webp",
    captions: "/work/flonk-office/captions.vtt",
    mobile: "/work/flonk-office/m-home.webp",
    features: [
      {
        title: "Walking",
        items: [
          "W, A, S and D or the arrow keys walk and turn; touch screens get an on-screen pad.",
          "Drag to look around.",
          "Agents and visitors collide with desks, glass walls and furniture.",
        ],
      },
      {
        title: "The team",
        items: [
          "Eleven robot agents, each with a name and a role.",
          "Hover an agent for its card, click to follow it or zoom to its screen.",
          "Agents walk to meetings and take their seats in the boardroom.",
        ],
      },
      {
        title: "Workspace",
        items: [
          "Office and Dashboard tabs, notifications and direct messages.",
          "A Start meeting button with meeting chat.",
          "A night mood that relights the whole office.",
        ],
      },
    ],
  },
  {
    slug: "island",
    name: "Island",
    kind: "Dynamic Island for Windows",
    role: "My own product. I designed and built it, and it's free to download.",
    year: "2026",
    platform: "Windows desktop",
    desktop: true,
    headline: "Apple's Dynamic Island, rebuilt for Windows",
    seo: {
      title: "Island: a Dynamic Island for Windows",
      description:
        "A desktop app I designed and built: a notch at the top of Windows for music, notifications, a timer, search, quick sums and Claude Code sessions.",
    },
    intro:
      "Island is a black notch at the top of a Windows screen that springs open on hover, like the iPhone's Dynamic Island. It shows the music playing in any app, notifications, a timer, the calendar, search and live Claude Code sessions, without opening another window.",
    brief:
      "Bring the Dynamic Island to Windows as a real desktop app: always there, out of the way until you need it, and reading what Windows already knows instead of asking you to sign in to anything.",
    outcome:
      "Released on GitHub as a Windows installer. It reads music from Windows' own media controls, so it works with Spotify, YouTube Music, Apple Music or VLC with no sign-in and no Premium.",
    accent: "#f2a33a",
    shape: "pill",
    summary:
      "A Windows desktop app: a notch at the top of the screen for music, notifications, a timer, search, quick sums and Claude Code sessions.",
    stack: ["Electron", "React", "TypeScript", "Motion", "PowerShell"],
    live: "https://github.com/amjadomer96-prog/island/releases/latest",
    domain: "github.com/amjadomer96-prog/island",
    video: "/work/island/walkthrough.mp4",
    poster: "/work/island/poster.webp",
    captions: "/work/island/captions.vtt",
    features: [
      {
        title: "In the notch",
        items: [
          "Music from any player: album art, sound bars in the album's colour, progress and play, pause and skip.",
          "Notifications from every app drop down from the notch; click to open the app.",
          "Volume, brightness, battery, headphones connecting and Do Not Disturb show as they change.",
        ],
      },
      {
        title: "In the panel",
        items: [
          "Every open window with its icon: click to switch, or close it.",
          "A timer with presets from 1 to 45 minutes that keeps running in the closed notch.",
          "A month calendar and the next seven days from a private calendar link, and a shelf to park files on.",
        ],
      },
      {
        title: "Search and Claude",
        items: [
          "Alt+Space searches apps, open windows, files, quick sums and the web.",
          "Ask Claude from search; the answer streams into the island, with no tools, so it can't change anything on the PC.",
          "Each Claude Code session shows as working, waiting for you, done or stopped, and pops open when it needs you.",
        ],
      },
    ],
  },
  {
    slug: "hrms",
    name: "LDS HRMS",
    kind: "HR, payroll and accounts system",
    role: "A Legit Design Studio project. I designed and developed it.",
    year: "2026",
    platform: "Web and installable app",
    headline: "One system for a night-shift studio's attendance, leave, payroll and accounts",
    seo: {
      title: "LDS HRMS: attendance, payroll and accounts",
      description:
        "An HR system for a studio on a night shift: QR and geofenced check-in, leave, payroll with PDF payslips, and accounts with profit distribution.",
    },
    intro:
      "LDS HRMS runs Legit Design Studio's people and money: who is in tonight, leave, payroll, payslips and the company accounts. Staff use their own portal on a phone; admins get the full panel. The screens here use invented demo data.",
    brief:
      "The studio works an 18:00 to 03:00 shift, so a working day crosses midnight. Attendance, late rules, leave, payroll and accounts all had to agree with that, and staff needed to check in from the office without a fingerprint machine.",
    outcome:
      "In daily use at the studio. It runs as an installable app on staff phones, with payroll posting to the accounts automatically and every report downloadable as a PDF.",
    accent: "#d8b77c",
    shape: "bars",
    summary:
      "An HR, payroll and accounts system for a night-shift studio: QR check-in, live attendance, leave, payslips and a monthly accounts report.",
    stack: ["React", "TypeScript", "TanStack Start", "Supabase", "PostgreSQL", "Tailwind CSS", "Recharts", "jsPDF"],
    live: null,
    domain: "Internal tool · demo data",
    video: "/work/hrms/walkthrough.mp4",
    poster: "/work/hrms/poster.webp",
    captions: "/work/hrms/captions.vtt",
    mobile: "/work/hrms/m-home.webp",
    features: [
      {
        title: "Attendance",
        items: [
          "The 18:00 to 03:00 shift counts as one business day, on the client and the server.",
          "Check in from the portal inside the office geofence, from a registered office computer, or by scanning the office QR poster.",
          "The first phone that scans is bound to the employee; rotating the code retires old posters.",
          "Live monitoring of who is in, on break, out or late, and corrections staff can request.",
        ],
      },
      {
        title: "Rules and payroll",
        items: [
          "Late rules, automatic absence and deficit hours, with extra time covering a short day.",
          "Leave in working days only, with quotas and approvals.",
          "Monthly payroll with allowances, deductions and bonuses, and payslips as PDF.",
        ],
      },
      {
        title: "Accounts and reports",
        items: [
          "Revenue, expenses, a reserve ledger and profit distribution.",
          "Foreign revenue booked at the rupees that reach the bank, read from transfer screenshots.",
          "PDF reports for attendance, payroll, leave and the month's accounts.",
        ],
      },
    ],
  },
];

// Who the work was for, as the owner described it: built for a paying client,
// a Legit Design Studio product, or a concept/pitch.
const ORIGIN = {
  ifund: "client",
  krave: "client",
  "aa-communication": "client",
  "elysium-scent": "client",
  "elysium-3d-store": "client",
  "w-authority-group": "client",
  "rute-health": "client",
  "legit-design-studio": "studio",
  "lds-library": "studio",
  amariya: "studio",
  hrms: "studio",
  safalife: "studio",
  "flonk-office": "studio",
  crumble: "concept",
  stonebridge: "concept",
  "boost-drink": "concept",
  revocalize: "concept",
  island: "own",
};
for (const p of ALL_PROJECTS) p.origin = ORIGIN[p.slug];

// What kind of work each project is, for the filters on /work.
const TYPES = {
  ifund: ["App"],
  "rute-health": ["Web", "Store"],
  "legit-design-studio": ["Web"],
  "lds-library": ["Web"],
  amariya: ["Web", "AI", "3D"],
  safalife: ["App"],
  "boost-drink": ["Web", "3D"],
  revocalize: ["Web", "3D", "AI"],
  krave: ["Web", "3D"],
  crumble: ["Web"],
  stonebridge: ["Web", "3D"],
  "aa-communication": ["Web", "Store", "3D"],
  "elysium-scent": ["Web", "Store"],
  "elysium-3d-store": ["Web", "3D", "Store"],
  "w-authority-group": ["Web", "3D"],
  "flonk-office": ["Web", "3D", "AI"],
  hrms: ["App", "Internal"],
  island: ["Desktop", "AI"],
};
for (const p of ALL_PROJECTS) p.types = TYPES[p.slug];

export const PROJECTS = ALL_PROJECTS.filter((p) => !HIDDEN_SLUGS.has(p.slug));
export const VISIBLE_PROJECTS = PROJECTS;

export const ALSO_SHIPPED = [
  {
    name: "designdev.net",
    line: "The site of Design&Dev, the design and development studio I run.",
    href: "https://www.designdev.net",
  },
  {
    name: "LDS Live Status",
    line: "A serverless function that publishes designer presence from Figma as JSON.",
    href: "https://github.com/amjadomer96-prog/lds-live-status",
  },
  {
    name: "This portfolio",
    line: "Next.js, Three.js with custom shaders, Motion and Lenis.",
    href: "https://github.com/amjadomer96-prog/shameer-waqar-portfolio-nextjs",
  },
];

// A small copy of each project's poster (440px wide) for the lab's image trail
// An eight second product film per project (scripts/teaser): .webm, .mp4, .webp still
export const teaserOf = (p) => ({ src: `/work/${p.slug}/teaser.mp4`, poster: `/work/${p.slug}/teaser.webp` });

export const thumbOf = (p) => `/work/${p.slug}/thumb.webp`;