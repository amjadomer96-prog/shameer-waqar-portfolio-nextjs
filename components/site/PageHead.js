// Long words need room: size the title by its longest word so it never runs off a
// phone screen ("DEVELOPMENT" needs much less than "LAB").
const titleSize = (t) => {
  const longest = Math.max(...t.split(/\s+/).map((w) => w.length));
  return `clamp(2.4rem, ${Math.min(6, 96 / longest).toFixed(2)}vw, 5.4rem)`;
};

// The top of an inner page: a small label, the title in the display face and
// a short lede. The title is the page's h1.
export default function PageHead({ label, title, lede, children }) {
  return (
    <header className="mx-auto w-full max-w-[1480px] px-[clamp(16px,3vw,40px)] pb-14 pt-36 sm:pt-44">
      {label && <p className="label">{label}</p>}
      <h1 style={{ fontSize: titleSize(title) }} className="title-in mt-5 max-w-[16ch] font-display tracking-[-0.03em] font-semibold leading-[1.02]">
        {title}
      </h1>
      {lede && <p className="rise mt-6 max-w-[56ch] text-[clamp(1.05rem,1.6vw,1.3rem)] leading-relaxed text-ink/80">{lede}</p>}
      {children}
    </header>
  );
}
