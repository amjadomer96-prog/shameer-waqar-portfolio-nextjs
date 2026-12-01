export const VIEWS = ["tunnel", "sphere", "spiral", "index"];

// The view to open with. Safety first: reduced motion or no WebGL always gets
// the plain index. A view asked for in the URL wins next (so ?view=tunnel can
// force the corridor on a slow machine), then a slow device falls back to the
// index, then the visitor's last choice this session, then the corridor.
export function chooseView({ reduce, webgl, slowFps, query, stored }) {
  if (reduce || !webgl) return "index";
  if (VIEWS.includes(query)) return query;
  if (slowFps) return "index";
  if (VIEWS.includes(stored)) return stored;
  return "tunnel";
}
