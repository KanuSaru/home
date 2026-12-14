// The updates log: what changed on the site, newest first.
// The sidebar shows the latest three; /updates/ shows them all.
// Add an entry at the top: { date: "2026-11-15", text: { en: "…", es: "…" } }
// One entry per date: if the top entry already has today's date, add to its text.
// A long entry also gets `short`, a sentence or two that the sidebar shows instead.

import type { L } from "./site";

export type Update = { date: string; text: L; short?: L };

export const updates: Update[] = [
  {
    date: "2026-12-13",
    short: {
      en: "Notes now have foldable contents, a # link on every heading, and comments at the end. The maths note became part 1 of a series.",
      es: "Las notas ahora tienen índice plegable, un # para enlazar cada título y comentarios al final. La nota de matemáticas pasó a ser la parte 1 de una serie.",
    },
    text: {
      en: "Notes picked up a few things I liked on other blogs. Each one opens with its contents, which you can fold away, and on a wide screen a copy follows you down the sidebar and marks where you are. Every heading has a # you can use to link straight to that section. At the end of each note you can now leave a comment with just your name, the same way you sign the guestbook; comments show up once I've read them. Speaking of the guestbook, my replies now appear under your messages. The maths note became part 1 of a series, From maths to language models: part 2 is out December 16, and the box at the end tells you what comes next. Learn ML has new modules and projects you can tick off.",
      es: "Las notas estrenan algunas cosas que me gustaban de otros blogs. Cada una abre con su índice, que puedes plegar, y en una pantalla ancha una copia te acompaña en la barra lateral y marca por dónde vas. Cada título tiene un # para enlazar directo a esa sección. Al final de cada nota ya puedes dejar un comentario solo con tu nombre, igual que cuando firmas el libro de visitas; los comentarios aparecen cuando los leo. Y hablando del libro de visitas, ahora mis respuestas salen debajo de tus mensajes. La nota de matemáticas pasó a ser la parte 1 de una serie, De las matemáticas a los modelos de lenguaje: la parte 2 sale el 16 de diciembre, y el recuadro del final te dice cuál sigue. Aprende ML tiene módulos nuevos y proyectos que puedes ir marcando.",
    },
  },
  {
    date: "2026-12-05",
    short: {
      en: "Frostvale is here, with a warm-up if you've never written SQL. The Music widget moved to ListenBrainz, and the Work page has new projects.",
      es: "Llegó Frostvale, con un calentamiento si nunca has escrito SQL. El widget de Música se pasó a ListenBrainz, y en Trabajo hay proyectos nuevos.",
    },
    text: {
      en: "December is here, and with it Frostvale: if you've never written SQL, this year there's a warm-up, so no excuses. Meanwhile I gave the site a once-over: Last.fm now wants Pro to use its API, so the Music widget moved to ListenBrainz, picked up album covers on the way, and no longer says I haven't listened to anything at the start of the month. On the Work page there are new projects and, at last, links to my research. Oh, and my projects have their own addresses now, like frostvale.erickdonado.com.",
      es: "Diciembre llegó, y con él Frostvale: si nunca has escrito SQL, este año hay un calentamiento, así que no hay excusa. Mientras tanto le di una vuelta al sitio: Last.fm ahora pide Pro para usar su API, así que el widget de Música se pasó a ListenBrainz, de paso ganó portadas y ya no dice que no he escuchado nada a principio de mes. En Trabajo hay proyectos nuevos y, por fin, enlaces a lo que investigo. Ah, y mis proyectos estrenan dirección propia, como frostvale.erickdonado.com.",
    },
  },
  {
    date: "2026-11-26",
    short: {
      en: "There's a scrollbar now (move the mouse to the right edge), a Menu button on phones, and the site has its own icon.",
      es: "Ahora hay barra de desplazamiento (lleva el mouse al borde derecho), un botón de Menú en el celular, y el sitio tiene su propio ícono.",
    },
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
    date: "2026-11-09",
    text: {
      en: "The journal is now a sealed envelope: solve the riddle, the wax seal breaks, and the entries read as handwritten letters. Also: the songs I've played most this month in the Music widget, a new note on how to learn to code when AI can write it for you, and a longer one on maths.",
      es: "El diario ahora es un sobre sellado: resuelve el acertijo, el sello de cera se rompe y las entradas se leen como cartas escritas a mano. Además: las canciones que más he escuchado este mes en el widget de Música, una nota nueva sobre cómo aprender a programar cuando la IA puede hacerlo por ti, y una versión más completa de la de matemáticas.",
    },
  },
  {
    date: "2026-11-02",
    text: {
      en: "Meet my daily driver: the Steam Deck. It now turns in 3D on the “Me” page. Drag it around. It’s drawn by dither-model, a new package that turns any STL into 1-bit pixel art. New page too: Learn ML, a free route into machine learning with checklists that remember your progress, and a note to read before it: why machine learning needs maths. And every page now has its own Spanish address (/es/…), so the Spanish version can be found and shared. The switch at the top takes you to it.",
      es: "Les presento a mi compañera: la Steam Deck. Ahora gira en 3D en la página “Yo”; pueden arrastrarla. La dibuja dither-model, un paquete nuevo que convierte cualquier STL en pixel art de 1 bit. También hay página nueva: Aprende ML, una ruta gratis hacia el machine learning con listas que recuerdan tu progreso, y una nota para leer antes: por qué el machine learning necesita matemáticas. Y cada página tiene ahora su propia dirección en español (/es/…), así la versión en español se puede encontrar y compartir. El botón de arriba te lleva a ella.",
    },
  },
  {
    date: "2026-11-01",
    text: {
      en: "Brought over ideas from my first site on Nekoweb: a guestbook, this updates log, my mood, the quote under my name, and a button to link to me. There's also a music player in the sidebar, now its own package, dither-player, for anyone who wants one.",
      es: "Traje ideas de mi primer sitio en Nekoweb: un libro de visitas, este registro de cambios, mi estado de ánimo, la frase bajo mi nombre y un botón para enlazarme. También hay un reproductor de música en la barra lateral, que ahora es su propio paquete, dither-player, para quien quiera uno.",
    },
  },
  {
    date: "2026-10-31",
    text: {
      en: "A Work page, with my CVs to download. The journal has its first entry: solve the riddle to read it. And notes are open, starting with how dither-moon draws the Moon. They have an RSS feed too.",
      es: "Una página de trabajo, con mis CV para descargar. El diario tiene su primera entrada: resuelve el acertijo para leerla. Y las notas están abiertas, empezando por cómo dither-moon dibuja la Luna. También tienen feed RSS.",
    },
  },
];
