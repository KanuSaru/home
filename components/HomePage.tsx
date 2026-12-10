"use client";

import { config, home, projects, widgets } from "@/content/site";
import { TapedPhoto } from "@/components/TapedPhoto";
import { useT } from "@/lib/i18n";
import { NoteLink, PageLink } from "@/lib/route";
import { LilyScene } from "@/components/LilyScene";
import { DitherMoon } from "dither-moon/react";
import { MoonReadout } from "@/components/Widgets";
import { NotesList } from "@/components/NotesPage";
import type { NoteSummary } from "@/lib/notes";

export function HomePage({ notes = [] }: { notes?: NoteSummary[] }) {
  const t = useT();
  return (
    <>
      <h1 className="sr-only">Erick Donado (Kanu)</h1>

      <section className="hero panel" aria-labelledby="hero-lede">
        <figure className="hero-scene">
          <LilyScene label={t(home.scene.label)} />
          <figcaption className="small muted">{t(home.scene.hint)}</figcaption>
        </figure>
        <div className="hero-row">
          <div className="hero-text">
            <p id="hero-lede" className="lede">
              {t(home.intro)}
            </p>
            <div className="hero-body">
              <div className="hero-copy">
                <p>{t(home.sub)}</p>
                <p>
                  <PageLink to="me" className="more">
                    {t(home.meLink)}
                  </PageLink>
                </p>
              </div>
              <TapedPhoto src={config.avatar || undefined} alt="Emanon" />
            </div>
          </div>
          <div className="hero-moon">
            <h2 className="widget-title">{t(widgets.moon.title)}</h2>
            <DitherMoon className="moon" label={t(widgets.moon.title)} />
            <MoonReadout />
            <p className="small muted">{t(widgets.moon.caption)}</p>
          </div>
        </div>
      </section>

      <section className="panel" aria-labelledby="made-title">
        <h2 id="made-title" className="panel-title">
          {t(home.madeTitle)}
        </h2>
        <ul className="made">
          {projects.map((p) => (
            <li key={p.name.en}>
              <div className="made-head">
                <h3>{t(p.name)}</h3>
                <span className="readout">
                  {t(p.kind)}, {p.year}
                </span>
              </div>
              <p className="small">{t(p.text)}</p>
              <p className="made-links">
                {p.links.map((l) =>
                  l.note ? (
                    <NoteLink key={l.note} slug={l.note}>
                      {t(l.label)}
                    </NoteLink>
                  ) : (
                    <a key={l.href} href={l.href} target="_blank" rel="noopener noreferrer">
                      {t(l.label)}
                    </a>
                  ),
                )}
              </p>
            </li>
          ))}
        </ul>
      </section>

      <div className="pair">
        <section className="panel" aria-labelledby="notes-title">
          <h2 id="notes-title" className="panel-title">
            {t(home.notes.title)}
          </h2>
          <p>{t(home.notes.text)}</p>
          <NotesList notes={notes} compact />
          {notes.length > 0 && (
            <p>
              <PageLink to="notes" className="more">
                {t(home.notes.open)}
              </PageLink>
            </p>
          )}
        </section>
        <section className="panel locked" aria-labelledby="journal-title">
          <h2 id="journal-title" className="panel-title">
            {t(home.journal.title)}
            <svg className="lock" viewBox="0 0 12 14" aria-hidden="true">
              <path d="M3 6V4a3 3 0 0 1 6 0v2" fill="none" stroke="currentColor" strokeWidth="1.5" />
              <rect x="1" y="6" width="10" height="7.5" fill="currentColor" />
            </svg>
          </h2>
          <p>{t(home.journal.text)}</p>
          <p>
            <PageLink to="journal" className="more">
              {t(home.journal.open)}
            </PageLink>
          </p>
        </section>
      </div>
    </>
  );
}
