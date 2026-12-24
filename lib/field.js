export function hexToTriplet(hex) {
  const n = parseInt(hex.slice(1), 16);
  return `${(n >> 16) & 255} ${(n >> 8) & 255} ${n & 255}`;
}

const lum = (rgb) => {
  const [r, g, b] = rgb.map((v) => ((v /= 255) <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((m, n) => n - m);
  return (x + 0.05) / (y + 0.05);
};

// The page colours of the two themes (app/globals.css has the same values).
export const PAPER = [243, 245, 241];
export const PINE = [12, 17, 15];

// A project's colour, moved towards black or white only as far as it must to be
// read as text on that theme's page.
export function readable(hex, on) {
  const c = hexToTriplet(hex).split(" ").map(Number);
  const to = on === PAPER ? 0 : 255;
  for (let k = 0; k <= 1; k += 0.02) {
    const out = c.map((v) => Math.round(v + (to - v) * k));
    if (contrast(out, on) >= 4.7) return out.join(" ");
  }
  return `${to} ${to} ${to}`;
}

// Inline style that gives a section its project's colour in both themes;
// globals.css picks one as --accent.
export const accentVars = (hex) => ({ "--a": readable(hex, PINE), "--a-light": readable(hex, PAPER) });
