import { ArrowUpRight } from "@phosphor-icons/react/ssr";
import { fieldProps } from "@/lib/field";
import { PROJECTS } from "@/lib/projects";
import { FAQ } from "@/lib/profile";
import { EMAIL, GITHUB_URL, LINKEDIN_URL, PHONE, PHONE_HREF, SOURCE_URL } from "@/lib/site";
import Reveal from "@/components/motion/Reveal";
import CopyEmail from "@/components/contact/CopyEmail";
import Magnetic from "@/components/motion/Magnetic";
import Wordmark from "@/components/site/Wordmark";

// the display face, like every other page heading on the site
const H2 = "font-display text-[clamp(1.8rem,3.8vw,3.4rem)] font-extrabold uppercase leading-[0.95] tracking-[-0.01em]";

export function Faq() {
  return (
    <section
      id="faq"
      aria-labelledby="faq-title"
      className="relative border-t border-ink/10 py-28 sm:py-36"
      {...fieldProps({ shape: "wave", anchor: "back", alpha: 0.1 })}
    >
      <div className="wrap grid gap-12 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.6fr)] lg:gap-20">
        <Reveal className="lg:sticky lg:top-24 lg:self-start">
          <p className="label">Questions</p>
          <h2 id="faq-title" className={`mt-4 max-w-[12ch] ${H2}`}>
            Before you get in touch.
          </h2>
          <p className="mt-5 max-w-[30ch] text-[16px] leading-relaxed text-muted">
            Something I haven&apos;t covered?
            <br />
            Ask me directly.
          </p>
          <a href={`mailto:${EMAIL}`} className="btn btn-ghost mt-6">
            Say hello
          </a>
        </Reveal>
        <div className="border-t border-ink/10">
          {FAQ.map((item, i) => (
            <Reveal key={item.q} delay={0.04 * i} className="border-b border-ink/10 py-7">
              <h3 className="text-[1.2rem] font-semibold tracking-[-0.025em]">{item.q}</h3>
              <p className="mt-3 max-w-[62ch] text-[16px] leading-relaxed text-ink/80">{item.a}</p>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}

const CHANNELS = [
  { label: "Email", value: EMAIL, href: `mailto:${EMAIL}` },
  { label: "Phone", value: PHONE, href: PHONE_HREF },
  { label: "LinkedIn", value: "shameer-waqar", href: LINKEDIN_URL, external: true },
  { label: "GitHub", value: "amjadomer96-prog", href: GITHUB_URL, external: true },
];

export function Contact() {
  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="relative border-t border-ink/10 py-28 sm:py-40"
      {...fieldProps({ shape: "monogram", anchor: "right", alpha: 0.85 })}
    >
      <div className="wrap">
        <div className="max-w-[40rem]" data-field-clear="">
          <Reveal>
            <p className="label">Contact</p>
            <h2
              id="contact-title"
              className="mt-4 font-display text-[clamp(2.2rem,5.6vw,4.6rem)] font-extrabold uppercase leading-[0.92] tracking-[-0.01em]"
            >
              Have a project in mind?
            </h2>
            <p className="mt-6 max-w-[46ch] text-[17px] leading-relaxed text-ink/80 sm:text-lg">
              Tell me what you need: a website, an app, an online store, an AI
              tool or software for your team. I&apos;ll reply with questions, a
              plan and a quote. Based in Karachi, working with clients
              everywhere.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Magnetic>
                <a href={`mailto:${EMAIL}`} className="btn btn-primary">
                  Start a project
                </a>
              </Magnetic>
              <CopyEmail email={EMAIL} className="btn btn-ghost" />
            </div>
          </Reveal>

          <ul className="mt-14 border-t border-ink/10">
            {CHANNELS.map((c, i) => (
              <Reveal as="li" key={c.label} delay={0.05 * i} className="border-b border-ink/10">
                <a
                  href={c.href}
                  target={c.external ? "_blank" : undefined}
                  rel={c.external ? "noopener noreferrer" : undefined}
                  className="group flex items-baseline justify-between gap-6 py-4 transition-colors duration-150 hover:text-accent"
                >
                  <span className="label w-20 shrink-0 group-hover:text-accent">{c.label}</span>
                  <span className="min-w-0 flex-1 text-[16px] [overflow-wrap:anywhere]">{c.value}</span>
                  <ArrowUpRight
                    size={15}
                    aria-hidden="true"
                    className="shrink-0 translate-y-0.5 text-muted transition-transform duration-150 ease-snap group-hover:-translate-y-0 group-hover:translate-x-0.5 group-hover:text-accent"
                  />
                </a>
              </Reveal>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const FOOTER_LINK = "flex min-h-11 items-center transition-colors duration-150 hover:text-ink md:min-h-8";

export function Footer() {
  return (
    // the contact cloud fades to a trace here, so it never sits behind the links
    <footer
      className="relative overflow-hidden border-t border-ink/10 pt-12"
      {...fieldProps({ shape: "monogram", anchor: "right", alpha: 0.06 })}
    >
      <div className="wrap grid gap-10 text-[14px] text-muted sm:grid-cols-2 md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-20">
        <div className="sm:col-span-2 md:col-span-1">
          <a href="/" className="inline-flex min-h-11 items-center gap-2 text-[15px] font-semibold tracking-[-0.02em] text-ink md:min-h-8">
            <span className="font-mono text-accent" aria-hidden="true">
              +
            </span>
            Shameer Waqar
          </a>
          <p className="mt-2 max-w-[36ch] leading-relaxed">Full stack developer: websites, apps, AI and business software.</p>
          <p className="mt-1 max-w-[36ch] leading-relaxed">&copy; 2026 Shameer Waqar. Designed and built in Karachi.</p>
        </div>
        <nav aria-label="Case studies">
          <p className="label">Case studies</p>
          <ul className="mt-3">
            {PROJECTS.map((p) => (
              <li key={p.slug}>
                <a href={`/work/${p.slug}`} className={FOOTER_LINK}>
                  {p.name}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <nav aria-label="Elsewhere">
          <p className="label">Elsewhere</p>
          <ul className="mt-3">
            <li>
              <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
                GitHub
              </a>
            </li>
            <li>
              <a href={LINKEDIN_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
                LinkedIn
              </a>
            </li>
            <li>
              <a href={SOURCE_URL} target="_blank" rel="noopener noreferrer" className={FOOTER_LINK}>
                Site source
              </a>
            </li>
          </ul>
        </nav>
      </div>
      <Wordmark />
    </footer>
  );
}
