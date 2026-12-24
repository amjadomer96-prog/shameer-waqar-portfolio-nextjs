import { useSyncExternalStore } from "react";

// The site follows the device's light or dark setting (prefers-color-scheme).
// CSS does it with tokens; the 3D scenes ask here and are rebuilt on a change.
const query = () => window.matchMedia("(prefers-color-scheme: light)");
export const isLight = () => query().matches;
export const pageColour = () => (isLight() ? "#f3f5f1" : "#0c110f");

const subscribe = (f) => {
  const q = query();
  q.addEventListener("change", f);
  return () => q.removeEventListener("change", f);
};
export const useLight = () => useSyncExternalStore(subscribe, isLight, () => false);
