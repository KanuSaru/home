// The Work page, in English and Spanish. Edit freely; the page only lays it out.

import type { L } from "./site";

export type Line = {
  when: string | L;
  title: L;
  detail?: L;
  href?: string;
  // Extra links under the detail, e.g. npm and CI for a library.
  links?: { label: L; href: string }[];
  // Runs on Render's free plan: shows the "can take a minute to wake up" note.
  sleeps?: boolean;
};

// npm and CI links for one of my npm packages (repo and package share the name).
const pkg = (name: string): Line["links"] => [
  { label: { en: "npm", es: "npm" }, href: `https://www.npmjs.com/package/${name}` },
  {
    label: { en: "tested on every push", es: "probada en cada push" },
    href: `https://github.com/KanuSaru/${name}/actions/workflows/tests.yml`,
  },
];

export const work = {
  title: { en: "Work", es: "Trabajo" },
  lede: {
    en: "Research, teaching and the things I build.",
    es: "Investigación, docencia y las cosas que construyo.",
  },

  // CV PDFs: put the files in public/cv/ and write their names here.
  // A button only appears for a file that's set.
  cv: {
    research: "Erick_Donado_CV_Research.pdf",
    industry: "Erick_Donado_CV_Industry.pdf",
  },
  cvLabels: {
    research: { en: "CV, research", es: "CV, investigación" },
    industry: { en: "CV, industry", es: "CV, industria" },
    note: { en: "PDF", es: "PDF" },
  },

  research: {
    title: { en: "Research", es: "Investigación" },
    where: {
      en: "Data Sciences research seedbed, Universidad Simón Bolívar, since 2023. Advisor: Dr. Juan Carlos Calabria Sarmiento.",
      es: "Semillero de investigación Data Sciences, Universidad Simón Bolívar, desde 2023. Tutor: Dr. Juan Carlos Calabria Sarmiento.",
    },
    lines: [
      {
        when: "2024–26",
        title: { en: "Breast cancer segmentation", es: "Segmentación de cáncer de mama" },
        detail: {
          en: "U-Net models that outline tumors in breast ultrasound images. Re-run on a held-out test set and improved from 0.65 to 0.79 Dice, on par with an nnU-Net baseline (0.77).",
          es: "Modelos U-Net que delinean tumores en imágenes de ultrasonido de mama. El modelo se reevaluó con un conjunto de prueba separado y pasó de 0.65 a 0.79 de Dice, a la par de una línea base nnU-Net (0.77).",
        },
        href: "https://github.com/KanuSaru/breast-ultrasound-unet",
      },
      {
        when: "2026",
        title: { en: "Bias in large language models", es: "Sesgos en modelos de lenguaje" },
        detail: {
          en: "How LLMs represent Afro-Colombian people, across race and gender. An open audit that compares paired prompts differing only in the person, with a first run on gpt-oss-120b.",
          es: "Cómo los LLM representan a las personas afrocolombianas, cruzando raza y género. Una auditoría abierta que compara prompts en pares que solo cambian a la persona, con una primera corrida en gpt-oss-120b.",
        },
        href: "https://github.com/KanuSaru/afrocolombian-ai-bias",
      },
      {
        when: "2026",
        title: { en: "Machine learning from the low level", es: "Machine learning desde bajo nivel" },
        detail: {
          en: "A machine learning framework written in plain C.",
          es: "Un framework de machine learning escrito en C puro.",
        },
      },
    ] as Line[],
    elite: {
      en: "Elite certification of the institutional research seedbed program (2025).",
      es: "Certificación Élite del programa institucional de semilleros (2025).",
    },
    mask: {
      en: "A segmentation mask, like the ones my models draw. It follows your pointer.",
      es: "Una máscara de segmentación, como las que dibujan mis modelos. Sigue tu puntero.",
    },
    maskTouch: {
      en: "A segmentation mask, like the ones my models draw. Drag across it.",
      es: "Una máscara de segmentación, como las que dibujan mis modelos. Arrástrala.",
    },
  },

  publications: {
    title: { en: "Publications", es: "Publicaciones" },
    lines: [
      {
        when: "2026",
        title: {
          en: "Automated breast cancer segmentation in ultrasound images using convolutional neural networks",
          es: "Segmentación automatizada de cáncer de mama en imágenes de ultrasonidos mediante redes neuronales convolucionales",
        },
        detail: {
          en: "Journal article, Publicaciones e Investigación, UNAD. Sole author.",
          es: "Artículo, revista Publicaciones e Investigación, UNAD. Autor único.",
        },
        href: "https://doi.org/10.22490/25394088.10453",
      },
      {
        when: "2024",
        title: {
          en: "Automated breast cancer segmentation in ultrasound images using self-learning deep learning models",
          es: "Segmentación automatizada del cáncer de mama en imágenes de ultrasonido usando modelos de aprendizaje profundo autoaprendientes",
        },
        detail: {
          en: "Book chapter, first author, in Conectando puntos (Ediciones Universidad Simón Bolívar).",
          es: "Capítulo de libro, primer autor, en Conectando puntos (Ediciones Universidad Simón Bolívar).",
        },
        href: "https://doi.org/10.17081/r.book.2025.01.16118",
      },
    ] as Line[],
  },

  talks: {
    title: { en: "Talks", es: "Ponencias" },
    lines: [
      {
        when: { en: "Oct 2026", es: "oct 2026" },
        title: {
          en: "Racial and gender bias in large language models",
          es: "Sesgos raciales y de género en modelos de lenguaje de gran escala",
        },
        detail: { en: "XI International Seminar on Engineering and Design, Unisimón", es: "XI Seminario Internacional de Ingeniería y Diseño, Unisimón" },
      },
      {
        when: { en: "May 2026", es: "may 2026" },
        title: {
          en: "Rethinking machine learning from the low level: a framework in C",
          es: "Replanteando el machine learning desde bajo nivel: un framework en C",
        },
        detail: { en: "1st ACOFI Regional Meeting on Research and Innovation", es: "I Encuentro Regional de Investigación e Innovación ACOFI" },
      },
      {
        when: { en: "Sep 2025", es: "sept 2025" },
        title: { en: "Breast cancer segmentation with deep learning", es: "Segmentación de cáncer de mama con deep learning" },
        detail: { en: "EIEI ACOFI / CLADI, Cartagena", es: "EIEI ACOFI / CLADI, Cartagena" },
      },
      {
        when: { en: "May 2025", es: "may 2025" },
        title: { en: "Breast cancer segmentation with deep learning", es: "Segmentación de cáncer de mama con deep learning" },
        detail: { en: "Expotech UNAD, Bogotá · XXII RedCOLSI Atlántico meeting", es: "Expotech UNAD, Bogotá · XXII Encuentro RedCOLSI Atlántico" },
      },
      {
        when: { en: "Oct 2024", es: "oct 2024" },
        title: { en: "The evolution of AI and competitive programming", es: "La evolución de la IA y la programación competitiva" },
        detail: { en: "Invited talk, IEEE chapters launch, UNITECNAR, Cartagena", es: "Charla invitada, lanzamiento de capítulos IEEE, UNITECNAR, Cartagena" },
      },
      {
        when: { en: "Sep 2024", es: "sept 2024" },
        title: { en: "Breast cancer segmentation with deep learning", es: "Segmentación de cáncer de mama con deep learning" },
        detail: { en: "IX International Meeting on Artificial Intelligence, Unisimón", es: "IX Encuentro Internacional de Inteligencia Artificial, Unisimón" },
      },
      {
        when: { en: "May 2024", es: "may 2024" },
        title: { en: "Breast cancer segmentation with deep learning", es: "Segmentación de cáncer de mama con deep learning" },
        detail: { en: "XVI RedCOLSI Regional Meeting", es: "XVI Encuentro Regional RedCOLSI" },
      },
    ] as Line[],
  },

  teaching: {
    title: { en: "Teaching", es: "Docencia" },
    lines: [
      {
        when: "2026",
        title: { en: "Learn ML, a free route into machine learning", es: "Aprende ML, una ruta gratuita hacia el machine learning" },
        detail: {
          en: "A self-study map on this site, in English and Spanish: five phases, 73 free resources in three priority levels, self-checks and progress you can back up. Adapted from an open course.",
          es: "Un mapa de estudio autodidacta en este sitio, en inglés y español: cinco fases, 73 recursos gratuitos en tres niveles de prioridad, autoevaluaciones y un progreso que puedes respaldar. Adaptado de un curso abierto.",
        },
        href: "https://erickdonado.com/learn/",
      },
      {
        when: { en: "2024–now", es: "2024–hoy" },
        title: { en: "Private classes, Chico Vence Academy", es: "Clases particulares, Academia Chico Vence" },
        detail: {
          en: "Math, geometry, statistics, physics, English and programming, from elementary school students to university.",
          es: "Matemáticas, geometría, estadística, física, inglés y programación, desde primaria hasta la universidad.",
        },
      },
      {
        when: "2024",
        title: { en: "Competitive programming coach, IEEEXtreme", es: "Entrenador de programación competitiva, IEEEXtreme" },
        detail: {
          en: "27 weekly sessions (108 hours) of data structures and algorithms for an IEEE Computer Society team, vacations included.",
          es: "27 sesiones semanales (108 horas) de estructuras de datos y algoritmos para un equipo de IEEE Computer Society, vacaciones incluidas.",
        },
      },
      {
        when: "2023–25",
        title: { en: "Teaching assistant, CAMFI, Unisimón", es: "Monitor académico, CAMFI, Unisimón" },
        detail: {
          en: "Tutoring in algorithms and programming for undergraduates.",
          es: "Tutorías de algoritmos y programación para estudiantes de pregrado.",
        },
      },
      {
        when: "2024",
        title: { en: "Workshop: data analysis and visualization with Python", es: "Taller: análisis y visualización de datos con Python" },
        detail: { en: "IEEE Computer Society, Unisimón chapter", es: "Capítulo IEEE Computer Society, Unisimón" },
      },
      {
        when: "2024",
        title: { en: "Foundations of teaching (120 hours)", es: "Formación en fundamentos básicos para la docencia (120 horas)" },
        detail: { en: "Course, Unisimón Pedagogy Department", es: "Curso, Departamento de Pedagogía, Unisimón" },
      },
    ] as Line[],
  },

  leadership: {
    title: { en: "Leadership and community", es: "Liderazgo y comunidad" },
    lines: [
      {
        when: "2024–25",
        title: { en: "President, IEEE Computational Intelligence Society student chapter", es: "Presidente, capítulo estudiantil IEEE Computational Intelligence Society" },
        detail: { en: "Universidad Simón Bolívar", es: "Universidad Simón Bolívar" },
      },
      {
        when: "2024",
        title: { en: "University Leadership School, 4th edition", es: "Escuela de Liderazgo Universitario, 4.ª edición" },
        detail: { en: "Unisimón student welfare office", es: "Bienestar Universitario, Unisimón" },
      },
      {
        when: "2024",
        title: { en: "Volunteer, Hacktoberfest Barranquilla", es: "Voluntario, Hacktoberfest Barranquilla" },
        detail: { en: "CaribeDev", es: "CaribeDev" },
      },
    ] as Line[],
  },

  projects: {
    title: { en: "Projects", es: "Proyectos" },
    sleeps: {
      en: "Runs on a free server: the first visit can take up to a minute.",
      es: "Corre en un servidor gratis: la primera visita puede tardar hasta un minuto.",
    },
    lines: [
      {
        when: "2026",
        title: { en: "dither-moon", es: "dither-moon" },
        detail: {
          en: "Open-source library: the Moon at its real phase as 1-bit pixel art, from NASA's maps. On npm. It's the moon on this site.",
          es: "Librería de código abierto: la Luna en su fase real como pixel art de 1 bit, a partir de los mapas de la NASA. En npm. Es la luna de este sitio.",
        },
        href: "https://github.com/KanuSaru/dither-moon",
        links: pkg("dither-moon"),
      },
      {
        when: "2026",
        title: { en: "dither-model", es: "dither-model" },
        detail: {
          en: "Open-source library: any STL as 1-bit pixel art that turns on the page, drawn by a small software renderer with no WebGL, plus a CLI that shrinks big CAD files. On npm. It's the Steam Deck on this site.",
          es: "Librería de código abierto: cualquier STL como pixel art de 1 bit que gira en la página, dibujado por un pequeño renderizador por software sin WebGL, más un CLI que reduce archivos CAD grandes. En npm. Es la Steam Deck de este sitio.",
        },
        href: "https://github.com/KanuSaru/dither-model",
        links: pkg("dither-model"),
      },
      {
        when: "2026",
        title: { en: "dither-player", es: "dither-player" },
        detail: {
          en: "Open-source library: a small music player for personal sites, with a 1-bit visualizer and a tab for a playlist. A custom element and a React component. On npm. It's the player on this site.",
          es: "Librería de código abierto: un reproductor de música pequeño para sitios personales, con visualizador de 1 bit y una pestaña para una playlist. Un elemento web y un componente de React. En npm. Es el reproductor de este sitio.",
        },
        href: "https://github.com/KanuSaru/dither-player",
        links: pkg("dither-player"),
      },
      {
        when: "2026",
        title: { en: "leave-a-mark", es: "leave-a-mark" },
        detail: {
          en: "Open-source guestbook for personal sites: a serverless backend on Cloudflare Workers and D1 with anti-bot checks, an admin page to approve messages, and Discord and email alerts. A custom element and a React component. On npm. It's the guestbook on this site.",
          es: "Libro de visitas de código abierto para sitios personales: un backend serverless en Cloudflare Workers y D1 con verificación anti-bots, una página para aprobar mensajes y alertas por Discord y correo. Un elemento web y un componente de React. En npm. Es el libro de visitas de este sitio.",
        },
        href: "https://github.com/KanuSaru/leave-a-mark",
        links: pkg("leave-a-mark"),
      },
      {
        when: "2026",
        title: { en: "still-breathing", es: "still-breathing" },
        detail: {
          en: "Open-source link checker for built sites and Markdown: finds dead links, says where each one is, and opens a GitHub issue once a month. A CLI with no dependencies. On npm. It checks this site every month.",
          es: "Verificador de enlaces de código abierto para sitios y Markdown: encuentra enlaces caídos, dice dónde está cada uno y abre un issue en GitHub una vez al mes. Un CLI sin dependencias. En npm. Revisa este sitio cada mes.",
        },
        href: "https://github.com/KanuSaru/still-breathing",
        links: pkg("still-breathing"),
      },
      {
        when: "2026",
        title: { en: "Living Dex Planner", es: "Living Dex Planner" },
        detail: {
          en: "Plans the fastest way to complete a Pokémon living dex across game generations, with PokéAPI.",
          es: "Planea la forma más rápida de completar una living dex de Pokémon entre generaciones, con PokéAPI.",
        },
        href: "https://dex.erickdonado.com/",
      },
      {
        when: "2026",
        title: { en: "Frostvale SQL", es: "Frostvale SQL" },
        detail: {
          en: "A yearly Christmas SQL competition set in Santa's workshop: fifteen challenges every December, with a live leaderboard, teams, classes and badges. Every answer is also checked on a hidden dataset, and wrong ones say what's off without giving it away. You can try queries in the browser, even offline. In English and Spanish. FastAPI, Postgres on Neon, Render, GitHub Pages.",
          es: "Una competencia anual de SQL de Navidad en el taller de Santa: quince retos cada diciembre, con tabla de posiciones en vivo, equipos, clases e insignias. Cada respuesta se revisa también con datos ocultos, y las incorrectas dicen qué falla sin revelar la solución. Puedes probar consultas en el navegador, incluso sin conexión. En inglés y español. FastAPI, Postgres en Neon, Render, GitHub Pages.",
        },
        href: "https://frostvale.erickdonado.com/",
        sleeps: true,
      },
      {
        when: "2026",
        title: { en: "OTP sign-in API", es: "API de inicio de sesión con OTP" },
        detail: {
          en: "Two-step sign-in with a one-time code by email, revocable JWT sessions and rate limits that a forged X-Forwarded-For header can't get around. Browser tests with Playwright, Docker. FastAPI, SQLAlchemy.",
          es: "Inicio de sesión en dos pasos con un código de un solo uso por correo, sesiones JWT revocables y límites de intentos que no se saltan falsificando el encabezado X-Forwarded-For. Pruebas de navegador con Playwright, Docker. FastAPI, SQLAlchemy.",
        },
        href: "https://otp.erickdonado.com/",
        sleeps: true,
      },
      {
        when: "2026",
        title: { en: "alacena", es: "alacena" },
        detail: {
          en: "Keep track of what's in your kitchen and an LLM writes a recipe that uses only that, plus basics like salt and oil. You never write the prompt: the app builds it from your pantry. FastAPI, PostgreSQL, Groq, Docker.",
          es: "Lleva la cuenta de lo que hay en tu cocina y un LLM escribe una receta que usa solo eso, más básicos como sal y aceite. Nunca escribes el prompt: la app lo arma a partir de tu alacena. FastAPI, PostgreSQL, Groq, Docker.",
        },
        href: "https://alacena.erickdonado.com/",
        sleeps: true,
      },
      {
        when: "2026",
        title: { en: "render-proxy", es: "render-proxy" },
        detail: {
          en: "A Cloudflare Worker that serves my Render apps from erickdonado.com subdomains, past the free plan's two-domain limit, and passes on each visitor's real IP so rate limits still work.",
          es: "Un Cloudflare Worker que sirve mis apps de Render desde subdominios de erickdonado.com, sin el límite de dos dominios del plan gratis, y pasa la IP real de cada visitante para que los límites de intentos sigan funcionando.",
        },
        href: "https://github.com/KanuSaru/render-proxy",
      },
    ] as Line[],
  },

  awards: {
    title: { en: "Competitions and certificates", es: "Competencias y certificados" },
    lines: [
      {
        when: "2026",
        title: { en: "Fundamentals of Generative AI (75 h)", es: "Curso de Fundamentos de Inteligencia Artificial Generativa (75 h)" },
        detail: {
          en: "Universidad Internacional de La Rioja (UNIR), Spain. Grade 9.9/10.",
          es: "Universidad Internacional de La Rioja (UNIR), España. Calificación 9,9/10.",
        },
      },
      { when: "2026", title: { en: "NASA Space Apps Challenge, participant", es: "NASA Space Apps Challenge, participante" } },
      {
        when: "2025",
        title: { en: "NASA Space Apps Challenge, Global Nominee", es: "NASA Space Apps Challenge, nominado global" },
        detail: {
          en: "Challenge “A World Away: Hunting for Exoplanets with AI”.",
          es: "Reto “A World Away: Hunting for Exoplanets with AI”.",
        },
      },
      { when: "2025", title: { en: "GDG Barranquilla “Build with AI” hackathon (48 h)", es: "Hackatón “Build with AI” de GDG Barranquilla (48 h)" } },
      { when: "2025", title: { en: "IEEE certification in web design and development", es: "Certificación IEEE en diseño y desarrollo web" } },
      { when: "2025", title: { en: "COIL “Data and SDGs” with Universidad de Cádiz, Spain", es: "COIL “Datos y ODS” con la Universidad de Cádiz, España" } },
      { when: "2024", title: { en: "IEEEXtreme 18.0, team AngryKittens", es: "IEEEXtreme 18.0, equipo AngryKittens" } },
      { when: "2024", title: { en: "Winner, SolidWorks course contest, IEEE Uniautónoma", es: "Ganador, concurso del curso de SolidWorks, IEEE Uniautónoma" } },
    ] as Line[],
  },

  education: {
    title: { en: "Education", es: "Formación" },
    degree: { en: "Systems Engineering", es: "Ingeniería de Sistemas" },
    school: { en: "Universidad Simón Bolívar, Barranquilla · 2023 – now", es: "Universidad Simón Bolívar, Barranquilla · 2023 – actualidad" },
    notes: [
      { en: "GPA 4.05 / 5.00", es: "Promedio 4.05 / 5.00" },
      {
        en: "Honor roll, Undergraduate Research Excellence (Elite), 2025-2, 2026-1 and 2026-2",
        es: "Cuadro de honor, Excelencia Investigativa en Pregrado (Élite), 2025-2, 2026-1 y 2026-2",
      },
      { en: "English C1", es: "Inglés C1" },
    ] as L[],
  },
};
