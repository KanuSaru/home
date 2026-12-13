// A small Markdown reader for notes. It covers what notes use and nothing more:
//
//   ## and ### headings, paragraphs, - and 1. lists, > quotes, ``` code blocks,
//   **bold**, *italic*, `code`, [links](https://…), ![images](src) and --- rules.
//
// Maths is written as LaTeX and typeset with KaTeX while the site builds:
//   $x_i$ inside a sentence, and $$ … $$ on its own line(s) for a centered formula.
//
// A line that starts with :: is a live figure instead of text, for example
//   ::moon date=2026-11-17 relief=0 caption="First quarter, without relief"
// It becomes { type: "widget", name: "moon", props: { date, relief, caption } }.
//
// Sources are footnotes: [^llama] in the text, and anywhere in the file a line
//   [^llama]: Meta, [The Llama 3 Herd of Models](https://arxiv.org/abs/2407.21783), table 3.
// They're numbered in the order they're first cited and listed under "Sources" at the end.
//
// A term from Learn ML's glossary is a link to term:<its English name>, for example
//   the [logits](term:logits)
// It becomes <span class="term-ref" data-term="logits">, which the note page turns into the
// term with its definition (components/NotesPage.tsx); elsewhere it stays plain text.

import katex from "katex";

export type Block = { type: "html"; html: string } | { type: "widget"; name: string; props: Record<string, string> };

export type Parsed = { meta: Record<string, string>; blocks: Block[] };

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// paths that start with / get the site's base path (/home on GitHub Pages, nothing on a custom domain)
const withBase = (url: string) => (url.startsWith("/") ? (process.env.NEXT_PUBLIC_BASE_PATH ?? "") + url : url);

// "html" is for the site (needs KaTeX's stylesheet); "mathml" is plain markup for feed readers
export type MathOutput = "html" | "mathml";
let mathOutput: MathOutput = "html";

// the footnotes of the note being read: its definitions, and the order they're first cited in
let notes = new Map<string, string>();
let cited: string[] = [];
const citedTimes = new Map<string, number>();

function tex(source: string, display: boolean): string {
  try {
    return katex.renderToString(source, {
      displayMode: display,
      output: mathOutput === "mathml" ? "mathml" : "htmlAndMathml",
      throwOnError: false,
      strict: "ignore",
    });
  } catch {
    return `<code>${esc(source)}</code>`;
  }
}

function inline(text: string): string {
  // pull code spans and maths out first so nothing inside them is formatted
  const codes: string[] = [];
  const maths: string[] = [];
  let s = text.replace(/`([^`]+)`/g, (_, c) => `\u0000${codes.push(esc(c)) - 1}\u0000`);
  s = s.replace(/\$([^$\n]+?)\$/g, (_, m) => `\u0001${maths.push(tex(m, false)) - 1}\u0001`);
  s = esc(s);
  s = s.replace(/\[\^([\w-]+)\]/g, (all, id) => {
    if (!notes.has(id)) return all;
    if (!cited.includes(id)) cited.push(id);
    const times = (citedTimes.get(id) ?? 0) + 1;
    citedTimes.set(id, times);
    const n = cited.indexOf(id) + 1;
    return `<sup class="fn-ref"><a href="#fn-${id}" id="fnref-${id}${times > 1 ? `-${times}` : ""}" aria-label="${n}">${n}</a></sup>`;
  });
  s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, src) => `<img src="${withBase(src)}" alt="${alt}" loading="lazy">`);
  s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, label, href) => {
    if (href.startsWith("term:")) return `<span class="term-ref" data-term="${href.slice(5)}">${label}<!--/term--></span>`;
    // every link opens in a new tab, so the note stays where the reader left it;
    // only jumps within the page (#…) stay in place
    const external = /^https?:/.test(href);
    const tab = href.startsWith("#") ? "" : ` target="_blank" rel="${external ? "noopener noreferrer" : "noopener"}"`;
    return `<a href="${withBase(href)}"${tab}>${label}</a>`;
  });
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  s = s.replace(/(^|[^*\w])\*([^*\s][^*]*?)\*(?!\w)/g, "$1<em>$2</em>");
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => maths[Number(i)]);
  return s.replace(/\u0000(\d+)\u0000/g, (_, i) => `<code>${codes[Number(i)]}</code>`);
}

function parseProps(rest: string): Record<string, string> {
  const props: Record<string, string> = {};
  for (const m of rest.matchAll(/([\w-]+)=(?:"([^"]*)"|(\S+))/g)) props[m[1]] = m[2] ?? m[3];
  return props;
}

function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

// a heading's id is unique in its note, and never one the page itself uses
let ids = new Set<string>();
const TAKEN = new Set(["main", "side", "note-series", "note-toc-list", "toc-side-list"]);
function headingId(text: string) {
  const base = slugify(text) || "section";
  let id = base;
  for (let n = 2; ids.has(id) || TAKEN.has(id); n++) id = `${base}-${n}`;
  ids.add(id);
  return id;
}

const SOURCES = { en: "Sources", es: "Fuentes" };
const BACK = { en: "Back to the text", es: "Volver al texto" };

export function parseMarkdown(source: string, opts: { math?: MathOutput; lang?: string } = {}): Parsed {
  mathOutput = opts.math ?? "html";
  notes = new Map();
  cited = [];
  ids = new Set();
  citedTimes.clear();
  const meta: Record<string, string> = {};
  let text = source.replace(/\r\n?/g, "\n");
  const fm = text.match(/^---\n([\s\S]*?)\n---\n/);
  if (fm) {
    for (const line of fm[1].split("\n")) {
      const m = line.match(/^(\w+):\s*(.*)$/);
      if (m) meta[m[1]] = m[2].trim();
    }
    text = text.slice(fm[0].length);
  }

  // footnote definitions come out of the text first, wherever they are
  text = text.replace(/^\[\^([\w-]+)\]:\s*(.+)$/gm, (_, id, body) => {
    notes.set(id, body.trim());
    return "";
  });

  const lines = text.split("\n");
  const blocks: Block[] = [];
  let html = "";
  const flush = () => {
    if (html) blocks.push({ type: "html", html });
    html = "";
  };

  // a table starts on a line opening with "|" when the next line is its |---|---| separator
  const isTableStart = (at: number) =>
    (lines[at] ?? "").trim().startsWith("|") && /^\s*\|[\s:|-]+\|\s*$/.test(lines[at + 1] ?? "") && lines[at + 1].includes("-");
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // live figure
    const w = line.match(/^::(\w+)\s*(.*)$/);
    if (w) {
      flush();
      blocks.push({ type: "widget", name: w[1], props: parseProps(w[2]) });
      i++;
      continue;
    }

    // a formula on its own: $$ … $$, on one line or several
    if (line.trim().startsWith("$$")) {
      let body = line.trim().slice(2);
      i++;
      if (body.endsWith("$$")) body = body.slice(0, -2);
      else {
        while (i < lines.length && !lines[i].includes("$$")) body += "\n" + lines[i++];
        if (i < lines.length) body += "\n" + lines[i++].replace("$$", "");
      }
      html += `<div class="note-math">${tex(body.trim(), true)}</div>`;
      continue;
    }

    // code block
    const fence = line.match(/^```(\w*)/);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith("```")) body.push(lines[i++]);
      i++;
      const lang = fence[1] ? ` data-lang="${fence[1]}"` : "";
      html += `<pre${lang}><code>${esc(body.join("\n"))}</code></pre>`;
      continue;
    }

    // heading (the title comes from the front matter, so # is treated like ##)
    const h = line.match(/^(#{1,3})\s+(.*)$/);
    if (h) {
      const level = Math.max(2, h[1].length);
      html += `<h${level} id="${headingId(h[2])}">${inline(h[2])}</h${level}>`;
      i++;
      continue;
    }

    if (/^-{3,}\s*$/.test(line)) {
      html += "<hr>";
      i++;
      continue;
    }

    // table: a header row, a |---|---| row, then body rows. Cells can't hold a "|" of their own.
    if (isTableStart(i)) {
      const cells = (row: string) => row.trim().replace(/^\||\|$/g, "").split("|").map((c) => inline(c.trim()));
      const head = cells(line);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) rows.push(cells(lines[i++]));
      html +=
        `<div class="note-table"><table><thead><tr>${head.map((c) => `<th>${c}</th>`).join("")}</tr></thead>` +
        `<tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`;
      continue;
    }

    // quote
    if (line.startsWith(">")) {
      const body: string[] = [];
      while (i < lines.length && lines[i].startsWith(">")) body.push(lines[i++].replace(/^>\s?/, ""));
      html += `<blockquote><p>${inline(body.join(" "))}</p></blockquote>`;
      continue;
    }

    // lists
    const ordered = /^\d+\.\s/.test(line);
    if (ordered || /^[-*]\s/.test(line)) {
      const marker = ordered ? /^\d+\.\s+/ : /^[-*]\s+/;
      const items: string[] = [];
      while (i < lines.length && marker.test(lines[i])) {
        let item = lines[i++].replace(marker, "");
        // indented continuation lines belong to the same item
        while (i < lines.length && /^\s{2,}\S/.test(lines[i])) item += " " + lines[i++].trim();
        items.push(`<li>${inline(item)}</li>`);
      }
      const tag = ordered ? "ol" : "ul";
      html += `<${tag}>${items.join("")}</${tag}>`;
      continue;
    }

    // paragraph: runs until a blank line or another kind of block
    const body: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(::\w|```|\$\$|#{1,3}\s|>|[-*]\s|\d+\.\s|-{3,}\s*$)/.test(lines[i]) && !isTableStart(i)) {
      body.push(lines[i++].trim());
    }
    if (!body.length) body.push(lines[i++].trim()); // never stall on a line no rule took
    html += `<p>${inline(body.join(" "))}</p>`;
  }
  flush();
  if (cited.length) {
    const title = opts.lang === "es" ? SOURCES.es : SOURCES.en;
    // read every source before listing, so a footnote that cites another still gets a number
    const items: (readonly [string, string])[] = [];
    for (let k = 0; k < cited.length; k++) items.push([cited[k], inline(notes.get(cited[k])!)] as const); // cited can grow as it goes
    const back = (id: string) =>
      Array.from({ length: citedTimes.get(id) ?? 1 }, (_, k) => `<a href="#fnref-${id}${k ? `-${k + 1}` : ""}" class="fn-back" aria-label="${opts.lang === "es" ? BACK.es : BACK.en}">↩</a>`).join(" ");
    blocks.push({
      type: "html",
      html:
        `<section class="note-sources"><h2 id="${headingId(title)}">${title}</h2><ol>` +
        items.map(([id, body]) => `<li id="fn-${id}">${body} ${back(id)}</li>`).join("") +
        `</ol></section>`,
    });
  }
  return { meta, blocks };
}
