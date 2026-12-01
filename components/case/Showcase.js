"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import Image from "next/image";
import { PRESET_FOR } from "@/lib/corridor/presets";

const ShowcaseCanvas = dynamic(() => import("./ShowcaseCanvas"), { ssr: false });

// A project's frames in motion, over its poster. The poster is the whole
// picture for reduced motion, no WebGL or a lost context, and until the 3D is
// ready; the canvas only loads once the page is idle.
export default function Showcase({ project, preset, priority = false, className = "" }) {
  const [on, setOn] = useState(false);
  const name = preset ?? PRESET_FOR[project.slug] ?? "gridDive";
  const poster = project.poster ?? project.screens?.[3]?.src ?? project.deck?.[0]?.src;

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    try {
      if (!document.createElement("canvas").getContext("webgl2")) return;
    } catch {
      return;
    }
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    const id = idle(() => setOn(true), { timeout: 1500 });
    return () => cancel(id);
  }, []);

  return (
    <div data-showcase="" className={`absolute inset-0 overflow-hidden bg-bg ${className}`}>
      {poster && (
        <Image
          src={poster}
          alt=""
          fill
          priority={priority}
          sizes="100vw"
          className="object-cover opacity-60"
        />
      )}
      {on && <ShowcaseCanvas slug={project.slug} preset={name} accent={project.accent} onLost={() => setOn(false)} />}
    </div>
  );
}
