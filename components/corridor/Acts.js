"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight } from "@phosphor-icons/react";
import { useLight } from "@/lib/scheme";
import { whenEngaged } from "@/lib/whenEngaged";

const SCENES = { finish: () => import("@/components/gl/finish"), world: () => import("@/components/gl/world") };
const BIG = "font-display text-[clamp(2.2rem,5vw,4.8rem)] font-semibold leading-[1.02] tracking-[-0.03em]";

// One pinned scene of the story (docs/story-script.md): a canvas and the words
// over it. Without scripts, motion or WebGL it is an ordinary section.
function Act({ scene, long, label, children, labels }) {
  const section = useRef(null);
  const canvas = useRef(null);
  const [live, setLive] = useState(false);
  const [flat, setFlat] = useState(false);
  const light = useLight();
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let stop;
    let cancel;
    let gone = false;
    const begin = async () => {
      try {
        const { default: start } = await SCENES[scene]();
        if (gone) return;
        stop = start(canvas.current, { section: section.current });
        setLive(true);
      } catch (e) {
        console.warn(e);
        if (!gone) setFlat(true); // no WebGL
      }
    };
    // built two screens before it is needed
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        cancel = whenEngaged(begin, 1500);
      },
      { rootMargin: "250% 0px" }
    );
    io.observe(section.current);
    return () => {
      gone = true;
      io.disconnect();
      cancel?.();
      stop?.();
      setLive(false);
    };
  }, [scene, light]);
  return (
    <section ref={section} aria-label={label} data-nosplit="" style={{ "--long": long }} className={`act pointer-events-none relative ${flat ? "flat" : ""}`}>
      <div className="act-stage relative isolate py-28">
        <div aria-hidden="true" className={`absolute inset-0 -z-10 bg-bg transition-opacity duration-500 ${live ? "opacity-0" : ""}`} />
        <canvas key={light} ref={canvas} aria-hidden="true" className={`absolute inset-0 -z-10 block h-full w-full motion-reduce:hidden ${flat ? "hidden" : ""}`} />
        {labels}
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-[52%] bg-gradient-to-t from-bg via-bg/80 to-transparent lg:hidden" />
        <div className="act-words px-[var(--edge)]">{children}</div>
      </div>
    </section>
  );
}

function Beat({ from, to, title, children, pic, big, className = "" }) {
  const H = big ? "h2" : "h3";
  return (
    <div data-pic={pic ? "" : undefined} className={`beat max-w-[min(34rem,calc(100vw-32px))] ${className}`} style={{ "--from": from, "--to": to }}>
      <H className={BIG}>{title}</H>
      {children && <p className="mt-5 max-w-[34ch] text-[17px] leading-relaxed text-ink/90">{children}</p>}
      {pic && <Image src={pic[0]} alt={pic[1]} width={pic[2]} height={pic[3]} className="beat-pic mt-8 h-auto max-h-[70svh] w-auto max-w-full rounded-xl" />}
    </div>
  );
}

// Back out of the screen: the finished work, on the machines it runs on.
export function Finish() {
  return (
    <Act scene="finish" long="560svh" label="What the projects become">
      <Beat big from={0.1} to={0.24} title="Then it leaves my laptop" />
      <Beat from={0.27} to={0.42} title="Websites and online stores" pic={["/work/krave/poster.webp", "The KRAVE cookie site", 1440, 900]}>
        KRAVE, a cookie brand, shows its menu and takes orders on a site I designed and built.
      </Beat>
      <Beat from={0.47} to={0.61} title="Mobile apps" pic={["/images/shot-quran.jpg", "The Quran screen of the SafaLife app", 520, 924]}>
        SafaLife is a habit app. I built the Flutter app and the API behind it.
      </Beat>
      <Beat from={0.66} to={0.8} title="Business software" pic={["/work/hrms/poster.webp", "The LDS HRMS dashboard with demo data", 1440, 900]}>
        LDS HRMS runs a studio&apos;s attendance, leave, payroll and accounts.
      </Beat>
      <Beat from={0.86} to={2} title="One developer for all of it">
        Design, front end, back end, 3D and AI tools.
        <Link href="/services" className="pointer-events-auto mt-6 flex h-11 w-fit items-center gap-2 rounded-full bg-ink px-5 text-[15px] text-bg transition-colors duration-150 hover:bg-accent">
          See every service
          <ArrowUpRight size={15} aria-hidden="true" />
        </Link>
      </Beat>
    </Act>
  );
}

const PLACES = ["Karachi", "UK", "Europe", "USA", "Canada", "Australia"];

export function World() {
  return (
    <Act
      scene="world"
      long="340svh"
      label="Where the work goes"
      labels={PLACES.map((p) => (
        <span key={p} data-place={p} aria-hidden="true" className="absolute left-0 top-0 whitespace-nowrap rounded-full bg-bg/85 px-3 py-1 text-[14px] text-ink opacity-0">
          {p}
        </span>
      ))}
    >
      <Beat big from={0.02} to={2} title="From a desk in Karachi">
        To clients in the USA, the UK, Europe, Canada and Australia. Wherever you are, you talk to the person who builds it.
      </Beat>
    </Act>
  );
}
