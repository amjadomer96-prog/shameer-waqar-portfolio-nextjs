// The stills that stand in for the opening scene until it runs: the scene
// itself, photographed at its first frame in both themes and both shapes.
// Needs the site running: PLAYWRIGHT=<path> node scripts/intro-stills.mjs [url]
import { createRequire } from "node:module";
import { mkdir } from "node:fs/promises";
import sharp from "sharp";
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? "playwright");
const url = process.argv[2] ?? "http://localhost:3000";
await mkdir("public/images/intro", { recursive: true });
const browser = await chromium.launch({ channel: "chrome", args: ["--use-angle=d3d11", "--enable-gpu", "--ignore-gpu-blocklist"] });
for (const [shape, width, height] of [["wide", 2400, 1000], ["tall", 900, 1500]]) {
  for (const colorScheme of ["dark", "light"]) {
    const page = await browser.newPage({ viewport: { width, height }, colorScheme });
    // hold the first frame, and leave out everything that is not the scene
    await page.addInitScript(() => {
      new MutationObserver(() => document.querySelector(".intro canvas")?.setAttribute("data-hold", "")).observe(document, { childList: true, subtree: true });
    });
    await page.goto(url);
    await page.addStyleTag({ content: ".intro h1, .intro p, .intro picture, .site-bar, .view-switcher, nav, body > :not(div), [class*=z-nav], [class*=z-skip] { visibility: hidden !important }" });
    await page.waitForTimeout(11000);
    const shot = await page.screenshot();
    const info = await sharp(shot).webp({ quality: 74 }).toFile(`public/images/intro/${shape}-${colorScheme}.webp`);
    console.log(shape, colorScheme, Math.round(info.size / 1024), "KB");
    await page.close();
  }
}
await browser.close();
