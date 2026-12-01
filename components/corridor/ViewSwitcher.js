"use client";

import { useRef } from "react";

const OPTIONS = [
  { id: "tunnel", label: "Tunnel" },
  { id: "sphere", label: "Sphere" },
  { id: "spiral", label: "Spiral" },
  { id: "index", label: "Index" },
];

// The four ways to see the same work. A radio group: arrow keys move and
// select, like any native one. When 3D can't run, only Index is offered.
export default function ViewSwitcher({ view, onChange, note }) {
  const group = useRef(null);
  const enabled = note ? OPTIONS.filter((o) => o.id === "index") : OPTIONS;

  const onKeyDown = (e) => {
    const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
    if (!step) return;
    e.preventDefault();
    const at = enabled.findIndex((o) => o.id === view);
    const next = enabled[(at + step + enabled.length) % enabled.length];
    onChange(next.id);
    group.current?.querySelector(`[data-view="${next.id}"]`)?.focus();
  };

  return (
    <div className="fixed bottom-5 right-[clamp(16px,3vw,40px)] z-nav flex flex-col items-end gap-2">
      {note && (
        <p className="rounded-full bg-bg/80 px-3 py-1.5 font-mono text-[11px] uppercase tracking-[0.12em] text-muted backdrop-blur-md">
          {note}
        </p>
      )}
      <div
        ref={group}
        role="radiogroup"
        aria-label="How to view the work"
        onKeyDown={onKeyDown}
        className="flex items-center gap-0.5 rounded-full border border-ink/10 bg-bg/75 p-1 backdrop-blur-md"
      >
        {enabled.map((o) => {
          const on = o.id === view;
          return (
            <button
              key={o.id}
              type="button"
              role="radio"
              aria-checked={on}
              tabIndex={on ? 0 : -1}
              data-view={o.id}
              onClick={() => onChange(o.id)}
              className={`h-9 rounded-full px-3.5 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors duration-150 ${
                on ? "bg-ink text-bg" : "text-muted hover:text-ink"
              }`}
            >
              {o.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
