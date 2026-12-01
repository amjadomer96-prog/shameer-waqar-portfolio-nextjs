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

// Inline script that runs as the page is parsed, before first paint, so a
// remembered view (or ?view=) shows at once instead of the tunnel flashing
// first. It follows chooseView's order; Corridor confirms it after load
// (and still drops to the index when WebGL is missing).
export const EARLY_VIEW_SCRIPT = `try{var m=document.querySelector("main[data-corridor]");if(m){var V=${JSON.stringify(VIEWS)},q=new URLSearchParams(window.location.search).get("view"),s=null;try{s=window.sessionStorage.getItem("corridorView")}catch(e){}var v=window.matchMedia("(prefers-reduced-motion: reduce)").matches?"index":V.indexOf(q)>-1?q:V.indexOf(s)>-1?s:"tunnel";m.dataset.view=v}}catch(e){}`;
