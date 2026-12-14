"use client";

// The reader's choices on a note: its theme (dark, paper or light) and the font of its text.
// They're kept in localStorage and set on <html data-theme data-font>, which globals.css
// applies only on a note's page. layout.tsx sets them before the first paint (lib/reader-script.ts).
import { useSyncExternalStore } from "react";
import { READER_KEY as KEY } from "@/lib/reader-script";

export type Theme = "dark" | "paper" | "light";
export type Font = "sans" | "serif" | "mono";
export type Reader = { theme: Theme; font: Font };


function read(): Reader {
  const d = document.documentElement.dataset;
  return { theme: d.theme === "paper" || d.theme === "light" ? d.theme : "dark", font: d.font === "serif" || d.font === "mono" ? d.font : "sans" };
}

export function setReader(next: Partial<Reader>) {
  const r = { ...read(), ...next };
  const d = document.documentElement;
  if (r.theme === "dark") delete d.dataset.theme;
  else d.dataset.theme = r.theme;
  if (r.font === "sans") delete d.dataset.font;
  else d.dataset.font = r.font;
  try {
    localStorage.setItem(KEY, JSON.stringify(r));
  } catch {
    /* private mode: it lasts until the page is left */
  }
}

function subscribe(fn: () => void) {
  const mo = new MutationObserver(fn);
  mo.observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "data-font"] });
  return () => mo.disconnect();
}

let last: Reader = { theme: "dark", font: "sans" };
function snapshot() {
  const r = read();
  if (r.theme !== last.theme || r.font !== last.font) last = r;
  return last;
}
const SERVER: Reader = { theme: "dark", font: "sans" };

/** The current choices; canvases that read colors from CSS redraw when the theme changes. */
export function useReader(): Reader {
  return useSyncExternalStore(subscribe, snapshot, () => SERVER);
}
