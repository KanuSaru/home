"use client";

import { useEffect, useRef } from "react";
import type { Note, NoteSummary, NoteVersion, SeriesPart } from "@/lib/notes";
import type { Glossary } from "@/lib/glossary";
import { notesText } from "@/content/site";
import { series as allSeries } from "@/content/series";
import { useLang, useT } from "@/lib/i18n";
import { NoteLink, PageLink } from "@/lib/route";
import { NoteFigure } from "@/components/NoteFigures";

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
  const link = (p: SeriesPart, label: string, cls: string) => (
    <p className={cls}>
      <span className="widget-title">{label}</span>
      {p.out ? (
        <NoteLink slug={p.slug}>{title(p)}</NoteLink>
      ) : (
        <span>
          {title(p)} <span className="muted">· {t(notesText.seriesSoon, { date: formatNoteDate(p.date, lang) })}</span>
        </span>
      )}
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
        {prev ? link(prev, `← ${t(notesText.seriesPrev)}`, "is-prev") : <span />}
        {next ? link(next, `${t(notesText.seriesNext)} →`, "is-next") : <span />}
      </div>
    </nav>
  );
}

export function NotePage({ note, series = [], glossary = {} }: { note: Note; series?: SeriesPart[]; glossary?: Glossary }) {
  const { lang } = useLang();
  const t = useT();
  const { v, other } = pick<NoteVersion>(note.versions, lang);
  const ref = useRef<HTMLElement>(null);
  const inSeries = series.length > 1 && !!note.series;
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
      {v.toc.filter((h) => h.id !== "sources" && h.id !== "fuentes").length >= 3 && (
        <nav className="note-toc" aria-label={t(notesText.toc)}>
          <p className="widget-title">{t(notesText.toc)}</p>
          <ul>
            {v.toc.map((h) => (
              <li key={h.id}>
                <a href={`#${h.id}`}>{h.text}</a>
              </li>
            ))}
          </ul>
        </nav>
      )}
      <div className="note-body">
        {v.blocks.map((b, i) =>
          b.type === "html" ? (
            <div key={i} className="note-text" dangerouslySetInnerHTML={{ __html: withTerms(b.html, glossary, lang, more, String(i)) }} />
          ) : (
            <NoteFigure key={i} name={b.name} props={b.props} />
          ),
        )}
      </div>
      {inSeries && <SeriesNav parts={series} slug={note.slug} name={note.series!} />}
      <p className="note-back">
        <PageLink to="notes">← {t(notesText.all)}</PageLink>
      </p>
    </article>
  );
}
