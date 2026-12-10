// The Learn ML terms a note mentions, worked out when the site builds, so a note's page
// carries only the few definitions it uses instead of all of content/learn.ts.
// A note names a term as [text](term:<key>), where the key is the term's English name in
// lower case with dashes: "KV cache" → kv-cache, "Prefill & decode" → prefill-decode.

import { phases } from "@/content/learn";
import type { L } from "@/content/site";
import type { Note } from "@/lib/notes";

export type GlossaryEntry = { term: L; def: L; module: L; anchor: string };
export type Glossary = Record<string, GlossaryEntry>;

export const termKey = (en: string) =>
  en
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const ALL: Glossary = Object.fromEntries(
  phases.flatMap((p) =>
    p.modules.flatMap((m) => (m.terms ?? []).map((x) => [termKey(x.term.en), { term: x.term, def: x.def, module: m.title, anchor: `${p.id}-${m.id}` }])),
  ),
);

/** The terms a note uses. A key that isn't in Learn ML stops the build, so a typo can't ship. */
export function glossaryFor(note: Note): Glossary {
  const out: Glossary = {};
  for (const v of Object.values(note.versions))
    for (const b of v?.blocks ?? [])
      if (b.type === "html")
        for (const m of b.html.matchAll(/data-term="([^"]+)"/g)) {
          const entry = ALL[m[1]];
          if (!entry) throw new Error(`Note "${note.slug}" uses term:${m[1]}, which isn't a term in content/learn.ts`);
          out[m[1]] = entry;
        }
  return out;
}
