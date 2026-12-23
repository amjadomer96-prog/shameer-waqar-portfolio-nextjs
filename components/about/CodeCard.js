import { PROJECTS } from "@/lib/projects";

// Who I am, as the file a developer would write. k keyword, f name, s string.
const LINES = [
  [["k", "export const "], ["t", "shameer = {"]],
  [["t", "  role: "], ["s", '"Full Stack Developer"'], ["t", ","]],
  [["t", "  base: "], ["s", '"Karachi, UTC+5"'], ["t", ","]],
  [["t", "  builds: ["]],
  [["s", '    "websites"'], ["t", ", "], ["s", '"mobile apps"'], ["t", ","]],
  [["s", '    "stores"'], ["t", ", "], ["s", '"AI agents"'], ["t", ","]],
  [["s", '    "business software"'], ["t", ","]],
  [["t", "  ],"]],
  [["t", "  projects: "], ["n", String(PROJECTS.length)], ["t", ","]],
  [["t", "  available: "], ["k", "true"], ["t", ","]],
  [["t", "};"]],
  [],
  [["k", "await "], ["f", "shameer"], ["t", "."], ["f", "build"], ["t", "(yourIdea);"]],
];
const INK = { k: "text-accent", f: "text-code", s: "text-[#f3c98b]", n: "text-code", t: "text-ink/85" };

export default function CodeCard() {
  return (
    <figure aria-label="A short summary of Shameer Waqar written as code" className="browser">
      <div className="browser-bar font-mono text-[12px] text-muted">
        <span className="rounded-t-[6px] text-ink">shameer.ts</span>
        <span className="ml-auto inline-flex items-center gap-2">
          <i className="h-2 w-2 rounded-full bg-code" aria-hidden="true" />
          no errors
        </span>
      </div>
      <pre className="overflow-x-auto p-5 font-mono text-[clamp(12px,1.05vw,15px)] leading-[1.85] sm:p-7">
        <code>
          {LINES.map((line, i) => (
            <span key={i} className="code-line block" style={{ "--i": i }}>
              <span aria-hidden="true" className="mr-5 inline-block w-5 select-none text-right text-muted">
                {i + 1}
              </span>
              {line.map(([kind, text], n) => (
                <span key={n} className={INK[kind]}>
                  {text}
                </span>
              ))}
            </span>
          ))}
        </code>
      </pre>
    </figure>
  );
}
