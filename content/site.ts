// Everything you read on the site lives here, in English and Spanish.
// Each piece of text is { en, es }. Components only handle layout.

export type L = { en: string; es: string };

// ---------------------------------------------------------------------------
// Accounts for the live widgets. Leave a value empty and its widget says
// "Not connected yet" instead of breaking.
// ---------------------------------------------------------------------------
export const config = {
  // Your ListenBrainz username (listenbrainz.org/user/<username>): public, no key needed.
  listenbrainz: "KanuSaru",
  discordId: "405104130110128150", // read through Lanyard (discord.gg/lanyard)
  goatcounter: "kanu", // kanu.goatcounter.com
  imood: "kanu", // imood.com/users/kanu; set your mood there
  // Your Ko-fi username (ko-fi.com/<username>). Empty hides the Ko-fi links.
  kofi: "kanusaru",
  // The guestbook's Cloudflare Worker (github.com/KanuSaru/leave-a-mark). Empty until it's set up.
  guestbook: {
    api: "https://kanu-guestbook.kanu-guestbook.workers.dev",
    turnstileSiteKey: "0x4AAAAAAFwO-6HKz0TEHupx", // Turnstile's site key (public)
  },
  place: { name: "Barranquilla", lat: 10.9685, lon: -74.7813, timeZone: "America/Bogota" },
  // Your taped photo: put the image in public/ (e.g. public/avatar.jpg) and write its name here.
  avatar: "avatar.jpg",
};

// The music player in the sidebar.
export const music = {
  // Your tracks: put the audio files (mp3 or m4a) in public/music/ and list them in order.
  // e.g. { title: "Night bus", file: "night-bus.mp3" }
  tracks: [] as { title: string; file: string }[],
  // Songs you like: the share link of a public playlist on Apple Music, Spotify or YouTube.
  playlist: "",
};

// The line under the Kanu wordmark
export const epigraph = {
  en: "To travel… to wander… that's my instinct.",
  es: "Viajar… vagar… ese es mi instinto.",
};

export const ui = {
  skip: { en: "Skip to content", es: "Ir al contenido" },
  language: { en: "Language", es: "Idioma" },
  toTop: { en: "Back to top", es: "Volver arriba" },
  menu: { en: "Menu", es: "Menú" },
  close: { en: "Close", es: "Cerrar" },
  pages: { en: "Pages", es: "Páginas" },
  soon: { en: "soon", es: "pronto" },
  locked: { en: "locked", es: "con llave" },
  example: { en: "example", es: "ejemplo" },
  notConnected: { en: "Not connected yet.", es: "Aún sin conectar." },
  unavailable: { en: "Unavailable right now.", es: "No disponible en este momento." },
  madeIn: { en: "Made in Barranquilla, on a Steam Deck", es: "Hecho en Barranquilla, en una Steam Deck" },
  favorite: { en: "all-time favorite", es: "favorito de siempre" },
};

export type NavItem = { id: "home" | "me" | "work" | "notes" | "journal" | "guestbook" | "learn"; label: L; soon?: boolean; locked?: boolean };

export const nav: NavItem[] = [
  { id: "home", label: { en: "Home", es: "Inicio" } },
  { id: "me", label: { en: "Me", es: "Yo" } },
  { id: "work", label: { en: "Work", es: "Trabajo" } },
  { id: "notes", label: { en: "Notes", es: "Notas" } },
  { id: "learn", label: { en: "Learn ML", es: "Aprende ML" } },
  { id: "guestbook", label: { en: "Guestbook", es: "Libro de visitas" } },
  { id: "journal", label: { en: "Journal", es: "Diario" }, locked: true },
];

export const widgets = {
  time: {
    title: { en: "Local time", es: "Hora local" },
    here: { en: "Here in Barranquilla it's", es: "Aquí en Barranquilla son las" },
    same: { en: "Same time as you.", es: "La misma hora que tú." },
    ahead: { en: "You're {n} ahead of me.", es: "Vas {n} adelante de mí." },
    behind: { en: "You're {n} behind me.", es: "Vas {n} atrás de mí." },
    hour: { en: "1 hour", es: "1 hora" },
    hours: { en: "{n} hours", es: "{n} horas" },
  },
  weather: {
    title: { en: "Weather", es: "Clima" },
    humidity: { en: "humidity", es: "humedad" },
  },
  music: {
    title: { en: "Now playing", es: "Sonando" },
    now: { en: "Playing right now", es: "Sonando ahora mismo" },
    last: { en: "Last played {t}", es: "Sonó {t}" },
    via: { en: "via ListenBrainz", es: "vía ListenBrainz" },
  },
  player: {
    title: { en: "Music", es: "Música" },
    // the player's own words (tabs, buttons…) come from dither-player in both languages
    favesText: { en: "Songs I keep coming back to.", es: "Canciones a las que siempre vuelvo." },
    // without tracks of my own, the widget lists what I've played most this month (ListenBrainz)
    topText: { en: "What I've played most this month.", es: "Lo que más he escuchado este mes." },
    topEmpty: { en: "This month's plays are still being counted.", es: "Las escuchas de este mes aún se están contando." },
    plays: { en: "{n} plays", es: "{n} veces" },
    playlist: { en: "My playlist on Spotify", es: "Mi playlist en Spotify" },
    playlistOther: { en: "My playlist", es: "Mi playlist" },
  },
  updates: {
    title: { en: "Updates", es: "Cambios" },
    all: { en: "All updates", es: "Todos los cambios" },
    lede: { en: "What's changed on the site, newest first.", es: "Lo que ha cambiado en el sitio, de lo más reciente a lo más antiguo." },
  },
  mood: {
    title: { en: "Mood", es: "Ánimo" },
    via: { en: "via imood, updated by hand", es: "vía imood, lo actualizo a mano" },
  },
  discord: {
    title: { en: "On Discord", es: "En Discord" },
    online: { en: "Online", es: "En línea" },
    idle: { en: "Away", es: "Ausente" },
    dnd: { en: "Do not disturb", es: "No molestar" },
    offline: { en: "Offline", es: "Desconectado" },
    playing: { en: "Playing {x}", es: "Jugando {x}" },
  },
  visitors: {
    title: { en: "Visitors", es: "Visitantes" },
    note: { en: "people have passed through", es: "personas han pasado por aquí" },
  },
  moon: {
    title: { en: "Today's moon", es: "La luna de hoy" },
    caption: {
      en: "The real phase, right now. Drag it to see the far side.",
      es: "La fase real, ahora mismo. Arrástrala para ver la cara oculta.",
    },
    // the readout's labels, for screen readers
    phaseLabel: { en: "Phase", es: "Fase" },
    litLabel: { en: "Lit", es: "Iluminación" },
    nextFullLabel: { en: "Next full moon", es: "Próxima luna llena" },
    lit: { en: "{n}% lit", es: "{n}% iluminada" },
    fullIn: { en: "Full moon in {n} days", es: "Luna llena en {n} días" },
    fullTonight: { en: "Full moon tonight", es: "Luna llena esta noche" },
    phases: [
      { en: "New moon", es: "Luna nueva" },
      { en: "Waxing crescent", es: "Luna creciente" },
      { en: "First quarter", es: "Cuarto creciente" },
      { en: "Waxing gibbous", es: "Gibosa creciente" },
      { en: "Full moon", es: "Luna llena" },
      { en: "Waning gibbous", es: "Gibosa menguante" },
      { en: "Last quarter", es: "Cuarto menguante" },
      { en: "Waning crescent", es: "Luna menguante" },
    ],
  },
};

// WMO weather codes, as used by Open-Meteo
export const weatherWords: Record<number, L> = {
  0: { en: "clear sky", es: "despejado" },
  1: { en: "mostly clear", es: "mayormente despejado" },
  2: { en: "partly cloudy", es: "parcialmente nublado" },
  3: { en: "overcast", es: "nublado" },
  45: { en: "fog", es: "niebla" },
  48: { en: "fog", es: "niebla" },
  51: { en: "light drizzle", es: "llovizna ligera" },
  53: { en: "drizzle", es: "llovizna" },
  55: { en: "heavy drizzle", es: "llovizna fuerte" },
  61: { en: "light rain", es: "lluvia ligera" },
  63: { en: "rain", es: "lluvia" },
  65: { en: "heavy rain", es: "lluvia fuerte" },
  80: { en: "rain showers", es: "chubascos" },
  81: { en: "rain showers", es: "chubascos" },
  82: { en: "violent showers", es: "chubascos fuertes" },
  95: { en: "thunderstorm", es: "tormenta eléctrica" },
  96: { en: "thunderstorm with hail", es: "tormenta con granizo" },
  99: { en: "thunderstorm with hail", es: "tormenta con granizo" },
};

// ---------------------------------------------------------------------------
// Home
// ---------------------------------------------------------------------------
export const home = {
  intro: {
    en: "I'm Erick Donado, or at least I'm lucky enough to believe so. A product of everything around me, passionate about every kind of art and the wonders of the earth and of space.",
    es: "Soy Erick Donado, o al menos tengo la fortuna de creerlo. Producto de todo lo que me rodea, apasionado por todo tipo de arte y por las maravillas de la tierra y del espacio.",
  },
  sub: {
    en: "I study Systems Engineering at Universidad Simón Bolívar in Barran\u00adquilla and do research on machine learning, mostly for medical images. Lately I'm obsessed with Oxygen Not Included, making tracks on a sampler, and playing chess, not well but with a lot of joy.",
    es: "Estudio Ingeniería de Sistemas en la Universidad Simón Bolívar, en Barran\u00adquilla, e investigo en machine learning, sobre todo para imágenes médicas. Últimamente estoy obsesionado con Oxygen Not Included, haciendo tracks en un sampler y jugando ajedrez, no muy bien pero con mucho gusto.",
  },
  meLink: { en: "More about me", es: "Más sobre mí" },
  scene: {
    label: {
      en: "A white lily in pixel art, slowly opening and closing.",
      es: "Un lirio blanco en pixel art, que se abre y se cierra despacio.",
    },
    hint: {
      en: "Drag to turn the lily.",
      es: "Arrastra para girar el lirio.",
    },
  },
  madeTitle: { en: "Things I've made", es: "Cosas que he hecho" },
  notes: {
    title: { en: "Notes", es: "Notas" },
    text: {
      en: "Academic writing: machine learning, systems, and whatever I'm studying.",
      es: "Escritos académicos: machine learning, sistemas y lo que esté estudiando.",
    },
    empty: { en: "Nothing posted yet.", es: "Aún no hay publicaciones." },
    open: { en: "All notes", es: "Todas las notas" },
  },
  journal: {
    title: { en: "Journal", es: "Diario" },
    text: {
      en: "My personal journal. To read it, you'll have to solve a riddle.",
      es: "Mi diario personal. Para leerlo, tendrás que resolver un acertijo.",
    },
    open: { en: "Try the riddle", es: "Intentar el acertijo" },
  },
};

export type Project = {
  name: L;
  kind: L;
  year: string;
  text: L;
  /** an outside address opens in a new tab; `note` is a note's slug, opened on the site in the page's language */
  links: ({ label: L; href: string; note?: never } | { label: L; note: string; href?: never })[];
};

export const projects: Project[] = [
  {
    name: { en: "Breast cancer segmentation", es: "Segmentación de cáncer de mama" },
    kind: { en: "Research", es: "Investigación" },
    year: "2024–26",
    text: {
      en: "U-Net models that outline tumors in breast ultrasound images. Two publications and five conferences.",
      es: "Modelos U-Net que delinean tumores en imágenes de ultrasonido de mama. Dos publicaciones y cinco congresos.",
    },
    links: [
      { label: { en: "Paper", es: "Artículo" }, href: "https://doi.org/10.22490/25394088.10453" },
      { label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/breast-ultrasound-unet" },
    ],
  },
  {
    name: { en: "Bias in language models", es: "Sesgos en modelos de lenguaje" },
    kind: { en: "Research", es: "Investigación" },
    year: "2026",
    text: {
      en: "How large language models represent Afro-Colombian people, across race and gender.",
      es: "Cómo los modelos de lenguaje representan a las personas afrocolombianas, cruzando raza y género.",
    },
    links: [{ label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/afrocolombian-ai-bias" }],
  },
  {
    name: { en: "dither-moon", es: "dither-moon" },
    kind: { en: "Library", es: "Librería" },
    year: "2026",
    text: {
      en: "The Moon at its real phase as 1-bit pixel art, from NASA's maps. It's the moon on this page.",
      es: "La Luna en su fase real como pixel art de 1 bit, a partir de los mapas de la NASA. Es la luna de esta página.",
    },
    links: [
      { label: { en: "How it works", es: "Cómo funciona" }, note: "how-dither-moon-draws-the-moon" },
      { label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/dither-moon" },
      { label: { en: "npm", es: "npm" }, href: "https://www.npmjs.com/package/dither-moon" },
    ],
  },
  {
    name: { en: "Frostvale SQL", es: "Frostvale SQL" },
    kind: { en: "Game", es: "Juego" },
    year: "2026",
    text: {
      en: "A yearly Christmas SQL competition with a live leaderboard.",
      es: "Una competencia anual de SQL de Navidad con tabla de posiciones en vivo.",
    },
    links: [
      { label: { en: "Play", es: "Jugar" }, href: "https://frostvale.erickdonado.com/" },
      { label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/frostvale-sql" },
    ],
  },
  {
    name: { en: "Living Dex Planner", es: "Living Dex Planner" },
    kind: { en: "Tool", es: "Herramienta" },
    year: "2026",
    text: {
      en: "Plans the fastest way to complete a Pokémon living dex across game generations.",
      es: "Planea la forma más rápida de completar una living dex de Pokémon entre generaciones.",
    },
    links: [
      { label: { en: "Open it", es: "Abrir" }, href: "https://dex.erickdonado.com/" },
      { label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/living-dex-planner" },
    ],
  },
  {
    name: { en: "OTP sign-in API", es: "API de inicio de sesión con OTP" },
    kind: { en: "Backend", es: "Backend" },
    year: "2026",
    text: {
      en: "Sign-in with one-time codes by email and JWT sessions.",
      es: "Inicio de sesión con códigos de un solo uso por correo y sesiones JWT.",
    },
    links: [
      { label: { en: "Try it", es: "Probar" }, href: "https://otp.erickdonado.com/" },
      { label: { en: "Code", es: "Código" }, href: "https://github.com/KanuSaru/otp-auth-fastapi" },
    ],
  },
];

// ---------------------------------------------------------------------------
// Me
// ---------------------------------------------------------------------------
export type Row = { name: string; note: L; star?: boolean };

export const me = {
  title: { en: "Me", es: "Yo" },
  lede: {
    en: "The things I do and the things I love, outside of a CV.",
    es: "Lo que hago y lo que amo, por fuera de una hoja de vida.",
  },
  hello: {
    title: { en: "Hi, I'm Kanu", es: "Hola, soy Kanu" },
    pronouns: { en: "he/him", es: "él" },
    pronounsLabel: { en: "pronouns", es: "pronombres" },
    paras: [
      {
        en: "Kanu is my nickname. On diplomas, papers and paperwork I'm Erick Fabián Donado Fonseca; here, Kanu is fine. KanuSaru came from words I heard in other languages at some point and thought sounded good.",
        es: "Kanu es mi apodo. En diplomas, papers y documentos soy Erick Fabián Donado Fonseca; aquí, Kanu está bien. KanuSaru viene de palabras que en algún momento escuché en otros idiomas y pensé que sonaban bien.",
      },
      {
        en: "I live in Barranquilla, but I've never held on to one place, like a nomad. The best time of my life was in Chile, years ago, when I got to explore that beautiful country with my father.",
        es: "Vivo en Barranquilla, pero nunca me he aferrado a un sitio, como un nómada. La mejor época de mi vida fue en Chile, hace bastantes años, cuando tuve la fortuna de explorar ese bello país junto a mi padre.",
      },
    ],
  },
  music: {
    title: { en: "Music", es: "Música" },
    text: {
      en: "All over the place: hip-hop, jazz, house, rock and more, with seasons where I listen to classical.",
      es: "Muy variada: hip-hop, jazz, house, rock y más, con temporadas en las que escucho música clásica.",
    },
    rows: [
      {
        name: "Loving",
        note: {
          en: "The self-titled album by Loving. My favorite album, by a long way.",
          es: "El álbum homónimo de Loving. Mi álbum favorito, por mucho.",
        },
        star: true,
      },
    ] as Row[],
  },
  sampler: {
    title: { en: "On the sampler", es: "En el sampler" },
    text: {
      en: "I recently got an EP-133 K.O. II and I've already made a few tracks I'm proud of. I'm getting better little by little. The goal is to play live, maybe a set with some improvisation on the sampler, not exactly as a DJ.",
      es: "Hace poco compré el EP-133 K.O. II y ya hice algunos tracks de los que me siento orgulloso. Poco a poco voy mejorando. La meta es tocar en vivo, quizás un set con algo de improvisación en el sampler, no necesariamente como DJ.",
    },
  },
  // the Steam Deck panel; the turning model is Valve's official CAD, simplified (public/models/)
  deck: {
    title: { en: "Daily driver", es: "Mi compañera" },
    text: {
      en: "This whole site was made on a Steam Deck. It's the computer I use every day: I code, study, do research and, obviously, play on it.",
      es: "Esta página la hice en una Steam Deck. Es el computador que uso todos los días: en ella programo, estudio, investigo y, obviamente, juego.",
    },
    rows: [
      {
        name: { en: "Steam Deck", es: "Steam Deck" },
        note: { en: "The machine, for everything.", es: "La máquina, para todo." },
      },
      {
        name: { en: "SteamOS", es: "SteamOS" },
        note: { en: "The system it comes with. Built on Arch.", es: "El sistema que trae de fábrica. Basado en Arch." },
      },
      {
        name: { en: "Arch, in a distrobox", es: "Arch, en una distrobox" },
        note: {
          en: "Where I code: a full Arch container living on top of SteamOS.",
          es: "Es donde programo: una versión completa de Arch en un contenedor, encima del sistema operativo.",
        },
      },
    ],
    model: { en: "Steam Deck, turning slowly. Drag it to turn it.", es: "Steam Deck, girando despacio. Arrástrala para girarla." },
    credit: { en: "3D model:", es: "Modelo 3D:" },
    creditBy: { en: "by Valve", es: "de Valve" },
    simplified: { en: "simplified", es: "simplificado" },
  },
  games: {
    title: { en: "Games", es: "Juegos" },
    rows: [
      {
        name: "Wakfu",
        note: { en: "5,000+ hours, 2,000 of them on Steam.", es: "Más de 5.000 horas, 2.000 de ellas en Steam." },
      },
      {
        name: "The Binding of Isaac",
        note: { en: "Platinumed it once. Doing it again.", es: "Lo platiné una vez. Voy por la segunda." },
      },
      {
        name: "Terraria",
        note: {
          en: "Lost my forever-world when I changed PCs. It wasn't saved to the cloud.",
          es: "Perdí mi mundo de siempre al cambiar de PC. No estaba guardado en la nube.",
        },
      },
    ] as Row[],
  },
  oni: {
    title: { en: "Oxygen Not Included", es: "Oxygen Not Included" },
    text: {
      en: "The game I've fallen for and become obsessed with. It's a sandbox, but it has so many systems you need to understand that it's almost a pure engineering game, with cute characters and details that make each new problem fun to solve. One of the most challenging games I've ever played.",
      es: "El juego que estoy amando y con el que me he llegado a obsesionar. Es un sandbox, pero tiene tantos sistemas que tienes que comprender que es casi un juego puramente de ingeniería, con personajes lindos y detalles que hacen divertido resolver los problemas que se presentan cada tanto. De los juegos más desafiantes que he jugado.",
    },
    thesis: {
      en: "I'm seriously thinking about writing my thesis on its systems and how they relate to real-life ones.",
      es: "Estoy pensando seriamente en hacer mi tesis sobre sus sistemas y cómo se relacionan con los de la vida real.",
    },
  },
  reading: {
    title: { en: "Reading", es: "Lectura" },
    rows: [
      {
        name: "Omoide Emanon & Sasurai Emanon",
        note: {
          en: "The novel and manga that has moved me most in my whole life. There was truly a before and after. My favorite work, no doubt, and Emanon is the character I identify with most.",
          es: "La novela y manga que más me ha tocado en toda mi vida. De verdad hubo un antes y un después. Mi obra favorita sin duda, y Emanon es el personaje con el que más me identifico.",
        },
        star: true,
      },
    ] as Row[],
    text: {
      en: "I also read a lot that isn't academic, mostly mystery and detective books.",
      es: "También leo mucho que no es académico, sobre todo libros de misterio y detectives.",
    },
  },
  chess: {
    title: { en: "Chess", es: "Ajedrez" },
    text: {
      en: "The sport I play most. I'm not very good, but I enjoy it a lot, and I love the brilliant moments in every game. Grandmaster games, obviously; mine aren't that good. Chess tends to be very romantic.",
      es: "El deporte que más practico. No soy muy bueno, pero lo disfruto mucho, y aprecio los momentos brillantes de cada partida. Partidas entre grandes maestros, claro; las mías no son tan buenas. El ajedrez suele ser muy romántico.",
    },
  },
  dream: {
    title: { en: "A dream", es: "Un sueño" },
    text: {
      en: "My biggest dream is to teach, or to lead the education of young people who really want to get everything they can out of themselves. It's something I missed growing up: a mentor to guide me and push me to give everything, to build my foundations and make things with a positive impact on the world.",
      es: "Mi mayor sueño es educar, o ser la cabeza que coordine la educación de jóvenes que realmente quieran explotar su potencial. Es algo que me faltó de joven: un mentor que me guiara y exprimiera todo de mí para formar mis bases y desarrollar cosas con un impacto positivo en el mundo.",
    },
    more: {
      en: "I really mean it. I wish education worked that way, built around the real interests of the people receiving it.",
      es: "Lo digo de verdad. Quisiera que la educación fuera así, potenciando los verdaderos intereses de quienes la reciben.",
    },
  },
  gallery: {
    title: { en: "Gallery", es: "Galería" },
    text: {
      en: "Empty for now. Art I make will live here.",
      es: "Vacía por ahora. Aquí vivirá el arte que haga.",
    },
  },
};

// ---------------------------------------------------------------------------
// Journal (the riddle itself is in content/journal.ts)
// ---------------------------------------------------------------------------
export const journalText = {
  title: { en: "Journal", es: "Diario" },
  lede: {
    en: "My personal journal. It's sealed: solve the riddle to read it.",
    es: "Mi diario personal. Está sellado: resuelve el acertijo para leerlo.",
  },
  riddle: { en: "The riddle", es: "El acertijo" },
  answer: { en: "Your answer", es: "Tu respuesta" },
  hint: {
    en: "Capitals, accents and punctuation don't matter.",
    es: "No importan las mayúsculas, las tildes ni la puntuación.",
  },
  open: { en: "Open the journal", es: "Abrir el diario" },
  opening: { en: "Opening…", es: "Abriendo…" },
  wrong: { en: "That's not it. Try another answer.", es: "No es eso. Prueba otra respuesta." },
  soon: { en: "The riddle is coming soon.", es: "El acertijo llega pronto." },
  count: { en: "{n} sealed entries, the latest from {d}.", es: "{n} entradas selladas, la más reciente del {d}." },
  countOne: { en: "1 sealed entry, from {d}.", es: "1 entrada sellada, del {d}." },
  none: { en: "Nothing sealed yet.", es: "Aún no hay nada sellado." },
  opened: {
    en: "Unsealed. Entries written in both languages follow the language switch.",
    es: "Abierto. Las entradas escritas en ambos idiomas siguen el selector de idioma.",
  },
  lockAgain: { en: "Seal it again", es: "Volver a sellar" },
};

// the 404 page
export const notFoundText = {
  title: { en: "This page wandered off", es: "Esta página se fue a vagar" },
  text: {
    en: "There's nothing at this address. It may have moved, or the link may have a typo.",
    es: "No hay nada en esta dirección. Puede que se haya movido, o que el enlace tenga un error.",
  },
  home: { en: "Back to the start", es: "Volver al inicio" },
};

export const notesText = {
  title: { en: "Notes", es: "Notas" },
  lede: {
    en: "Academic writing: machine learning, systems, and whatever I'm studying.",
    es: "Escritos académicos: machine learning, sistemas y lo que esté estudiando.",
  },
  empty: { en: "Nothing posted yet.", es: "Aún no hay publicaciones." },
  all: { en: "All notes", es: "Todas las notas" },
  // shown on a note that only exists in the other language
  onlyTag: { en: "in Spanish", es: "en inglés" },
  onlyNotice: { en: "This note is only in Spanish.", es: "Esta nota solo está en inglés." },
  latest: { en: "Latest", es: "Lo más reciente" },
  minutes: { en: "{n} min read", es: "{n} min de lectura" },
  toc: { en: "In this note", es: "En esta nota" },
  anchor: { en: "Link to this section", es: "Enlace a esta sección" },
  // the reader's choices on a note (lib/reader.ts)
  reader: { en: "How the note looks", es: "Cómo se ve la nota" },
  sans: { en: "Sans", es: "Sans" },
  serif: { en: "Serif", es: "Serif" },
  mono: { en: "Mono", es: "Mono" },
  // starts with what the button shows, so voice control finds it by its text
  font: { en: "Aa {now}: change the font to {next}", es: "Aa {now}: cambiar la fuente a {next}" },
  theme: { en: "Theme: {now}. Change to {next}", es: "Tema: {now}. Cambiar a {next}" },
  dark: { en: "Dark", es: "Oscuro" },
  paper: { en: "Paper", es: "Papel" },
  light: { en: "Light", es: "Claro" },
  comments: { en: "Comments", es: "Comentarios" },
  // a note that's part of a series (content/series.ts)
  seriesPart: { en: "Part {n} of {m} of the series", es: "Parte {n} de {m} de la serie" },
  seriesAll: { en: "The series", es: "La serie" },
  seriesPrev: { en: "Previous", es: "Anterior" },
  seriesNext: { en: "Next", es: "Siguiente" },
  seriesStep: { en: "Part {n}", es: "Parte {n}" },
  seriesSoon: { en: "out {date}", es: "sale el {date}" },
  seriesHere: { en: "you're here", es: "estás aquí" },
  // the "Try this" experiments in a note's figures, counted on Learn ML
  experiments: { en: "experiments {d}/{n}", es: "experimentos {d}/{n}" },
  // a term from Learn ML's glossary, shown in a note
  termMore: { en: "In Learn ML: {module} →", es: "En Aprende ML: {module} →" },
  rss: { en: "RSS feed", es: "Feed RSS" },
  rssHint: {
    en: "Paste it into a feed reader to get new notes as they come out.",
    es: "Pégalo en un lector de feeds para recibir las notas nuevas cuando salgan.",
  },
};

export const guestbookText = {
  title: { en: "Guestbook", es: "Libro de visitas" },
  lede: {
    en: "Say hi, leave a link to your site, or anything else. I read every message before it shows up here.",
    es: "Saluda, deja el enlace a tu sitio o lo que quieras. Leo cada mensaje antes de que aparezca aquí.",
  },
  signTitle: { en: "Sign it", es: "Fírmalo" },
  name: { en: "Name", es: "Nombre" },
  website: { en: "Your site (optional)", es: "Tu sitio (opcional)" },
  message: { en: "Message", es: "Mensaje" },
  send: { en: "Sign", es: "Firmar" },
  sending: { en: "Sending…", es: "Enviando…" },
  sent: {
    en: "Thanks! Your message will show up here once I've read it.",
    es: "¡Gracias! Tu mensaje aparecerá aquí cuando lo lea.",
  },
  missing: { en: "Write your name and a message.", es: "Escribe tu nombre y un mensaje." },
  waitCheck: { en: "Wait a moment for the check below to finish.", es: "Espera un momento a que termine la verificación de abajo." },
  checkFailed: { en: "The anti-bot check didn't pass. Try again.", es: "La verificación anti-bots no pasó. Inténtalo de nuevo." },
  tooMany: { en: "That's a lot of messages for one hour. Try again later.", es: "Son muchos mensajes en una hora. Inténtalo más tarde." },
  failed: { en: "Something went wrong. Try again in a while.", es: "Algo salió mal. Inténtalo en un rato." },
  messagesTitle: { en: "Messages", es: "Mensajes" },
  reply: { en: "Kanu replied", es: "Kanu respondió" },
  empty: { en: "No messages yet. Be the first!", es: "Aún no hay mensajes. ¡Sé el primero!" },
  loading: { en: "Loading…", es: "Cargando…" },
  unavailable: { en: "The messages can't be loaded right now.", es: "Los mensajes no se pueden cargar ahora." },
  soon: { en: "The guestbook opens soon.", es: "El libro de visitas abre pronto." },
  linkTitle: { en: "Link to me", es: "Enlázame" },
  linkText: {
    en: "Want my button on your site? Copy this.",
    es: "¿Quieres mi botón en tu sitio? Copia esto.",
  },
  copy: { en: "Copy", es: "Copiar" },
  copied: { en: "Copied", es: "Copiado" },
};
