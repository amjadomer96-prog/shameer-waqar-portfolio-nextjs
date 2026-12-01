// Amariya, the whole product, chapter by chapter. Facts checked against the
// amariya-receptionist repo (47 passing tests, 2026-11-28) and the live sites.
// Screens show demo businesses and demo data only.

const ch = (f) => `/work/amariya/ch/${f}.webp`;

export const AMARIYA_CHAPTERS = [
  {
    id: "sales-site",
    title: "The sales site",
    lede: "One sales site with a page for each kind of business, each with its own voice guide that visitors can talk or type to.",
    points: [
      "Home: “Pick up every call. Without picking up the phone.”, for hotels, restaurants, clinics and dental practices, with four sample calls that play in turn and three recorded demos.",
      "Hotels & restaurants: “Every call tonight, answered.” The front desk, a restaurant call in Spanish, guest rooms at 2 am, and a missed-call calculator.",
      "Clinics: “The phone is hers. The patient is yours.” Consultations, moving an appointment with a deposit, and clinical questions passed to the nurse.",
      "Dental: “She takes the calls. Your team stays chairside.” Urgent toothache slots, a child's check-up booked in Spanish, moving a cleaning.",
      "The voice guide moves the visitor around the page with its own tools: it jumps to sections, highlights features, estimates the cost of missed calls and fills in the application.",
    ],
    media: [
      { src: ch("sales-home"), alt: "Amariya home page: Pick up every call. Without picking up the phone.", label: "Home" },
      { src: ch("sales-hotels"), alt: "Amariya hotels and restaurants page", label: "Hotels & restaurants" },
      { src: ch("sales-clinics"), alt: "Amariya clinics page", label: "Clinics" },
      { src: ch("sales-dental"), alt: "Amariya dental page", label: "Dental" },
    ],
  },
  {
    id: "demos",
    title: "The receptionist at work",
    lede: "Three demo businesses, each with its own live page, 3D building and receptionist, where visitors book by voice or by text.",
    points: [
      "Harbour House is a hotel: as you scroll, the camera moves from the building at night to the front desk, the restaurant and the rooms.",
      "Northside Clinic and Linden Dental show reception, the waiting room and the consulting room or surgery, each in its own colours.",
      "Amariya is a particle orb that answers to her voice. Tap it to talk, or chat by text with no microphone.",
      "Each business has its own ElevenLabs agent, and bookings are made against real availability in the database. The pages say plainly that they are demonstrations.",
    ],
    media: [
      { video: "/work/amariya/ch-demo/walkthrough.mp4", poster: "/work/amariya/ch-demo/poster.webp", alt: "The Harbour House demo: scrolling from the building into the front desk and restaurant", label: "Harbour House, the hotel demo", wide: true },
      { src: ch("demo-hotel-2"), alt: "Harbour House restaurant scene", label: "Hotel: the restaurant" },
      { src: ch("demo-clinic"), alt: "Northside Clinic demo hero", label: "Clinic" },
      { src: ch("demo-clinic-2"), alt: "Northside Clinic waiting room scene", label: "Clinic: the waiting room" },
      { src: ch("demo-dental"), alt: "Linden Dental demo hero", label: "Dental" },
      { src: ch("demo-dental-2"), alt: "Linden Dental urgent visit scene", label: "Dental: a toothache slot kept free" },
    ],
  },
  {
    id: "widget",
    title: "The widget",
    lede: "Amariya goes onto any business's website with one script tag: a glass dock at the bottom of the page that opens into the conversation.",
    points: [
      "One tag with the business's name; a theme attribute picks the look (hotel, clinic or dental) to match the business.",
      "It lives in a shadow root, so the site's styles and the widget's never touch.",
      "Above the dock, a progress bar follows the booking: hello, dates or service, room or time, your details, booked.",
      "An optional 3D window follows the booking from the street to the desk. The ElevenLabs key never reaches the browser: the server hands out one-time tokens, only to the business's own websites.",
    ],
    code: '<script src="https://amariya-receptionist.vercel.app/widget.js" data-hotel="harbour-house" data-name="Harbour House" defer></script>',
    media: [{ src: ch("widget"), alt: "A plain hotel website with the Amariya widget docked at the bottom", label: "On an ordinary hotel website", wide: true }],
  },
  {
    id: "flow",
    title: "Start to end",
    lede: "What happens between a caller saying hello and the staff seeing the booking.",
    steps: [
      { label: "The caller speaks", detail: "The widget asks the server for a session, then opens a voice call or a text chat with that business's ElevenLabs agent." },
      { label: "The agent listens", detail: "She says she is an AI in her first reply, asks one question at a time and works out real dates. Practice agents never diagnose and send emergencies to emergency care." },
      { label: "She calls her tools", detail: "Webhook tools behind a shared secret: check availability or times, book, find, change, cancel, business info, hand over to staff. Every argument is validated." },
      { label: "Postgres books it", detail: "Booking functions in SQL. A room night is claimed in one update, so it is never sold twice; a change is all or nothing." },
      { label: "Read back, then booked", detail: "She reads the booking back, books only after a clear yes, and gives a reference such as HA-7KQ9M. A confirmation email follows." },
      { label: "Or handed over", detail: "What she can't do goes to the front desk as a hand-over with the caller's request and contact details." },
      { label: "The call is saved", detail: "When the conversation ends, a signed webhook saves the transcript, language, outcome and length, linked to the booking." },
      { label: "Staff see it", detail: "The booking, the transcript and any hand-overs are on the staff dashboard." },
    ],
  },
  {
    id: "dashboard",
    title: "The staff dashboard",
    lede: "A signed-in dashboard where each business sees only its own data; its sections change for a hotel and a practice.",
    points: [
      "Today: arriving, leaving, staying tonight, new bookings and hand-overs waiting; for practices, today's appointments.",
      "Bookings or appointments: upcoming, past and cancelled, searchable, and staff can cancel.",
      "Rates & rooms: a 21-day grid where staff change a night's price or rooms for sale, and Amariya quotes the new figures at once.",
      "Hand-overs and conversations: what guests asked for, and every transcript with its language, length and outcome.",
    ],
    media: [
      { src: ch("dash-hotel-rates"), alt: "The rates and rooms grid in the staff dashboard", label: "Rates & rooms" },
      { src: ch("dash-hotel-bookings"), alt: "Upcoming bookings in the staff dashboard, made by Amariya (test bookings, emails blurred)", label: "Bookings Amariya took" },
    ],
  },
  {
    id: "shipped",
    title: "What shipped",
    lede: "One booking service behind three demo businesses, the sales site and an embeddable widget, live on Vercel.",
    points: [
      "Three kinds of business: a hotel with four room types and weekend rates, a clinic with six services and three practitioners, and a dental practice.",
      "In the caller's language: English first, with nineteen more languages and automatic detection in the agents.",
      "Next.js, React, Postgres on Supabase, zod, the ElevenLabs Conversational AI SDK, and plain JavaScript with WebGL for the widget and the 3D pages.",
      "47 automated tests in 8 files run the real SQL on an in-memory Postgres: bookings, appointments, tools, secrets, sessions, the webhook signature and the dashboard.",
    ],
  },
];
