// Learn ML's progress, kept in this browser: { "<id>": true } for every tick.
// Learn ML writes resources, checks and projects; the notes' figures write their experiments
// (content/experiments.ts). Nothing leaves the browser.

export const PROGRESS_KEY = "learn-progress-v1";

export type Done = Record<string, true>;

export function readProgress(): Done {
  try {
    const saved = JSON.parse(localStorage.getItem(PROGRESS_KEY) || "{}");
    return saved && typeof saved === "object" ? saved : {};
  } catch {
    return {};
  }
}

export function writeProgress(next: Done) {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(next));
  } catch {}
}

/** Adds ticks to what's saved, reading it fresh so another tab's ticks aren't lost. */
export function markDone(ids: string[]) {
  const now = readProgress();
  if (ids.every((id) => now[id])) return;
  for (const id of ids) now[id] = true;
  writeProgress(now);
}
