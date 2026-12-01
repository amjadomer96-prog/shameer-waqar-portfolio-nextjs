// Runs `fn` once, on the visitor's first move, scroll, touch or key, or after
// `fallback` ms, whichever comes first, then in idle time. Heavy 3D waits for
// this so first load is all the page's own content. Returns a cancel function.
// Once the visitor has engaged, anything that asks later (a preset picked in
// the Lab, the next-project tunnel scrolled into view) starts straight away.
let engaged = false;

export function whenEngaged(fn, fallback = 5000) {
  const events = ["pointermove", "pointerdown", "wheel", "scroll", "touchstart", "keydown"];
  const idle = window.requestIdleCallback ?? ((cb) => setTimeout(cb, 200));
  const cancelIdle = window.cancelIdleCallback ?? clearTimeout;
  let idleId;
  let done = false;
  const go = () => {
    if (done) return;
    done = true;
    engaged = true;
    events.forEach((e) => window.removeEventListener(e, go));
    clearTimeout(timer);
    idleId = idle(fn, { timeout: 800 });
  };
  if (engaged) {
    idleId = idle(fn, { timeout: 800 });
    return () => cancelIdle(idleId);
  }
  events.forEach((e) => window.addEventListener(e, go, { passive: true, once: true }));
  const timer = setTimeout(go, fallback);
  return () => {
    done = true;
    events.forEach((e) => window.removeEventListener(e, go));
    clearTimeout(timer);
    if (idleId) cancelIdle(idleId);
  };
}
