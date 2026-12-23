import { HOME_DESCRIPTION, NAME } from "@/lib/seo";

export default function manifest() {
  return {
    name: `${NAME}, full stack developer`,
    short_name: NAME,
    description: HOME_DESCRIPTION,
    start_url: "/",
    display: "browser",
    background_color: "#0C110F",
    theme_color: "#0C110F",
    icons: [
      { src: "/icon.png", sizes: "256x256", type: "image/png" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
