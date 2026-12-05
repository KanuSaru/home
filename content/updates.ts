// The updates log: what changed on the site, newest first.
// The sidebar shows the latest three; /updates/ shows them all.
// Add an entry at the top: { date: "2026-11-15", text: { en: "…", es: "…" } }

import type { L } from "./site";

export type Update = { date: string; text: L };

export const updates: Update[] = [
  {
    date: "2026-12-05",
    text: {
      en: "December is here, and so is Frostvale SQL: fifteen Christmas SQL challenges in Santa's workshop. This year there's a warm-up for anyone who has never written a query, and badges for everyone else. On the Work page, my research finally links to its code: I re-ran the breast ultrasound U-Net the right way and took it from 0.65 to 0.79 Dice. Oh, and two new projects: alacena, which writes recipes from what's in your kitchen, and render-proxy, the little worker behind my subdomains.",
      es: "Llegó diciembre y con él Frostvale SQL: quince retos de SQL navideños en el taller de Santa. Este año hay un calentamiento para quien nunca ha escrito una consulta, e insignias para todos los demás. En la página de Trabajo, mi investigación por fin enlaza a su código: volví a evaluar el U-Net de ultrasonido de mama como se debe y lo llevé de 0.65 a 0.79 de Dice. Ah, y dos proyectos nuevos: alacena, que escribe recetas con lo que tienes en la cocina, y render-proxy, el pequeño worker detrás de mis subdominios.",
    },
  },
  {
    date: "2026-12-04",
    text: {
      en: "The Music widget now listens through ListenBrainz instead of Last.fm, and the song playing shows its album cover. At the start of the month it used to say I hadn't played anything; now it admits it's still counting. My apps got their own addresses too: frostvale.erickdonado.com, otp., alacena. and dex. The ones on a free server warn you they can take a minute to wake up.",
      es: "El widget de Música ahora escucha a través de ListenBrainz en vez de Last.fm, y la canción que suena muestra la portada del álbum. Al empezar el mes decía que no había escuchado nada; ahora admite que todavía está contando. Mis apps también estrenan dirección: frostvale.erickdonado.com, otp., alacena. y dex. Las que viven en un servidor gratis avisan que pueden tardar un minuto en despertar.",
    },
  },
  {
    date: "2026-11-26",
    text: {
      en: "A friend's scroll wheel died and he couldn't get around the site, so now there's a scrollbar: on a computer, move the mouse to the right edge and it appears. On phones, a Menu button opens the sidebar from the right, and my name and the language switch stay beside \u201cKanu\u201d. Oh, and the site finally has its own icon.",
      es: "A un amigo se le dañó la rueda del mouse y no podía moverse por el sitio, así que ahora hay barra de desplazamiento: en computador, lleva el mouse al borde derecho y aparece. En celular, un botón de Menú abre la barra lateral desde la derecha, y mi nombre y el cambio de idioma se quedan al lado de \u201cKanu\u201d. Ah, y el sitio por fin tiene su propio ícono.",
    },
  },
  {
    date: "2026-11-18",
    text: {
      en: "My home has its own address now: erickdonado.com. Old links still work and take you here. Two new tools are on the Work page as well: leave-a-mark, the guestbook behind this site, and still-breathing, which checks every link here once a month.",
      es: "Mi hogar ya tiene su propia dirección: erickdonado.com. Los enlaces viejos siguen funcionando y te traen aquí. También hay dos herramientas nuevas en la página de Trabajo: leave-a-mark, el libro de visitas de este sitio, y still-breathing, que revisa cada enlace de aquí una vez al mes.",
    },
  },
  {
    date: "2026-11-13",
    text: {
      en: "Learn ML got easier to follow: time estimates, essentials marked apart from extras, a self-check at the end of each phase, a glossary, and a code to back up your progress. Notes now show their reading time and sections.",
      es: "Aprende ML es más fácil de seguir: tiempos estimados, lo esencial separado de lo extra, una autoevaluación al final de cada fase, un glosario y un código para respaldar tu progreso. Las notas ahora muestran su tiempo de lectura y sus secciones.",
    },
  },
  {
    date: "2026-11-10",
    text: {
      en: "The journal is now a sealed envelope: solve the riddle, the wax seal breaks, and the entries read as handwritten letters. Also: the songs I've played most this month in the Music widget, and longer versions of the two notes for Learn ML.",
      es: "El diario ahora es un sobre sellado: resuelve el acertijo, el sello de cera se rompe y las entradas se leen como cartas escritas a mano. Además: las canciones que más he escuchado este mes en el widget de Música y versiones más completas de las dos notas de Aprende ML.",
    },
  },
  {
    date: "2026-11-02",
    text: {
      en: "Two new notes to read before Learn ML: why machine learning needs maths, and how to learn to code when AI can write it for you.",
      es: "Dos notas nuevas para leer antes de Aprende ML: por qué el machine learning necesita matemáticas y cómo aprender a programar cuando la IA puede hacerlo por ti.",
    },
  },
  {
    date: "2026-11-02",
    text: {
      en: "Every page now has its own Spanish address (/es/…), so the Spanish version can be found and shared. The switch at the top takes you to it.",
      es: "Cada página tiene ahora su propia dirección en español (/es/…), así la versión en español se puede encontrar y compartir. El botón de arriba te lleva a ella.",
    },
  },
  {
    date: "2026-11-02",
    text: {
      en: "New page: Learn ML, a free route into machine learning with checklists that remember your progress.",
      es: "Página nueva: Aprende ML, una ruta gratis hacia el machine learning con listas que recuerdan tu progreso.",
    },
  },
  {
    date: "2026-11-02",
    text: {
      en: 'Meet my daily driver: the Steam Deck. It now turns in 3D on the “Me” page. Drag it around. It’s drawn by dither-model, a new package that turns any STL into 1-bit pixel art.',
      es: 'Les presento a mi compañera: la Steam Deck. Ahora gira en 3D en la página “Yo”; pueden arrastrarla. La dibuja dither-model, un paquete nuevo que convierte cualquier STL en pixel art de 1 bit.',
    },
  },
  {
    date: "2026-11-01",
    text: {
      en: "Brought over ideas from my first site on Nekoweb: a guestbook, this updates log, my mood, the quote under my name, and a button to link to me.",
      es: "Traje ideas de mi primer sitio en Nekoweb: un libro de visitas, este registro de cambios, mi estado de ánimo, la frase bajo mi nombre y un botón para enlazarme.",
    },
  },
  {
    date: "2026-11-01",
    text: {
      en: "A music player in the sidebar. It's its own package now, dither-player, for anyone who wants one.",
      es: "Un reproductor de música en la barra lateral. Ahora es su propio paquete, dither-player, para quien quiera uno.",
    },
  },
  {
    date: "2026-10-31",
    text: {
      en: "Notes are open, starting with how dither-moon draws the Moon. They have an RSS feed too.",
      es: "Las notas están abiertas, empezando por cómo dither-moon dibuja la Luna. También tienen feed RSS.",
    },
  },
  {
    date: "2026-10-31",
    text: {
      en: "The journal has its first entry. Solve the riddle to read it.",
      es: "El diario tiene su primera entrada. Resuelve el acertijo para leerla.",
    },
  },
  {
    date: "2026-10-31",
    text: {
      en: "A Work page, with my CVs to download.",
      es: "Una página de trabajo, con mis CV para descargar.",
    },
  },
];
