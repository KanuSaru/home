// What search engines and AI assistants read about the site: page titles and
// descriptions (not shown on the page itself), and the facts about me that go into
// the structured data and llms.txt. Edit freely.

import type { L } from "./site";

export type SeoPage = "home" | "me" | "work" | "notes" | "learn" | "guestbook" | "updates" | "journal";

/** The name people search for comes first; Kanu is the alias. */
export const siteName = "Erick Donado (Kanu)";

/** What follows a page's own words in its title: the brand, last, after a pipe. */
export const titleSuffix = " | Erick Donado";

// Each page has a short `name` (for llms.txt and image captions) and the full `title` that
// shows in search results, written out whole so its length is easy to see. Titles: the
// words people search for first, the brand last (the home page, where the name is what
// people search, starts with it), 50 to 60 characters (Google cuts anything
// wider than about 600 pixels, and rewrites titles that are too short). Descriptions: 120
// to 155 characters with the important part in the first 120, which is all phones show.
export const pages: Record<SeoPage, { name: L; title: L; description: L }> = {
  home: {
    name: { en: "Home", es: "Inicio" },
    title: { en: `${siteName} | Machine learning researcher`, es: `${siteName} | Investigador en machine learning` },
    description: {
      en: "Erick Donado (Kanu), a Systems Engineering student at Universidad Simón Bolívar in Barranquilla, researching machine learning for medical imaging.",
      es: "Erick Donado (Kanu), estudiante de Ingeniería de Sistemas en la Universidad Simón Bolívar de Barranquilla, investiga machine learning en imágenes médicas.",
    },
  },
  me: {
    name: { en: "Me", es: "Yo" },
    title: { en: `About me: music, games, books and chess${titleSuffix}`, es: `Sobre mí: música, juegos, libros y ajedrez${titleSuffix}` },
    description: {
      en: "Who Erick Donado is outside a CV: the music, games and books he loves, his chess, and the Steam Deck he does everything on.",
      es: "Quién es Erick Donado por fuera de una hoja de vida: la música, los juegos y los libros que ama, su ajedrez y la Steam Deck en la que hace todo.",
    },
  },
  work: {
    name: { en: "Work", es: "Trabajo" },
    title: { en: `ML research, publications, talks and CV${titleSuffix}`, es: `Investigación en ML, publicaciones y CV${titleSuffix}` },
    description: {
      en: "Erick Donado's research on breast cancer segmentation and bias in language models: publications, talks, teaching, projects and CVs.",
      es: "La investigación de Erick Donado en segmentación de cáncer de mama y sesgos en modelos de lenguaje: publicaciones, ponencias, docencia, proyectos y CV.",
    },
  },
  notes: {
    name: { en: "Notes", es: "Notas" },
    title: { en: `Notes on machine learning and graphics${titleSuffix}`, es: `Notas sobre machine learning y gráficos${titleSuffix}` },
    description: {
      en: "Erick Donado's notes on machine learning, maths, graphics and learning to code, explained step by step without the jargon. Also as an RSS feed.",
      es: "Las notas de Erick Donado sobre machine learning, matemáticas, gráficos y aprender a programar, explicadas paso a paso y sin jerga. También en RSS.",
    },
  },
  learn: {
    name: { en: "Learn ML", es: "Aprende ML" },
    title: { en: `Learn machine learning: a free roadmap${titleSuffix}`, es: `Aprende machine learning: una ruta gratis${titleSuffix}` },
    description: {
      en: "A free, self-taught route into machine learning: maths, Python, data science, deep learning and LLMs, in order, with checklists that save your progress.",
      es: "Una ruta gratis y autodidacta al machine learning: matemáticas, Python, ciencia de datos, deep learning y LLMs, en orden, con listas que guardan tu avance.",
    },
  },
  guestbook: {
    name: { en: "Guestbook", es: "Libro de visitas" },
    title: { en: `Guestbook: leave a message or a link${titleSuffix}`, es: `Libro de visitas: deja un mensaje o un enlace${titleSuffix}` },
    description: {
      en: "Sign Erick Donado's guestbook: leave a message, a hello or a link to your own site, and read what other visitors have written before you.",
      es: "Firma el libro de visitas de Erick Donado: deja un mensaje, un saludo o el enlace a tu propio sitio, y lee lo que otros visitantes han escrito.",
    },
  },
  updates: {
    name: { en: "Updates", es: "Cambios" },
    title: { en: `Site updates: the newest changes first${titleSuffix}`, es: `Novedades del sitio: lo más reciente primero${titleSuffix}` },
    description: {
      en: "Everything that has changed on Erick Donado's site, newest first: new pages, notes, features and projects, a short entry for each.",
      es: "Todo lo que ha cambiado en el sitio de Erick Donado, de lo más reciente a lo más antiguo: páginas, notas, funciones y proyectos nuevos.",
    },
  },
  journal: {
    name: { en: "Journal", es: "Diario" },
    title: { en: `Journal: a diary locked behind a riddle${titleSuffix}`, es: `Diario: entradas cerradas con un acertijo${titleSuffix}` },
    description: { en: "A journal locked behind a riddle. Solve it to read the entries.", es: "Un diario cerrado con un acertijo. Resuélvelo para leer las entradas." },
  },
};

// Proof that the site is yours, for Google Search Console and Bing Webmaster Tools.
// Choose "HTML tag" when they ask how to verify, and paste only the content="…" value.
// (With a custom domain you can verify through DNS instead and leave these empty.)
export const verification = {
  google: "",
  bing: "",
};

// Facts about me, for structured data (schema.org) and llms.txt.
export const person = {
  name: "Erick Donado",
  fullName: "Erick Fabián Donado Fonseca",
  alternateNames: ["Kanu", "KanuSaru", "Erick Fabián Donado Fonseca"],
  jobTitle: { en: "Systems Engineering student and machine learning researcher", es: "Estudiante de Ingeniería de Sistemas e investigador en machine learning" },
  university: "Universidad Simón Bolívar",
  universityUrl: "https://www.unisimon.edu.co/",
  city: "Barranquilla",
  country: "CO",
  knowsAbout: [
    "Machine learning",
    "Deep learning",
    "Medical image segmentation",
    "U-Net",
    "Breast ultrasound",
    "Bias in large language models",
    "Python",
    "C",
    "Web development",
    "Competitive programming",
  ],
  languages: ["es", "en"],
  // profiles that belong to me: they tie the site to everything else with my name on it
  sameAs: [
    "https://github.com/KanuSaru",
    "https://linkedin.com/in/erickdonado",
    "https://orcid.org/0009-0008-5752-3255",
    "https://steamcommunity.com/id/KanuSaru/",
    "https://kanusaru.nekoweb.org/",
    "https://ko-fi.com/kanusaru",
  ],
  summary: {
    en: "Erick Donado (Kanu) is a Systems Engineering student at Universidad Simón Bolívar in Barranquilla, Colombia. He researches machine learning in the university's Data Sciences research seedbed: U-Net models that segment breast cancer in ultrasound images (a 2026 journal article and a 2024 book chapter), racial and gender bias in large language models, and a machine learning framework written in C. He teaches programming and maths, and builds open-source tools such as dither-moon, dither-player and dither-model.",
    es: "Erick Donado (Kanu) es estudiante de Ingeniería de Sistemas en la Universidad Simón Bolívar de Barranquilla, Colombia. Investiga en machine learning en el semillero Data Sciences de la universidad: modelos U-Net que segmentan cáncer de mama en imágenes de ultrasonido (un artículo de revista de 2026 y un capítulo de libro de 2024), sesgos raciales y de género en modelos de lenguaje, y un framework de machine learning escrito en C. Enseña programación y matemáticas, y construye herramientas de código abierto como dither-moon, dither-player y dither-model.",
  },
};

// The publications, as structured data on the Work page.
export const publications = [
  {
    type: "ScholarlyArticle" as const,
    year: "2026",
    title: {
      en: "Automated breast cancer segmentation in ultrasound images using convolutional neural networks",
      es: "Segmentación automatizada de cáncer de mama en imágenes de ultrasonidos mediante redes neuronales convolucionales",
    },
    venue: { type: "Periodical", name: "Publicaciones e Investigación" },
    publisher: "Universidad Nacional Abierta y a Distancia (UNAD)",
    inLanguage: "es",
  },
  {
    type: "Chapter" as const,
    year: "2024",
    title: {
      en: "Automated breast cancer segmentation in ultrasound images using self-learning deep learning models",
      es: "Segmentación automatizada del cáncer de mama en imágenes de ultrasonido usando modelos de aprendizaje profundo autoaprendientes",
    },
    venue: { type: "Book", name: "Conectando puntos" },
    publisher: "Ediciones Universidad Simón Bolívar",
    inLanguage: "es",
  },
];
