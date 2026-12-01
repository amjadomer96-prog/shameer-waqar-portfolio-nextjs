// Which project the corridor is in for a scroll progress of 0..1, and how far
// through it. The end of the scroll stays on the last project.
export function segmentAt(progress, count) {
  const p = Math.min(1, Math.max(0, progress));
  const f = p * count;
  const index = Math.min(count - 1, Math.floor(f));
  return { index, local: f - index };
}
