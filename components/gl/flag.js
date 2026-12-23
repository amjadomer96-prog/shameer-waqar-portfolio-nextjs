// A scene in front of the corridor says on <html> how much of it can be seen:
// "covers" (nothing: the corridor stops drawing), "opens" (some), or null.
export const flagger = (name) => {
  let was = null;
  return (v) => {
    if (v === was) return;
    was = v;
    if (v) document.documentElement.dataset[name] = v;
    else delete document.documentElement.dataset[name];
  };
};
