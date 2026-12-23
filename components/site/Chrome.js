"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { List, MagnifyingGlass } from "@phosphor-icons/react";
import { EMAIL } from "@/lib/site";
import { karachiTime } from "@/lib/clock";
import { openPalette } from "./palette";

// Pages first; the home page's own places are anchors.
const LINKS = [
  { href: "/work", label: "Work", match: (p) => p === "/" || p.startsWith("/work") || p.startsWith("/archive") },
  { href: "/services", label: "Services", match: (p) => p.startsWith("/services") },
  { href: "/lab", label: "Lab", match: (p) => p.startsWith("/lab") },
  { href: "/process", label: "Process", match: (p) => p.startsWith("/process") },
  { href: "/about", label: "About", match: (p) => p.startsWith("/about") },
  { href: "/contact", label: "Contact", match: (p) => p.startsWith("/contact") },
];

// The live time in Karachi. Empty on the server so the markup matches.
function Clock() {
  const [now, setNow] = useState(null);
  useEffect(() => {
    const tick = () => setNow(karachiTime(new Date()));
    tick();
    const id = setInterval(tick, 30_000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">
      Karachi <span className="tabular-nums text-ink">{now ?? "--:--"}</span>
      <span className="mx-2 text-ink/25" aria-hidden="true">
        /
      </span>
      <span className="inline-flex items-center gap-1.5">
        <span className="h-1.5 w-1.5 rounded-full bg-[#7fe0b0]" aria-hidden="true" />
        Available for work
      </span>
    </span>
  );
}

// The site's chrome on every page: wordmark, a floating pill of pages, the
// Karachi clock, search and a way to say hello.
export default function Chrome() {
  const path = usePathname() ?? "/";
  return (
    <header className="site-bar pointer-events-none fixed inset-x-0 top-0 z-nav">
      {/* a soft shade under the bar, so it reads over bright work */}
      {path !== "/process" && (
        <div aria-hidden="true" className="absolute inset-x-0 top-0 -z-10 h-32 bg-gradient-to-b from-bg via-bg/70 to-transparent" />
      )}
      <div className="mx-auto flex h-16 max-w-[1480px] items-center justify-between gap-3 px-[clamp(16px,3vw,40px)]">
        <a
          href="/"
          className="pointer-events-auto -ml-2 flex h-11 items-center gap-2 whitespace-nowrap px-2 font-display tracking-[-0.035em] text-[13px] font-semibold tracking-[0.02em]"
        >
          <span className="text-accent" aria-hidden="true">
            +
          </span>
          Shameer Waqar
        </a>

        <nav
          aria-label="Pages"
          className="pointer-events-auto hidden items-center gap-0.5 rounded-full border border-ink/10 bg-bg/70 p-1 backdrop-blur-md md:flex"
        >
          {LINKS.map((l) => {
            const on = l.match(path);
            return (
              <a
                key={l.label}
                href={l.href}
                aria-current={on ? "page" : undefined}
                className={`flex h-9 items-center rounded-full px-4 text-[13px] transition-colors duration-150 ${
                  on ? "bg-ink text-bg" : "text-muted hover:text-ink"
                }`}
              >
                {l.label}
              </a>
            );
          })}
        </nav>

        <div className="pointer-events-auto flex items-center gap-2">
          <span className="mr-2 hidden lg:inline">
            <Clock />
          </span>
          <button
            type="button"
            onClick={openPalette}
            aria-label="Search"
            className="hidden h-9 w-9 place-items-center rounded-full border border-ink/10 bg-bg/70 text-muted backdrop-blur-md transition-colors duration-150 hover:text-ink md:grid"
          >
            <MagnifyingGlass size={15} aria-hidden="true" />
          </button>
          <a href={`mailto:${EMAIL}`} className="btn btn-primary btn-sm rounded-full max-sm:hidden">
            Say hello
          </a>
          <button
            type="button"
            onClick={openPalette}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-ink/10 bg-bg/70 px-3 text-sm font-medium text-ink backdrop-blur-md md:hidden"
          >
            <List size={18} aria-hidden="true" />
            Menu
          </button>
        </div>
      </div>
    </header>
  );
}
