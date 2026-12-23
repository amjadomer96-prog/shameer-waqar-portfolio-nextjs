/** @type {import('tailwindcss').Config} */
const plugin = require("tailwindcss/plugin");

const token = (name) => `rgb(var(--${name}) / <alpha-value>)`;

module.exports = {
  content: [
    "./app/**/*.{js,jsx}",
    "./components/**/*.{js,jsx}",
    "./lib/**/*.{js,jsx}",
  ],
  theme: {
    extend: {
      // Tokens live in app/globals.css. --accent is overridden per project section.
      colors: {
        bg: token("bg"),
        surface: token("surface"),
        "surface-2": token("surface-2"),
        ink: token("ink"),
        muted: token("muted"),
        accent: token("accent"),
        code: token("code"),
      },
      fontFamily: {
        sans: ["var(--font-geist)", "system-ui", "sans-serif"],
        mono: ["var(--font-geist-mono)", "ui-monospace", "monospace"],
        display: ["var(--font-display)", "var(--font-geist)", "sans-serif"],
      },
      maxWidth: {
        wrap: "1240px",
      },
      // Z-index scale: rail < nav < grain < skip link.
      zIndex: {
        rail: "30",
        nav: "40",
        grain: "50",
        skip: "60",
      },
      transitionTimingFunction: {
        // soft landing for reveals, snappy for controls
        land: "cubic-bezier(0.16, 1, 0.3, 1)",
        snap: "cubic-bezier(0.2, 0, 0, 1)",
      },
    },
  },
  plugins: [
    // "short:" is a phone on its side. Pinned frames switch to two columns there.
    // A variant, not a screen: a raw screen would switch off Tailwind's max-* variants.
    plugin(({ addVariant }) => {
      addVariant("short", "@media (max-height: 500px) and (max-width: 1023px)");
    }),
  ],
};
