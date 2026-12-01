// The top of an inner page: a small label, the title in the display face and
// a short lede. The title is the page's h1.
export default function PageHead({ label, title, lede, children }) {
  return (
    <header className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-14 pt-36 sm:pt-44">
      <p className="label">{label}</p>
      <h1 className="mt-5 max-w-[16ch] font-display text-[clamp(2.4rem,7vw,6.4rem)] font-extrabold uppercase leading-[0.9] tracking-[-0.02em]">
        {title}
      </h1>
      {lede && <p className="rise mt-6 max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed text-ink/80">{lede}</p>}
      {children}
    </header>
  );
}
