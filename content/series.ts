// Series of notes: a note joins one with `series: <address>` in its front matter.
// Its parts go in date order; each shows where it sits, and the next and previous parts.

import type { L } from "./site";

export const series: Record<string, { title: L }> = {
  "maths-to-language-models": {
    title: { en: "From maths to language models", es: "De las matemáticas a los modelos de lenguaje" },
  },
};
