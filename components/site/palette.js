// The command palette's open signal, kept apart from the palette itself so
// buttons can open it without loading it.
export const OPEN_EVENT = "palette:open";
export const openPalette = () => window.dispatchEvent(new Event(OPEN_EVENT));
