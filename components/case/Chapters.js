import Image from "next/image";
import AutoVideo from "@/components/showcase/AutoVideo";

// A product case study told in chapters: each one a heading, a short lede,
// the facts, then the screens. Used for Amariya.

// Panchang is wide; size each heading by its longest word so words never split
const headSize = (t) => {
  const longest = Math.max(...t.split(/\s+/).map((w) => w.length));
  return `clamp(1.3rem, ${Math.min(3.1, 30 / longest).toFixed(2)}vw, 2.9rem)`;
};

const LABEL = "font-mono text-[11px] uppercase tracking-[0.16em] text-muted";

function Media({ m, first }) {
  return (
    <figure className={m.wide ? "md:col-span-2" : ""}>
      <div className="overflow-hidden rounded-[14px] bg-surface ring-1 ring-ink/10">
        {m.video ? (
          <AutoVideo src={m.video} poster={m.poster} label={m.alt} />
        ) : (
          <Image
            src={m.src}
            alt={m.alt}
            width={1440}
            height={900}
            sizes={m.wide ? "(min-width: 1240px) 1200px, 100vw" : "(min-width: 768px) 600px, 100vw"}
            loading={first ? "eager" : "lazy"}
            className="block h-auto w-full"
          />
        )}
      </div>
      <figcaption className={`mt-3 ${LABEL}`}>{m.label}</figcaption>
    </figure>
  );
}

// The call, start to end, as a numbered line of steps.
function Flow({ steps }) {
  return (
    <ol className="relative mt-12 grid gap-px overflow-hidden rounded-[14px] bg-ink/10 ring-1 ring-ink/10 sm:grid-cols-2 lg:grid-cols-4">
      {steps.map((s, i) => (
        <li key={s.label} className="relative bg-bg p-6">
          <span className="font-display text-[13px] font-extrabold text-accent">{String(i + 1).padStart(2, "0")}</span>
          <h3 className="mt-3 text-[17px] font-semibold tracking-[-0.02em]">{s.label}</h3>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">{s.detail}</p>
          {i < steps.length - 1 && (
            <span aria-hidden="true" className="absolute right-4 top-6 text-ink/25">
              →
            </span>
          )}
        </li>
      ))}
    </ol>
  );
}

export default function Chapters({ chapters }) {
  return chapters.map((c, n) => (
    <section key={c.id} id={c.id} aria-labelledby={`${c.id}-title`} className="border-t border-ink/10 py-20 sm:py-28">
      <div className="wrap">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-16">
          <div>
            <p className={LABEL}>
              Chapter {String(n + 1).padStart(2, "0")} / {String(chapters.length).padStart(2, "0")}
            </p>
            <h2 id={`${c.id}-title`} style={{ fontSize: headSize(c.title) }} className="mt-4 font-display font-extrabold uppercase leading-[0.95] tracking-[-0.01em]">
              {c.title}
            </h2>
            <p className="mt-5 max-w-[46ch] text-[18px] leading-relaxed text-ink/85">{c.lede}</p>
          </div>
          {c.points && (
            <ul className="space-y-4 self-end">
              {c.points.map((pt) => (
                <li key={pt} className="flex gap-3 text-[15px] leading-relaxed text-ink/80">
                  <span aria-hidden="true" className="font-mono text-accent">
                    +
                  </span>
                  <span>{pt}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
        {c.code && (
          <pre className="mt-10 overflow-x-auto rounded-[12px] bg-surface p-5 font-mono text-[13px] leading-relaxed text-ink/85 ring-1 ring-ink/10">
            <code>{c.code}</code>
          </pre>
        )}
        {c.steps && <Flow steps={c.steps} />}
        {c.media && (
          <div className="mt-12 grid gap-8 md:grid-cols-2">
            {c.media.map((m, i) => (
              <Media key={m.src ?? m.video} m={m} first={n === 0 && i === 0} />
            ))}
          </div>
        )}
      </div>
    </section>
  ));
}
