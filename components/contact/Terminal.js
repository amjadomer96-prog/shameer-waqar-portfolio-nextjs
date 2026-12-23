"use client";

import { useEffect, useRef, useState } from "react";
import { run } from "@/lib/terminal";

// A small working terminal. Everything it does is also a plain link on the
// page, so nobody has to use it.
export default function Terminal({ data }) {
  const [log, setLog] = useState([{ cmd: "help", lines: run("help", data).lines }]);
  const [value, setValue] = useState("");
  const past = useRef([]);
  const at = useRef(0);
  const screen = useRef(null);
  useEffect(() => {
    screen.current.scrollTop = screen.current.scrollHeight;
  }, [log]);

  const submit = (e) => {
    e.preventDefault();
    const out = run(value, data);
    if (value.trim()) past.current.push(value);
    at.current = past.current.length;
    setLog((l) => (out.clear ? [] : [...l, { cmd: value, lines: out.lines }]));
    setValue("");
    if (out.href) window.location.assign(out.href);
  };
  const recall = (e) => {
    const step = { ArrowUp: -1, ArrowDown: 1 }[e.key];
    if (!step) return;
    e.preventDefault();
    at.current = Math.max(0, Math.min(past.current.length, at.current + step));
    setValue(past.current[at.current] ?? "");
  };

  return (
    <div className="browser font-mono text-[14px] leading-relaxed">
      <div className="browser-bar text-[12px] text-muted">
        <span className="flex gap-1.5" aria-hidden="true">
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
          <i className="h-2.5 w-2.5 rounded-full bg-ink/20" />
        </span>
        visitor@shameer
      </div>
      <div ref={screen} data-lenis-prevent="" className="h-[340px] overflow-y-auto p-5">
        <div role="log" aria-label="Terminal output">
          {log.map((l, i) => (
            <div key={i} className="mb-3">
              <p>
                <span className="text-code">~ $</span> {l.cmd}
              </p>
              {l.lines.map((t, n) => (
                <p key={n} className="whitespace-pre-wrap text-ink/75">
                  {t}
                </p>
              ))}
            </div>
          ))}
        </div>
        <form onSubmit={submit} className="flex gap-2">
          <label htmlFor="term" className="text-code">
            ~ $<span className="sr-only"> Type a command, for example help</span>
          </label>
          <input
            id="term"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={recall}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder="type a command"
            className="min-w-0 flex-1 bg-transparent text-[16px] text-ink caret-accent outline-none placeholder:text-muted sm:text-[14px]"
          />
        </form>
      </div>
    </div>
  );
}
