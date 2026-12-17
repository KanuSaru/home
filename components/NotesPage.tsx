"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { Note, NoteSummary, NoteVersion, SeriesPart, TocEntry } from "@/lib/notes";
import type { Glossary } from "@/lib/glossary";
import { notesText } from "@/content/site";
import { series as allSeries } from "@/content/series";
import { useLang, useT } from "@/lib/i18n";
import { NoteLink, PageLink } from "@/lib/route";
import { NoteFigure } from "@/components/NoteFigures";
import { NoteComments } from "@/components/NoteComments";
import { setReader, useReader, type Font, type Theme } from "@/lib/reader";

type Lang = "en" | "es";

const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

export function formatNoteDate(date: string, lang: Lang) {
  const [y, m, d] = date.split("-").map(Number);
  if (!y) return date;
  return new Intl.DateTimeFormat(lang === "es" ? "es-CO" : "en-US", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(Date.UTC(y, (m || 1) - 1, d || 1)));
}

/** The version in the current language, or the other one with a flag saying so. */
function pick<V>(versions: { en?: V; es?: V }, lang: Lang): { v: V; other: boolean } {
  const own = versions[lang];
  if (own) return { v: own, other: false };
  return { v: (versions.en ?? versions.es)!, other: true };
}

/** A list of notes: used on the Notes page and, shortened, on the home page. */
export function NotesList({
  notes,
  compact = false,
  extra,
}: {
  notes: NoteSummary[];
  compact?: boolean;
  /** anything to show after a note's title, such as Learn ML's count of its experiments */
  extra?: (n: NoteSummary) => React.ReactNode;
}) {
  const { lang } = useLang();
  const t = useT();
  if (!notes.length) return <p className="empty">{t(notesText.empty)}</p>;
  return (
    <ul className={`note-list ${compact ? "is-compact" : ""}`}>
      {notes.map((n) => {
        const { v, other } = pick(n.versions, lang);
        return (
          <li key={n.slug}>
            <time dateTime={n.date}>{formatNoteDate(n.date, lang)}</time>
            <NoteLink slug={n.slug} className="note-list-title">
              {v.title}
            </NoteLink>
            {other && <span className="tag">{t(notesText.onlyTag)}</span>}
            {extra?.(n)}
            {!compact && v.summary && <p className="note-list-summary">{v.summary}</p>}
            {!compact && v.tags.length > 0 && (
              <p className="note-tags">
                {v.tags.map((tag) => (
                  <span key={tag} className="tag">
                    {tag}
                  </span>
                ))}
              </p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

export function NotesPage({ notes }: { notes: NoteSummary[] }) {
  const t = useT();
  const { lang } = useLang();
  return (
    <>
      <header className="page-head">
        <h1>{t(notesText.title)}</h1>
        <p>{t(notesText.lede)}</p>
        <p className="rss">
          <a href={`${BASE}/${lang === "es" ? "feed.es.xml" : "feed.xml"}`}>{t(notesText.rss)}</a>
          <span>{t(notesText.rssHint)}</span>
        </p>
      </header>
      <section className="panel">
        <NotesList notes={notes} />
      </section>
    </>
  );
}

const escHtml = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** A term from Learn ML, with its definition in a card that opens on hover, focus or tap. */
function withTerms(html: string, glossary: Glossary, lang: Lang, more: (module: string) => string, uid: string) {
  let n = 0;
  return html.replace(/<span class="term-ref" data-term="([^"]+)">([\s\S]*?)<!--\/term--><\/span>/g, (all, key: string, label: string) => {
    const g = glossary[key];
    if (!g) return label;
    const id = `term-${uid}-${n++}`;
    const href = `${BASE}${lang === "es" ? "/es" : ""}/learn/#${g.anchor}`;
    return (
      `<span class="term" tabindex="0" aria-describedby="${id}">${label}` +
      `<span class="term-pop"><strong>${escHtml(g.term[lang])}</strong> <span id="${id}">${escHtml(g.def[lang])}</span>` +
      `<a href="${href}" target="_blank" rel="noopener">${escHtml(more(g.module[lang]))}</a></span></span>`
    );
  });
}

/** A "#" after each heading, so a section can be linked to on its own. It sits beside the
 * heading, not inside it, so a screen reader's list of headings doesn't read it. */
function withAnchors(html: string, label: string) {
  return html.replace(/<(h[23]) id="([^"]+)">([\s\S]*?)<\/\1>/g, (all, h: string, id: string, text: string) => {
    // the text is already escaped HTML, so without its tags it can go in an attribute
    const name = `${escHtml(label)}: ${text.replace(/<[^>]*>/g, "").trim()}`;
    return `<div class="heading">${all}<a class="anchor" href="#${id}" aria-label="${name}">#</a></div>`;
  });
}

/** The note's sections, with the one being read marked. */
function TocList({ toc, here, id }: { toc: TocEntry[]; here: string; id?: string }) {
  const item = (h: { id: string; text: string }) => (
    <a href={`#${h.id}`} aria-current={h.id === here ? "location" : undefined}>
      {h.text}
    </a>
  );
  return (
    <ul id={id}>
      {toc.map((h) => (
        <li key={h.id}>
          {item(h)}
          {h.sub && (
            <ul>
              {h.sub.map((s) => (
                <li key={s.id}>{item(s)}</li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}

/** Where this note sits in its series: a line under the title, and every part at the end. */
function SeriesLine({ parts, slug, name }: { parts: SeriesPart[]; slug: string; name: string }) {
  const t = useT();
  const at = parts.findIndex((p) => p.slug === slug);
  return (
    <p className="note-series">
      {t(notesText.seriesPart, { n: at + 1, m: parts.length })}{" "}
      <a href="#note-series">{t(allSeries[name]?.title ?? { en: name, es: name })}</a>
    </p>
  );
}

function SeriesNav({ parts, slug, name }: { parts: SeriesPart[]; slug: string; name: string }) {
  const { lang } = useLang();
  const t = useT();
  const at = parts.findIndex((p) => p.slug === slug);
  const title = (p: SeriesPart) => p.title[lang] ?? p.title.en ?? p.title.es ?? p.slug;
  const prev = parts[at - 1];
  const next = parts[at + 1];
  const link = (p: SeriesPart, back: boolean) => (
    <p className={back ? "is-prev" : "is-next"}>
      <span className="widget-title">
        {back && <span className="arrow" aria-hidden="true">←</span>}
        {t(back ? notesText.seriesPrev : notesText.seriesNext)} · {t(notesText.seriesStep, { n: parts.indexOf(p) + 1 })}
        {!back && <span className="arrow" aria-hidden="true">→</span>}
      </span>
      {p.out ? <NoteLink slug={p.slug}>{title(p)}</NoteLink> : <span>{title(p)}</span>}
      {!p.out && <span className="muted">{t(notesText.seriesSoon, { date: formatNoteDate(p.date, lang) })}</span>}
    </p>
  );
  return (
    <nav className="note-series-nav" id="note-series" aria-label={t(allSeries[name]?.title ?? notesText.seriesAll)}>
      <p className="widget-title">
        {t(notesText.seriesAll)}: {t(allSeries[name]?.title ?? { en: name, es: name })}
      </p>
      <ol>
        {parts.map((p) => (
          <li key={p.slug} className={p.slug === slug ? "is-here" : p.out ? "" : "is-soon"} aria-current={p.slug === slug ? "page" : undefined}>
            {p.slug === slug ? (
              <span>
                {title(p)} <span className="muted">· {t(notesText.seriesHere)}</span>
              </span>
            ) : p.out ? (
              <NoteLink slug={p.slug}>{title(p)}</NoteLink>
            ) : (
              <span>
                {title(p)} <span className="muted">· {t(notesText.seriesSoon, { date: formatNoteDate(p.date, lang) })}</span>
              </span>
            )}
          </li>
        ))}
      </ol>
      <div className="note-series-step">
        {prev && link(prev, true)}
        {next && link(next, false)}
      </div>
    </nav>
  );
}

const THEMES: Theme[] = ["dark", "paper", "light"];

/** ◑, as on most sites: one icon for the switch, whatever the theme. */
function ThemeIcon() {
  return (
    <svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" fill="none" stroke="currentColor" strokeWidth="1.5" />
      <path d="M8 1.75a6.25 6.25 0 0 1 0 12.5z" fill="currentColor" />
    </svg>
  );
}

const FONTS: Font[] = ["sans", "serif", "mono"];
const after = <V,>(list: V[], v: V) => list[(list.indexOf(v) + 1) % list.length];

/** The reader's font and theme, in the masthead (the menu on phones) while a note is open; kept for every note.
    Each button names what's on and moves to the next one. */
function ReaderControls() {
  const t = useT();
  const r = useReader();
  const nextFont = after(FONTS, r.font);
  const nextTheme = after(THEMES, r.theme);
  const fontLabel = t(notesText.font, { now: t(notesText[r.font]), next: t(notesText[nextFont]) });
  const themeLabel = t(notesText.theme, { now: t(notesText[r.theme]), next: t(notesText[nextTheme]) });
  return (
    <div className="reader" role="group" aria-label={t(notesText.reader)}>
      <button type="button" className="reader-font" aria-label={fontLabel} title={fontLabel} onClick={() => setReader({ font: nextFont })}>
        <span className="reader-aa" aria-hidden="true">Aa</span> {t(notesText[r.font])}
      </button>
      <button type="button" className="reader-theme" aria-label={themeLabel} title={themeLabel} onClick={() => setReader({ theme: nextTheme })}>
        <ThemeIcon />
      </button>
    </div>
  );
}

export function NotePage({ note, series = [], glossary = {} }: { note: Note; series?: SeriesPart[]; glossary?: Glossary }) {
  const { lang } = useLang();
  const t = useT();
  const { v, other } = pick<NoteVersion>(note.versions, lang);
  const ref = useRef<HTMLElement>(null);
  const inSeries = series.length > 1 && !!note.series;
  const hasToc = v.toc.filter((h) => h.id !== "sources" && h.id !== "fuentes").length >= 3;
  // the contents open and close; wide screens also keep a copy in the sidebar, open to start with
  const [tocOpen, setTocOpen] = useState(false);
  const [sideOpen, setSideOpen] = useState(true);
  const [side, setSide] = useState<HTMLElement | null>(null);
  // the reader's controls go in the masthead, beside the floating EN / ES and, on phones, in the menu (Shell.tsx)
  const [slots, setSlots] = useState<HTMLElement[]>([]);
  useEffect(() => setSlots(["reader-slot", "reader-float-slot", "reader-menu-slot"].flatMap((id) => document.getElementById(id) ?? [])), []);
  const [here, setHere] = useState("");
  useEffect(() => {
    const el = ref.current;
    if (!el || !hasToc) return;
    setSide(document.getElementById("side"));
    // the section being read is the last heading that has reached the top third of the window
    let frame = 0;
    const mark = () => {
      frame = 0;
      const heads = [...el.querySelectorAll<HTMLElement>(".note-text h2[id], .note-text h3[id]")];
      let at = -1;
      while (at + 1 < heads.length && heads[at + 1].getBoundingClientRect().top <= window.innerHeight / 3) at++;
      // the last short sections never reach it: at the bottom, take the one linked to, or else the last
      if (heads.length && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) {
        const linked = heads.findIndex((h) => h.id === decodeURIComponent(location.hash.slice(1)));
        at = linked > at ? linked : heads.length - 1;
      }
      setHere(heads[at]?.id ?? "");
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(mark);
    };
    mark();
    window.addEventListener("scroll", onScroll, { passive: true });
    // a link to a section already on screen at the bottom changes the address but doesn't scroll
    window.addEventListener("hashchange", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("hashchange", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [hasToc, v]);
  // a term's card stays inside the screen: shift it back when it would cross an edge
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const place = (e: Event) => {
      const term = (e.target as HTMLElement).closest?.(".term") as HTMLElement | null;
      const pop = term?.querySelector(".term-pop") as HTMLElement | null;
      if (!pop) return;
      // measured on the next frame, once hover or focus has shown the card
      requestAnimationFrame(() => {
        if (getComputedStyle(pop).display === "none") return;
        pop.style.setProperty("--shift", "0px");
        const r = pop.getBoundingClientRect();
        const pad = 8;
        const right = document.documentElement.clientWidth - pad;
        const shift = r.left < pad ? pad - r.left : r.right > right ? right - r.right : 0;
        pop.style.setProperty("--shift", `${Math.round(shift)}px`);
      });
    };
    const close = (e: KeyboardEvent) => {
      // Escape closes the card from the term or from the link inside it
      if (e.key === "Escape") ((document.activeElement as HTMLElement | null)?.closest?.(".term") ? (document.activeElement as HTMLElement) : null)?.blur();
    };
    el.addEventListener("mouseover", place);
    el.addEventListener("focusin", place);
    el.addEventListener("keydown", close);
    return () => {
      el.removeEventListener("mouseover", place);
      el.removeEventListener("focusin", place);
      el.removeEventListener("keydown", close);
    };
  }, []);
  const more = (module: string) => t(notesText.termMore, { module });
  return (
    <article ref={ref} className="note" lang={other ? (lang === "en" ? "es" : "en") : undefined}>
      <p className="note-back">
        <PageLink to="notes">← {t(notesText.all)}</PageLink>
      </p>
      <header className="note-head">
        <h1>{v.title}</h1>
        <p className="note-meta">
          <time dateTime={note.date}>{formatNoteDate(note.date, lang)}</time>
          <span className="note-minutes">{t(notesText.minutes, { n: v.minutes })}</span>
          {v.tags.map((tag) => (
            <span key={tag} className="tag">
              {tag}
            </span>
          ))}
        </p>
        {inSeries && <SeriesLine parts={series} slug={note.slug} name={note.series!} />}
        {other && <p className="note-notice">{t(notesText.onlyNotice)}</p>}
      </header>
      {hasToc && (
        <nav className={`note-toc ${tocOpen ? "is-open" : ""}`} aria-label={t(notesText.toc)}>
          <button type="button" className="note-toc-toggle" aria-expanded={tocOpen} aria-controls="note-toc-list" onClick={() => setTocOpen((o) => !o)}>
            {t(notesText.toc)}
          </button>
          <TocList toc={v.toc} here={here} id="note-toc-list" />
        </nav>
      )}
      {hasToc &&
        side &&
        createPortal(
          <div className={`widget toc-side ${sideOpen ? "is-open" : ""}`}>
            <button type="button" className="note-toc-toggle" aria-expanded={sideOpen} aria-controls="toc-side-list" onClick={() => setSideOpen((o) => !o)}>
              {t(notesText.toc)}
            </button>
            <TocList toc={v.toc} here={here} id="toc-side-list" />
          </div>,
          side,
        )}
      {slots.map((el) => createPortal(<ReaderControls />, el, el.id))}
      <div className="note-body">
        {v.blocks.map((b, i) =>
          b.type === "html" ? (
            <div key={i} className="note-text" dangerouslySetInnerHTML={{ __html: withTerms(withAnchors(b.html, t(notesText.anchor)), glossary, lang, more, String(i)) }} />
          ) : (
            <NoteFigure key={i} name={b.name} props={b.props} />
          ),
        )}
      </div>
      {inSeries && <SeriesNav parts={series} slug={note.slug} name={note.series!} />}
      <NoteComments slug={note.slug} />
      <p className="note-back">
        <PageLink to="notes">← {t(notesText.all)}</PageLink>
      </p>
    </article>
  );
}
