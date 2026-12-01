"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { OPEN_EVENT } from "./palette";

const CommandPalette = dynamic(() => import("./CommandPalette"), { ssr: false });

// Loads the command palette the first time someone asks for it (Ctrl K, "/",
// or the search and menu buttons), then opens it. Until then it costs nothing.
export default function PaletteLoader() {
  const [want, setWant] = useState(false);
  useEffect(() => {
    if (want) return;
    const go = () => setWant(true);
    const onKey = (e) => {
      const typing = /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName) || e.target.isContentEditable;
      if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") || (e.key === "/" && !typing)) {
        e.preventDefault();
        go();
      }
    };
    window.addEventListener(OPEN_EVENT, go);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener(OPEN_EVENT, go);
      window.removeEventListener("keydown", onKey);
    };
  }, [want]);
  return want ? <CommandPalette openOnMount /> : null;
}
