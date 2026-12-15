# Kanu

English · [Español](README.es.md)

The personal site of Erick Donado (Kanu): **[erickdonado.com](https://erickdonado.com)**.
Research, notes, a free route into machine learning, a guestbook, a locked journal, and
pictures drawn in 1-bit pixels by the browser. In English, and in Spanish under `/es/`.

It's a [Next.js](https://nextjs.org) site exported as plain static files and published
by GitHub Pages. There's no server of its own.

## How it works

- **Pages** are built ahead of time: `next build` writes every page as an HTML file to
  `out/`, and GitHub Pages serves that folder. Each page exists twice, `/work/` in English
  and `/es/work/` in Spanish; the language switch moves between them and remembers the
  visitor's choice. A first visit follows the browser's first language that is Spanish or
  English, else English; crawlers keep the address.
- **Live widgets** (what I'm listening to, Discord status, weather, visitors, mood) are
  filled in by the visitor's browser from public APIs: ListenBrainz (with album covers
  from the Cover Art Archive and iTunes), Lanyard, Open-Meteo, GoatCounter and imood.
  None of them needs a secret.
- **The guestbook** is the only part with a server: a small Cloudflare Worker with a D1
  database, from [leave-a-mark](https://github.com/KanuSaru/leave-a-mark). It lives in
  its own repo, with its own settings and secrets.
- **Pictures** (the moon, the lily, the Steam Deck, the music visualizer) are drawn by
  code into on-or-off pixels with a 4×4 Bayer grid. No image files.

The build runs four steps (`npm run build`):

1. `scripts/feeds.mjs` writes the RSS feeds, with maths as MathML. An interactive figure
   becomes a link to the note with the question it answers.
2. `scripts/og.mjs` draws the link preview images into `public/og/`: one per page and
   note, plus a square one for Google's result thumbnail. It needs internet for the fonts;
   without it, the site builds anyway, just without them.
3. `next build` writes the pages.
4. `scripts/html-lang.mjs` marks every page under `out/es/` as Spanish (`lang="es"`).

## Run it

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # the whole site, in out/
npm run lint     # ESLint: pull requests have to pass it
npm run og       # only the link preview images
npm run feeds    # only the RSS feeds
npm run check:figures   # every note in a browser: see below
```

Node 26, the same version the deploy uses, so if it builds on your computer it builds there.

## Change things

Almost all the text lives in `content/`, always as `{ en, es }` pairs, so changing the
words never means touching a component.

### Every page

- **Masthead, pages list, footer:** `components/Shell.tsx`. The line under "Kanu" is
  `epigraph` in `content/site.ts`.
- **Updates log:** add an entry at the top of `content/updates.ts`. The sidebar shows the
  latest three; `/updates/` shows them all. A long entry also gets `short`, which the
  sidebar shows instead of the full text.
- **A new page** needs a file in both `app/<page>/` and `app/es/<page>/`, and an entry in
  `nav` in `content/site.ts`.
- **Styles and colors:** `app/globals.css`, with the color tokens at the top.

### Home

The texts are `home` in `content/site.ts`; the page is `components/HomePage.tsx`. The
taped photo is `public/avatar.jpg` (set as `avatar` in `config`), shown in grayscale. The
lily is `components/LilyScene.tsx`; the moon is the `dither-moon` package.

### Me

The texts are `me` in `content/site.ts`. The **Daily driver** panel shows the Steam Deck,
drawn by the `dither-model` package from `public/models/steam-deck.json`. That file is
Valve's official CAD, simplified, under Valve's license (CC BY-NC-SA 4.0, see
`public/models/README.md`): keep the credit line under the panel. To show another STL:
`npx dither-model thing.stl -o public/models/thing.json`.

### Work

The texts and projects are in `content/work.ts`. The CV buttons download the PDFs in
`public/cv/`, built by `scripts/cv.py` (Python and ReportLab; the text is in the script
and its header says how to run it). Keep both CVs at two pages. My publications
also go into the structured data from `publications` in `content/seo.ts`.

### Notes

Each note is a Markdown file in `content/notes/`, named after its address plus its
language: `my-note.en.md`, `my-note.es.md`, or both. It's published at `/notes/my-note/`,
and the three newest show on the home page. Start the file like this:

```
---
title: My note
date: 2026-11-15
tags: machine learning, c
summary: One or two sentences for the list of notes.
description: Optional, 120 to 155 characters, for search results (default: the summary).
series: Optional, a series from content/series.ts.
---
```

Then write normally: `##` headings, paragraphs, `-` lists, `**bold**`, `*italic*`,
`` `code` ``, code blocks with three backticks, `[links](https://…)` and images (put them
in `public/notes/` and write `![what it shows](/notes/picture.png)`).

- **Maths** is LaTeX, typeset by KaTeX at build time: `$x_i$` inside a sentence, `$$ … $$`
  on its own line for a centered formula.
- **Tables** are GitHub-style: a header row, a `|---|---|` row, then one row per line. A cell
  can't contain a `|` of its own, so no `$|x|$` inside a table.
- **Live figures** go on a line starting with `::`. The ones in `components/NoteFigures.tsx`:
  `::moon`, `::moons`, `::ramp` and `::bayer`. The diagrams in `components/LearnFigures.tsx`:
  `::loop`, `::projects`, `::karaoke`, `::houses`, `::trend`, `::compare` and `::landscape`. The interactive ones, with sliders and buttons, in `components/LlmFigures.tsx`:
  `::likelihood`, `::outliers`, `::softmax`, `::pipeline`, `::tokens`, `::attention`,
  `::sampling`, `::generate`, `::phases`, `::kvcache`, `::prefix`, `::quantize` and
  `::bandwidth`; in `components/MathsFigures.tsx`: `::minkowski`, `::dice`, `::unmix`,
  `::pcafit`, `::tangent`, `::stepsize` and `::valleys`; and in `components/DitherFigures.tsx`:
  `::dither` (the top of each file lists their options). Each takes an optional
  `caption="…"`, and the words inside follow the page's language. The interactive files are
  loaded only by the notes that use them, so a new interactive figure needs its name in the
  lists in `NoteFigures.tsx`, and its question and experiments in `content/experiments.ts`.
- **Sources** are footnotes: `[^llama]` after the claim, and a line
  `[^llama]: Meta, [The Llama 3 Herd of Models](https://…), table 3.` anywhere in the file.
  They're numbered in the order they're cited and listed under "Sources" at the end.
- **Terms** from Learn ML's glossary are links to `term:` plus the term's English name in
  lower case with dashes: `[caché KV](term:kv-cache)`. The note shows its definition on hover
  or tap, with a link to its module. A term that isn't in `content/learn.ts` stops the build.
- **Contents**: a note with three or more sections besides Sources lists them all under its
  title, each `###` inside its `##`. The list opens and closes. On wide screens a copy
  in the sidebar, open at first and also collapsible, follows the reading and marks the
  section on screen. Each heading ends in a `#` that links to it.
- **Comments**: every note ends with its comments, from the guestbook's worker
  ([leave-a-mark](https://github.com/KanuSaru/leave-a-mark)) with `notes/<address>` as the
  thread, so they're approved on the same admin page. They load when the reader nears the end.
- **Reading**: while a note is open, the masthead (and, on wide screens, the floating EN /
  ES once it scrolls away) lets the reader cycle its text through sans, serif and mono and
  its theme through dark, paper and light. The choice is kept for every note
  (`lib/reader.ts`) and set before the page is drawn; the rest of the site stays dark.
- **Series**: notes with the same `series:` go in date order. Each shows "Part 2 of 3" under
  its title and every part at the end; parts not out yet show their date, without a link.
- **Experiments**: the "Try this" steps in the interactive figures are saved with Learn
  ML's progress, and Learn ML counts them next to each note. Their ids and slots are in
  `content/experiments.ts`: add to the end of a list, never reorder it.
- **Checking the figures**: `npm run check:figures` starts `next dev` on port 3123 (`PORT=…`
  for another, or `BASE_URL=…` to use a dev server already running) and opens every note, in
  both languages, at a phone and a desktop width. It needs the dev server because notes
  dated later only exist there. It fails on a console error, an
  interactive figure that doesn't show up, an experiment already done on load, or controls
  that move while you use them. It needs a Chromium: `npx playwright-core install chromium`,
  or any other given as `CHROME=/path/to/chrome`.
- Each note gets a reading time and, with three or more sections, a list of them at the top.

The `date` is also when the note goes live. Until that day, builds leave it out everywhere:
the lists, its page, the sitemap, the feeds and Learn ML. `npm run dev` shows every note, so
drafts can be read early. The deploy rebuilds every morning (10:00 UTC, 5:00 in
Barranquilla) to put out the note whose day has come, with no push needed. GitHub pauses
scheduled workflows after 60 days with no activity in the repo.

### Learn ML

The whole route is data in `content/learn.ts`: phases, modules, resources with their
priority level (1 essential, 2 reinforcement, 3 go deeper), self-checks and the glossary.
Update `reviewed` there when you go through it again. Visitors' progress stays in their
own browser, and the progress code lets them carry it to another one. Each phase's project
counts as an essential step.

Progress is saved by slot: the first argument of `r(…)`, and `n` on each self-check. A slot
belongs to its item for good, so items can be reordered freely. A new one takes the next
unused number; when you take one out, add its number to the module's `retired` (or the
phase's `retiredChecks`) so it's never reused. Never rename a phase or module `id`. The build
fails if two items share a slot.

A module can list my own notes on its topic: `notes: ["note-address"]`. They show between
its terms and its resources, once each note's date has come.

### Journal

The page shows a sealed envelope with the riddle on it. Solving it breaks the wax seal
and shows the entries as handwritten letters. Entries are sealed on your computer, and
only the sealed file is published.

1. Write the riddle in `content/journal.ts`, in English and Spanish.
2. Write an entry as `journal/2026-10-28-anything.md` (date first). The first line,
   `# Title`, is the title. For both languages, write a pair: `2026-10-31-first-step.es.md`
   and `2026-10-31-first-step.en.md`.
3. Run `npm run journal:seal`. The first time it asks which answers open the journal
   (several, separated by `|`); after that it asks for one of them to unlock.
4. Commit and publish `content/journal.sealed.json`. The `journal/` folder is in
   `.gitignore`: keep it, back it up privately, and never commit it.

`npm run journal:unseal` writes every entry back into `journal/` if you lose the files;
`npm run journal:answers` changes the accepted answers.

Without the answer, visitors can see how many entries there are and their dates. Titles
and text are encrypted (AES-GCM, with a key derived by PBKDF2), and the answer isn't
stored anywhere. But anyone can copy the sealed file and keep guessing offline, so a short
answer can fall to a word list. Don't seal anything you couldn't live with being read.

### Guestbook

Messages are kept by the leave-a-mark Worker. Its address and Turnstile's **site** key
(public) are in `config.guestbook` in `content/site.ts`. You approve, delete or reply to messages
at the Worker's `/admin` (a reply shows under its message), and get a Discord message and an email when someone signs. The
Worker's settings and secrets live in the leave-a-mark repo and in Cloudflare, never here.
The guestbook page also shows the 88×31 button (`public/button.gif`, with a still
`button.png`) and the code others can copy to link to the site.

### Sidebar widgets

On computers the widgets are a column on the right. On phones and tablets they're in the
**Menu** drawer, which slides in from the right. The code is in `components/Widgets.tsx`
and `components/MusicPlayer.tsx`; their settings are in `config` at the top of
`content/site.ts`:

- **Now playing** and **Music**: ListenBrainz (`listenbrainz`, the username). Its API is
  public and needs no key. (They used Last.fm until December 2026, when Last.fm started
  asking for Pro to read its API.) The last song played is remembered in the visitor's
  browser and stays on screen while ListenBrainz is down; "playing right now" only shows
  on a fresh answer. ListenBrainz works out the month's top songs about once a day.
  Now playing's album cover comes from the Cover Art Archive when ListenBrainz has matched
  the release, and otherwise from iTunes search (no key), which is only trusted when the artist is the
  same. The song playing right now is never matched, so its cover always comes from
  iTunes; each lookup is remembered in the visitor's browser.
- **Music**: while `music.tracks` is empty, it lists my five most played songs this month.
  With tracks (mp3 or m4a in `public/music/`, listed in `music.tracks`, each under 100 MB),
  it becomes the `dither-player` music player. Only upload music I made or can share.
- **On Discord**: Lanyard (`discordId`). It only works while I'm in Lanyard's Discord server.
- **Weather** and **Local time**: Open-Meteo and the browser (`place`).
- **Mood**: imood (`imood`). Change it on imood.com.
- **Visitors**: GoatCounter (`goatcounter`). Its settings must allow "visitor counts on
  your website", or the number won't load.

On computers, the browser's own scrollbar is hidden. A scrollbar appears when the mouse
reaches the right edge (`components/ScrollRail.tsx`).

## Publishing

Every push to `main` runs `.github/workflows/deploy.yml`: it builds the site, publishes
`out/` to GitHub Pages, and then tells Bing and the other IndexNow search engines which
pages exist (`scripts/indexnow.mjs`; the key file in `public/` is public on purpose). It also
runs every morning, to put out notes dated that day; those runs only ping IndexNow when a
note went live.

- **The domain**, erickdonado.com, is registered at Cloudflare and set as the custom domain
  in the repo's Settings › Pages. Its DNS records must stay **DNS only** (grey cloud) so
  GitHub can keep its HTTPS certificate. Old links under `kanusaru.github.io/home/` forward
  to the same page on the domain.
- **The address and base path** come from GitHub during the build, so changing the domain
  needs no code changes.
- **The repo must stay public** for GitHub Pages on a free account. Only
  `content/journal.sealed.json` of the journal is ever pushed.
- **Links are checked** on the 1st of every month by
  [still-breathing](https://github.com/KanuSaru/still-breathing)
  (`.github/workflows/links.yml`), which opens an issue if one has died. To run it now:
  Actions › Check links › Run workflow.

## Search engines and AI assistants

What they read lives in `content/seo.ts`: each page's title and description, written for
search results (titles of 50 to 60 characters, search words first and `| Erick Donado`
last, except on the home page; a note keeps the suffix only if it still fits in 60; descriptions of 120 to 155 characters, the important part first), the facts about me for the structured
data, and my profiles elsewhere. `lib/seo.tsx` turns it into metadata and schema.org data.
Each build also writes `sitemap.xml`, `robots.txt` and `llms.txt`.

The site is in Google Search Console and Bing Webmaster Tools, both verified through DNS.
After changing a page's text, request indexing for it in Search Console to have it read
again sooner. The journal is kept out of search results with `noindex`.

## Map of the code

- `app/`: one folder per page, in English, and again under `app/es/`
- `content/`: all the text and settings (`site.ts`, `work.ts`, `learn.ts`, `seo.ts`,
  `updates.ts`, `journal.ts`, `notes/`)
- `components/Shell.tsx`: masthead, language switch, pages list, sidebar and Menu drawer, footer
- `components/HomePage.tsx`, `MePage.tsx`, `WorkPage.tsx`, `NotesPage.tsx`, `LearnPage.tsx`,
  `JournalPage.tsx`, `GuestbookPage.tsx`: the pages
- `components/LilyScene.tsx` (the lily), `MaskField.tsx` (the segmentation mask on Work),
  `TapedPhoto.tsx` (the photo by the wordmark)
- `components/NoteFigures.tsx`, `LearnFigures.tsx`, `LlmFigures.tsx`, `MathsFigures.tsx`,
  `DitherFigures.tsx`: the figures notes can use, and `FigureKit.tsx`, the frame the interactive ones share
- `components/Widgets.tsx`, `MusicPlayer.tsx`, `Updates.tsx`: the sidebar
- `components/SmoothScroll.tsx`, `ScrollRail.tsx`: wheel scrolling and the mouse scrollbar
- `components/Analytics.tsx`: counts each page change in GoatCounter, not only the first page
- `components/NotFoundPage.tsx`: the page for addresses that don't exist, in the address's language
- `lib/i18n.tsx`, `lib/route.tsx`: languages and addresses
- `lib/markdown.ts`, `lib/notes.ts`, `lib/glossary.ts`: reading the notes, and the Learn ML terms they use
- `lib/progress.ts`, `content/experiments.ts`: Learn ML progress, shared with the notes' experiments
- `scripts/check-figures.mjs`: the browser check behind `npm run check:figures`
- `content/series.ts`: the series notes can belong to
- `lib/seal.mjs`, `scripts/journal.mjs`: sealing and opening the journal
- `lib/seo.tsx`, `lib/og.ts`: metadata and preview images
- `scripts/`: the build steps, and IndexNow
- `app/globals.css`: all styles

## Related packages

Parts of this site became their own open-source packages, each with its own repo:

- [dither-moon](https://github.com/KanuSaru/dither-moon): the Moon at its real phase, in 1-bit pixels
- [dither-model](https://github.com/KanuSaru/dither-model): any STL file as turning 1-bit pixel art
- [dither-player](https://github.com/KanuSaru/dither-player): a music player with a 1-bit visualizer
- [leave-a-mark](https://github.com/KanuSaru/leave-a-mark): the guestbook, on a Cloudflare Worker
- [still-breathing](https://github.com/KanuSaru/still-breathing): the monthly link checker
