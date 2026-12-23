"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

// Section headings rise line by line out of a mask as they come into view, on
// every page. GSAP splits them after the fonts are in; the whole heading stays
// the accessible name. Anything inside [data-nosplit] animates itself.
export default function TextMotion() {
  const path = usePathname();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let ctx;
    let gone = false;
    (async () => {
      const [{ default: gsap }, { ScrollTrigger }, { SplitText }] = await Promise.all([import("gsap"), import("gsap/ScrollTrigger"), import("gsap/SplitText"), document.fonts.ready]);
      if (gone) return;
      gsap.registerPlugin(ScrollTrigger, SplitText);
      ctx = gsap.context(() => {
        document.querySelectorAll("main h2.font-display").forEach((h) => {
          // already on screen, or handled elsewhere: leave it alone
          if (h.closest("[data-nosplit]") || h.classList.contains("sr-only") || h.getBoundingClientRect().top < window.innerHeight) return;
          SplitText.create(h, {
            type: "lines",
            mask: "lines",
            autoSplit: true,
            linesClass: "split-line",
            onSplit: (s) => gsap.from(s.lines, { yPercent: 110, duration: 0.95, ease: "power4.out", stagger: 0.09, scrollTrigger: { trigger: h, start: "top 88%", once: true } }),
          });
        });
      });
    })();
    return () => {
      gone = true;
      ctx?.revert();
    };
  }, [path]);
  return null;
}
