"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";

const CorridorCanvas = dynamic(() => import("./CorridorCanvas"), { ssr: false });

// Loads the 3D corridor once the page is idle after loading, so the markup,
// fonts and first paint never wait for three.js. Reduced motion keeps the
// plain page. (The full capability check comes with the view switcher.)
export default function Corridor() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 300));
    const cancel = window.cancelIdleCallback ?? clearTimeout;
    let id;
    const go = () => (id = idle(() => setReady(true), { timeout: 1500 }));
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      if (id) cancel(id);
    };
  }, []);

  return ready ? <CorridorCanvas /> : null;
}
