// Who I am, as a developer would write it: a small card that overlaps the
// photo. k keyword, f name, s string.
const LINES = [
  [["k", "const "], ["t", "shameer = {"]],
  [["t", "  role: "], ["s", '"Full Stack Developer"'], ["t", ","]],
  [["t", "  available: "], ["k", "true"], ["t", ","]],
  [["t", "};"]],
  [["k", "await "], ["f", "shameer"], ["t", "."], ["f", "build"], ["t", "(yourIdea);"]],
];
const INK = { k: "text-accent", f: "text-code", s: "text-[rgb(var(--string))]", t: "text-ink/85" };

export default function CodeCard({ className = "" }) {
  return (
    <pre aria-label="Shameer Waqar, full stack developer, is available for new projects" role="img" className={`browser overflow-hidden p-4 font-mono text-[12px] leading-[1.75] sm:p-5 sm:text-[13px] ${className}`}>
      <code>
        {LINES.map((line, i) => (
          <span key={i} className="code-line block" style={{ "--i": i + 5 }}>
            {line.map(([kind, text], n) => (
              <span key={n} className={INK[kind]}>
                {text}
              </span>
            ))}
          </span>
        ))}
      </code>
    </pre>
  );
}
