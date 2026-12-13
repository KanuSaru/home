// Reads the notes in content/notes/ when the site is built.
//
// A note is a Markdown file named after its address, plus its language:
//   content/notes/how-dither-moon-draws-the-moon.en.md
//   content/notes/how-dither-moon-draws-the-moon.es.md
// Write one or both. With both, the language switch picks the version.
// Each file starts with front matter:
//   ---
//   title: How dither-moon draws the Moon
//   date: 2026-10-31
//   tags: graphics, astronomy
//   summary: One or two sentences for the list of notes.
//   description: Optional. What search results show, up to 160 characters (default: the summary).
//   series: Optional. The address of a series in content/series.ts; its notes go in date order.
//   ---
// The date is also when the note goes live: a build before it leaves the note out everywhere
// (lists, its own page, the sitemap, the feeds, Learn ML). `npm run dev` shows every note, so
// drafts can be read before they're out. The deploy rebuilds every morning to pick them up.

import fs from "node:fs";
import path from "node:path";
import { parseMarkdown, type Block } from "./markdown";
import { figureKey } from "../content/experiments";

export type NoteVersion = {
  title: string;
  summary: string;
  /** for search results: the front matter's description, or else the summary */
  description: string;
  tags: string[];
  blocks: Block[];
  /** about how long it takes to read */
  minutes: number;
  /** its sections (the ## headings, each with its ### ones), for the contents */
  toc: TocEntry[];
  /** its live figures, as content/experiments.ts names them */
  figures: string[];
};
export type TocEntry = { id: string; text: string; sub?: { id: string; text: string }[] };
export type Note = {
  slug: string;
  date: string; // YYYY-MM-DD
  series?: string;
  versions: { en?: NoteVersion; es?: NoteVersion };
};
/** What lists need: everything except the text. */
export type NoteSummary = Omit<Note, "versions"> & {
  versions: { en?: Omit<NoteVersion, "blocks" | "toc">; es?: Omit<NoteVersion, "blocks" | "toc"> };
};
/** One part of a series, out or not yet. */
export type SeriesPart = { slug: string; date: string; out: boolean; title: { en?: string; es?: string } };

const DIR = path.join(process.cwd(), "content", "notes");

/** Out yet? Dates are compared in UTC; the daily rebuild runs early in the Colombian morning. */
export const isPublished = (date: string, today = new Date().toISOString().slice(0, 10)) =>
  process.env.NODE_ENV === "development" || !date || date <= today;

export function getNotes(dir = DIR): Note[] {
  return readNotes(dir).filter((n) => isPublished(n.date));
}

/** Every note, out or not, newest first. */
function readNotes(dir = DIR): Note[] {
  if (!fs.existsSync(dir)) return [];
  const bySlug = new Map<string, Note>();
  for (const file of fs.readdirSync(dir).sort()) {
    const m = file.match(/^(.+)\.(en|es)\.md$/);
    if (!m) continue;
    const [, slug, lang] = m as unknown as [string, string, "en" | "es"];
    // the address is also the note's comment thread, which leave-a-mark's worker only takes plain and short
    if (!/^[a-z0-9-]{1,90}$/.test(slug)) throw new Error(`${file}: a note's file name is lower-case letters, digits and dashes, up to 90`);
    const { meta, blocks } = parseMarkdown(fs.readFileSync(path.join(dir, file), "utf8"), { lang });
    const note = bySlug.get(slug) ?? { slug, date: "", versions: {} };
    const tags = (meta.tags || "").split(",").map((t) => t.trim()).filter(Boolean);
    note.versions[lang] = { title: meta.title || slug, summary: meta.summary || "", description: meta.description || meta.summary || "", tags, blocks, ...measure(blocks) };
    // the date can be written in either file; the English one wins if they differ
    if (meta.date && (!note.date || lang === "en")) note.date = meta.date;
    if (meta.series && (!note.series || lang === "en")) note.series = meta.series;
    bySlug.set(slug, note);
  }
  return [...bySlug.values()].sort((a, b) => b.date.localeCompare(a.date));
}

/** The notes of a note's series, oldest first, with the ones not out yet (titles and dates only). */
export function getSeries(note: Note, dir = DIR): SeriesPart[] {
  if (!note.series) return [];
  return readNotes(dir)
    .filter((n) => n.series === note.series)
    .reverse()
    .map((n) => ({ slug: n.slug, date: n.date, out: isPublished(n.date), title: { en: n.versions.en?.title, es: n.versions.es?.title } }));
}

const plain = (html: string) =>
  html
    .replace(/<annotation[\s\S]*?<\/annotation>/g, " ") // the LaTeX source KaTeX keeps beside each formula
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z]+;/g, " ");

/** Reading time (about 200 words a minute, and a little for each figure) and the list of sections. */
function measure(blocks: Block[]) {
  let words = 0;
  let figures = 0;
  const keys: string[] = [];
  const toc: TocEntry[] = [];
  for (const b of blocks) {
    if (b.type !== "html") {
      figures++;
      keys.push(figureKey(b.name, b.props));
      continue;
    }
    words += plain(b.html).split(/\s+/).filter(Boolean).length;
    for (const m of b.html.matchAll(/<h([23]) id="([^"]*)">([\s\S]*?)<\/h\1>/g)) {
      const entry = { id: m[2], text: plain(m[3]).replace(/\s+/g, " ").trim() };
      // a ### before the first ## has no section to sit in, so it stands as one
      if (m[1] === "3" && toc.length) (toc[toc.length - 1].sub ??= []).push(entry);
      else toc.push(entry);
    }
  }
  return { minutes: Math.max(1, Math.round(words / 200 + figures * 0.2)), toc, figures: keys };
}

export function getNote(slug: string): Note | undefined {
  return getNotes().find((n) => n.slug === slug);
}

export function summarize(notes: Note[]): NoteSummary[] {
  return notes.map((n) => ({
    ...n,
    versions: Object.fromEntries(
      Object.entries(n.versions).map(([l, v]) => [l, { title: v!.title, summary: v!.summary, description: v!.description, tags: v!.tags, minutes: v!.minutes, figures: v!.figures }]),
    ) as NoteSummary["versions"],
  }));
}
