// The ML field guide on /learn/: a free, self-taught route into machine learning.
// The background reads are notes on the site (content/notes/).
// Each piece of text is { en, es }. Resource names stay as their authors wrote them.

import type { L } from "./site";

export type ResType = "course" | "video" | "docs" | "practice" | "book" | "read" | "tool";
// level: 1 essential (the main path), 2 reinforcement (another take or more practice), 3 go deeper (beyond what the route needs)
export type Level = 1 | 2 | 3;
// n: the item's slot, which is what visitors' progress is saved under. See "Slots" at the bottom of the file.
export type Resource = { n: number; name: string; url: string; type: ResType; desc: L; start?: boolean; level: Level };
export type Check = L & { n: number };
export type Term = { term: L; def: L };
export type Module = {
  id: string;
  title: L;
  chips: { label: L; key?: boolean }[];
  idea: L;
  body?: L;
  terms?: Term[];
  res: Resource[];
  notes?: string[]; // my notes on this module (content/notes/, by address); each shows once its date has come
  retired?: number[]; // slots of resources taken out, never to be given again
};
export type Phase = {
  id: string;
  n: string;
  title: L;
  short: L;
  when: L;
  time: L;
  check: Check[];
  retiredChecks?: number[];
  lead: L;
  meta: L[];
  extra?: "maths" | "ai";
  build: L;
  modules: Module[];
};

const KA = "https://www.khanacademy.org/math/";

// r(slot, name, url, type, English, Spanish, start here?, level). Without a level it's essential.
const r = (n: number, name: string, url: string, type: ResType, en: string, es: string, start = false, level: Level = 1): Resource => ({
  n,
  name,
  url,
  type,
  desc: { en, es },
  ...(start ? { start: true } : {}),
  level,
});
const t = (en: string, enDef: string, es: string, esDef: string): Term => ({ term: { en, es }, def: { en: enDef, es: esDef } });
const c = (en: string, es: string, key = false) => ({ label: { en, es }, ...(key ? { key: true } : {}) });

export const learn = {
  title: { en: "Learn ML", es: "Aprende ML" },
  lede: {
    en: "A free, self-taught route into machine learning, put in order. Tick things off as you go; your progress stays in your browser.",
    es: "Una ruta gratis y autodidacta hacia el machine learning, puesta en orden. Marca lo que vayas terminando; tu progreso se queda en tu navegador.",
  },
  intro: {
    en: "This is a map, not a course. The teaching comes from the best free material online, in a deliberate order, with each idea explained in one plain sentence before you dive in.",
    es: "Esto es un mapa, no un curso. Lo que enseña es el mejor material gratuito de internet, en un orden pensado, con cada idea explicada en una frase sencilla antes de entrar.",
  },
  // the idea the whole route rests on, shown before anything else
  auto: {
    title: { en: "Being autodidactic is the whole skill", es: "Ser autodidacta es toda la habilidad" },
    paras: [
      {
        en: "An autodidact is someone who teaches themselves. It's a habit, not a talent: read or watch a little, then immediately try it with your own hands before moving on.",
        es: "Un autodidacta es alguien que se enseña a sí mismo. Es un hábito, no un talento: lee o mira un poco, y de inmediato pruébalo con tus propias manos antes de seguir.",
      },
      {
        en: "Watching someone solve a problem feels like learning, but understanding doesn't stick until you get stuck and work your way out. Every resource below is something to use actively: pause the video and code along, redo the maths on paper, break the example and fix it. If a section feels too hard, drop back one level rather than pushing through confused.",
        es: "Ver a alguien resolver un problema se siente como aprender, pero la comprensión no se queda hasta que te atascas y sales por tu cuenta. Cada recurso de abajo es para usarlo activamente: pausa el video y programa a la par, rehaz las matemáticas en papel, rompe el ejemplo y arréglalo. Si una sección se siente muy difícil, baja un nivel en vez de seguir adelante confundido.",
      },
    ],
  },
  facts: {
    cost: { en: "Cost", es: "Costo" },
    free: { en: "Free", es: "Gratis" },
    for: { en: "For", es: "Para" },
    beginners: { en: "Beginners", es: "Todos" },
    phases: { en: "Phases", es: "Fases" },
    resources: { en: "Resources", es: "Recursos" },
  },
  progress: {
    title: { en: "Your progress", es: "Tu progreso" },
    count: { en: "{d} of {n} essential steps done", es: "{d} de {n} pasos esenciales listos" },
    extras: { en: "Extras: {d} of {n}", es: "Extras: {d} de {n}" },
    next: { en: "Up next", es: "Lo que sigue" },
    allDone: { en: "Every essential ticked off. Go build something.", es: "Todos los esenciales marcados. Ahora a construir algo." },
    search: { en: "Search topics, terms, resources", es: "Buscar temas, términos, recursos" },
    hide: { en: "Hide finished", es: "Ocultar lo terminado" },
    reset: { en: "Reset progress", es: "Borrar progreso" },
    // the notes' experiments live in the same progress, so they go too
    confirm: { en: "Click again to erase, experiments in the notes included", es: "Clic otra vez para borrar, también los experimentos de las notas" },
    none: { en: "Nothing matches that search.", es: "Nada coincide con esa búsqueda." },
    found: { en: "{n} modules match", es: "{n} módulos coinciden" },
    found1: { en: "1 module matches", es: "1 módulo coincide" },
    modules: { en: "{n} modules", es: "{n} módulos" },
  },
  // every resource has one of three levels; the progress bar counts the essentials
  levels: {
    title: { en: "What to do first", es: "Qué hacer primero" },
    optional: { en: "optional module", es: "módulo opcional" },
    list: [
      {
        tag: { en: "essential", es: "esencial" },
        text: { en: "The main path. Do only these and you still finish the route.", es: "El camino principal. Si solo haces estos, igual terminas la ruta." },
      },
      {
        tag: { en: "reinforcement", es: "refuerzo" },
        text: { en: "Another explanation or more practice, for when the essential one didn't click.", es: "Otra explicación o más práctica, para cuando el esencial no bastó." },
      },
      {
        tag: { en: "go deeper", es: "profundizar" },
        text: { en: "Beyond what the route needs. Leave it for later without losing anything.", es: "Más allá de lo que la ruta necesita. Déjalo para después sin perder nada." },
      },
    ],
  },
  route: { en: "The route", es: "La ruta" },
  // times are estimates for about an hour a day; phases 01 and 02 run at the same time
  pace: {
    total: { en: "About 12 to 17 months in all, at an hour a day.", es: "Unos 12 a 17 meses en total, a una hora diaria." },
    note: { en: "Estimates, not deadlines. Go at your own pace.", es: "Son estimados, no plazos. Ve a tu ritmo." },
    perDay: { en: "at 1 h a day", es: "a 1 h diaria" },
  },
  // progress lives in one browser; a code carries it to another, or keeps it safe
  backup: {
    title: { en: "Back up or move my progress", es: "Guardar o mover mi progreso" },
    text: {
      en: "Your progress is saved only in this browser. Copy this code and keep it somewhere safe. Paste it here on another device, or after clearing your browser, to get everything back.",
      es: "Tu progreso se guarda solo en este navegador. Copia este código y guárdalo en un lugar seguro. Pégalo aquí en otro dispositivo, o después de limpiar tu navegador, para recuperar todo.",
    },
    yours: { en: "Your code", es: "Tu código" },
    copy: { en: "Copy", es: "Copiar" },
    copied: { en: "Copied", es: "Copiado" },
    paste: { en: "Paste a code", es: "Pega un código" },
    load: { en: "Load", es: "Cargar" },
    loaded: { en: "Loaded. {n} ticks are now on this device.", es: "Cargado. Ahora hay {n} marcas en este dispositivo." },
    bad: { en: "That doesn't look like a progress code.", es: "Eso no parece un código de progreso." },
    empty: { en: "Nothing ticked yet, so there's nothing to save.", es: "Aún no has marcado nada, así que no hay qué guardar." },
  },
  glossary: {
    title: { en: "Glossary", es: "Glosario" },
    lede: { en: "Every term the route defines, in one place.", es: "Todos los términos que define la ruta, en un solo lugar." },
    count: { en: "{n} terms", es: "{n} términos" },
    filter: { en: "Filter terms", es: "Filtrar términos" },
    from: { en: "from", es: "de" },
    none: { en: "No term matches that.", es: "Ningún término coincide." },
  },
  // each phase ends with a short self-check before moving on
  check: {
    title: { en: "Check yourself before moving on", es: "Compruébalo antes de seguir" },
    text: {
      en: "Tick what you can really do, without looking it up. Anything you can't yet is where to go back.",
      es: "Marca lo que de verdad puedes hacer, sin buscarlo. Lo que todavía no, es a donde hay que volver.",
    },
  },
  fold: {
    open: { en: "Open", es: "Abrir" },
    close: { en: "Close", es: "Cerrar" },
    resume: { en: "Continue where I left off", es: "Continuar donde quedé" },
  },
  // when the links and the order were last checked by hand (YYYY-MM-DD)
  reviewed: {
    date: "2026-12-09",
    label: { en: "Last reviewed {d}.", es: "Revisado por última vez el {d}." },
    report: { en: "Found a dead link or something out of date?", es: "¿Encontraste un enlace caído o algo desactualizado?" },
    guestbook: { en: "Tell me in the guestbook", es: "Avísame en el libro de visitas" },
  },
  how: {
    title: { en: "How to use it", es: "Cómo usarlo" },
    items: [
      {
        title: { en: "The order is the point", es: "El orden es lo importante" },
        text: {
          en: "Maths and code together, then data science, then deep learning, then LLMs. Jumping ahead leaves you copying code you can't debug.",
          es: "Mate y código a la vez, luego ciencia de datos, luego deep learning, luego LLMs. Saltarse pasos te deja copiando código que no sabes depurar.",
        },
      },
      {
        title: { en: "Build from day one", es: "Construye desde el día uno" },
        text: {
          en: "Each phase ends with a small project, and it counts toward your progress like any essential. Finishing small things teaches more than starting another course.",
          es: "Cada fase termina con un proyecto pequeño, y cuenta para tu progreso como cualquier esencial. Terminar cosas pequeñas enseña más que empezar otro curso.",
        },
      },
    ],
    reads: { en: "Read first", es: "Para leer primero" },
    // notes in content/notes/, linked by their address
    readNotes: ["why-machine-learning-needs-maths", "learning-to-code-when-ai-can-write-it"],
  },
  labels: {
    phase: { en: "Phase", es: "Fase" },
    step: { en: "Step {n}", es: "Paso {n}" },
    start: { en: "start here", es: "empieza aquí" },
    build: { en: "Build this", es: "Construye esto" },
    project: { en: "Project", es: "Proyecto" },
    notes: { en: "My notes on this", es: "Mis notas sobre esto" },
    buildNote: {
      en: "It counts toward your progress. Tick it when it works, not when it's perfect.",
      es: "Cuenta para tu progreso. Márcalo cuando funcione, no cuando esté perfecto.",
    },
    inside: { en: "Modules in this phase", es: "Módulos de esta fase" },
    types: {
      course: { en: "course", es: "curso" },
      video: { en: "video", es: "video" },
      docs: { en: "docs", es: "docs" },
      practice: { en: "practice", es: "práctica" },
      book: { en: "book", es: "libro" },
      read: { en: "read", es: "lectura" },
      tool: { en: "tool", es: "herramienta" },
    } satisfies Record<ResType, L>,
  },
  maths: {
    weightsTitle: { en: "How much of each you need", es: "Cuánto necesitas de cada una" },
    weights: [
      { label: { en: "Statistics · 1/2", es: "Estadística · 1/2" }, share: 50 },
      { label: { en: "Linear algebra · 1/3", es: "Álgebra lineal · 1/3" }, share: 33 },
      { label: { en: "Calculus", es: "Cálculo" }, share: 17 },
    ],
    climbTitle: { en: "The Khan Academy climb", es: "La escalada en Khan Academy" },
    steps: [
      {
        courses: [
          { name: { en: "Algebra 2", es: "Álgebra 2" }, url: KA + "algebra2" },
          { name: { en: "High-school statistics", es: "Estadística de bachillerato" }, url: KA + "probability" },
        ],
        text: { en: "Run both at once: algebra is the toolkit, stats teaches reasoning about chance.", es: "Las dos a la vez: el álgebra es la caja de herramientas, la estadística enseña a razonar sobre el azar." },
      },
      {
        courses: [{ name: { en: "Pre-calculus", es: "Precálculo" }, url: KA + "precalculus" }],
        text: { en: "Functions and graphs, the bridge into calculus.", es: "Funciones y gráficas, el puente hacia el cálculo." },
      },
      {
        courses: [
          { name: { en: "Calculus 1", es: "Cálculo 1" }, url: KA + "calculus-1" },
          { name: { en: "College algebra", es: "Álgebra universitaria" }, url: KA + "college-algebra" },
          { name: { en: "Linear algebra", es: "Álgebra lineal" }, url: KA + "linear-algebra" },
        ],
        text: { en: "How things change, firmer foundations, and the maths of matrices.", es: "Cómo cambian las cosas, bases más firmes y las mates de las matrices." },
      },
      {
        courses: [{ name: { en: "Calculus 2", es: "Cálculo 2" }, url: KA + "calculus-2" }],
        text: { en: "Deepens the calculus that reappears in how models learn.", es: "Profundiza el cálculo que reaparece en cómo aprenden los modelos." },
      },
    ],
  },
  ai: {
    label: { en: "Using AI while you learn to code", es: "Usar IA mientras aprendes a programar" },
    title: { en: "A tutor, not a ghostwriter", es: "Un tutor, no alguien que lo haga por ti" },
    text: {
      en: "Asking an LLM to explain an error or review code you wrote is tutoring. Asking it to write the function skips the part that does the teaching. Once you can follow every line it gives you, use it freely; Phase 05 covers how.",
      es: "Pedirle a un LLM que te explique un error o revise código que escribiste es tutoría. Pedirle que escriba la función se salta justo la parte que enseña. Cuando puedas seguir cada línea que te da, úsalo sin miedo; la Fase 05 explica cómo.",
    },
  },
  support: {
    title: { en: "Free, always", es: "Gratis, siempre" },
    text: {
      en: "Every resource here is free and made by its own authors. If this map helped you, you can buy me a coffee.",
      es: "Cada recurso aquí es gratis y lo hacen sus propios autores. Si este mapa te sirvió, puedes invitarme un café.",
    },
    button: { en: "Support me on Ko-fi", es: "Apóyame en Ko-fi" },
    english: { en: "", es: "Casi todos los recursos están en inglés." },
    // one line of credit: the route started from someone else's free course
    credit: {
      en: "The route grew out of Ri's free course at lachinemearning.com.",
      es: "La ruta nació del curso gratuito de Ri en lachinemearning.com.",
    },
    creditUrl: "https://lachinemearning.com/course.html",
  },
};

export const phases: Phase[] = [
  {
    id: "maths",
    n: "01",
    title: { en: "Mathematics", es: "Matemáticas" },
    short: { en: "Maths", es: "Mates" },
    when: { en: "Runs with Phase 02", es: "Va junto con la Fase 02" },
    time: { en: "4 to 6 months", es: "4 a 6 meses" },
    check: [
      { n: 0, en: "I can read a formula with a Σ out loud, as steps.", es: "Puedo leer en voz alta una fórmula con Σ, como pasos." },
      { n: 1, en: "I can say when the mean misleads and the median doesn't.", es: "Puedo decir cuándo el promedio engaña y la mediana no." },
      { n: 2, en: "I can multiply two small matrices by hand and say what shapes they need.", es: "Puedo multiplicar a mano dos matrices pequeñas y decir qué dimensiones necesitan." },
      { n: 3, en: "I can explain what a derivative tells me, without looking it up.", es: "Puedo explicar qué me dice una derivada, sin buscarlo." },
    ],
    lead: {
      en: "Three tracks you run at the same time, not one after another. Khan Academy is the backbone because it starts gently and fills gaps as you go.",
      es: "Tres frentes que llevas al mismo tiempo, no uno tras otro. Khan Academy es la columna vertebral porque empieza suave y va llenando vacíos.",
    },
    meta: [
      { en: "Parallel with code", es: "En paralelo con código" },
      { en: "Khan Academy backbone", es: "Base en Khan Academy" },
    ],
    extra: "maths",
    build: {
      en: "Without any libraries, write Python functions for mean, variance, standard deviation and matrix multiplication. Then check your answers against NumPy.",
      es: "Sin librerías, escribe funciones en Python para la media, la varianza, la desviación estándar y la multiplicación de matrices. Luego compara tus resultados con NumPy.",
    },
    modules: [
      {
        id: "stats",
        title: { en: "Statistics & probability", es: "Estadística y probabilidad" },
        chips: [c("Start here", "Empieza aquí", true), c("Steps 1 onward", "Desde el paso 1")],
        idea: {
          en: "Statistics is how you make careful claims about a whole when you've only seen a sample.",
          es: "La estadística es cómo afirmas algo con cuidado sobre un todo cuando solo has visto una muestra.",
        },
        body: {
          en: "The most-used maths in ML and the one beginners tend to skip: describing data, putting a number on uncertainty, and telling a real pattern from noise. Begin it alongside Algebra 2.",
          es: "Las mates más usadas en ML y las que más se saltan los principiantes: describir datos, ponerle número a la incertidumbre y distinguir un patrón real del ruido. Empiézala junto con Álgebra 2.",
        },
        terms: [
          t("Likelihood", "How probable the data you saw is under one setting of the model. Training picks the setting that makes it highest.", "Verosimilitud", "Qué tan probables son los datos que viste con un ajuste del modelo. Entrenar escoge el ajuste que la hace más alta."),
        ],
        notes: ["where-loss-functions-come-from"],
        res: [
          r(0, "Khan Academy: Statistics & Probability", KA + "statistics-probability", "course", "Bottom-up, the natural place to begin.", "Desde cero, el lugar natural para empezar.", true),
          r(1, "StatQuest with Josh Starmer", "https://www.youtube.com/c/joshstarmer", "video", "Stats and ML with clear visuals and humour. Good entry point if equations put you off.", "Estadística y ML con visuales claros y humor. Buena entrada si las ecuaciones te espantan.", false, 2),
        ],
      },
      {
        id: "linalg",
        title: { en: "Linear algebra", es: "Álgebra lineal" },
        chips: [c("Step 3", "Paso 3")],
        idea: {
          en: "A table of numbers is a matrix. Linear algebra is the arithmetic of whole tables at once.",
          es: "Una tabla de números es una matriz. El álgebra lineal es la aritmética de tablas enteras a la vez.",
        },
        body: {
          en: "Data is stored as grids of numbers, so this is the language every model uses to move data around. Bring it in next to Calculus 1.",
          es: "Los datos se guardan como cuadrículas de números, así que este es el idioma con el que todo modelo mueve datos. Métela junto a Cálculo 1.",
        },
        terms: [
          t("Eigenvectors", "The directions a matrix only stretches, never turns. Its eigenvalues say by how much.", "Vectores propios", "Las direcciones que una matriz solo estira, sin girarlas. Sus valores propios dicen cuánto."),
          t("PCA", "Finds the directions the data spreads along most, so a few numbers can stand in for many columns.", "PCA", "Encuentra las direcciones en que más se dispersan los datos, para que unos pocos números reemplacen muchas columnas."),
        ],
        notes: ["why-machine-learning-needs-maths"],
        res: [
          r(0, "Khan Academy: Linear Algebra", KA + "linear-algebra", "course", "The full grounding, slow and with exercises.", "La base completa, despacio y con ejercicios."),
          r(1, "3Blue1Brown: Essence of Linear Algebra", "https://www.3blue1brown.com/topics/linear-algebra", "video", "Watch for the intuition; practise the mechanics on Khan.", "Míralo por la intuición; practica la mecánica en Khan.", false, 2),
        ],
      },
      {
        id: "calc",
        title: { en: "Calculus", es: "Cálculo" },
        chips: [c("Steps 2 to 4", "Pasos 2 a 4"), c("Smallest share", "La parte más pequeña")],
        idea: {
          en: "Calculus studies change and slope. A model “learning” is mostly stepping downhill on its own error.",
          es: "El cálculo estudia el cambio y la pendiente. Que un modelo “aprenda” es, sobre todo, bajar paso a paso por la cuesta de su propio error.",
        },
        body: {
          en: "Keep it from eating your schedule. You need the core idea of derivatives and gradients, not every integration technique. Climb pre-calculus, then Calculus 1, then Calculus 2.",
          es: "No dejes que se coma tu horario. Necesitas la idea central de derivadas y gradientes, no todas las técnicas de integración. Sube precálculo, luego Cálculo 1, luego Cálculo 2.",
        },
        notes: ["why-machine-learning-needs-maths"],
        res: [
          r(0, "Khan Academy: Pre-calculus", KA + "precalculus", "course", "The bridge step. Do it before Calculus 1.", "El paso puente. Hazlo antes de Cálculo 1."),
          r(1, "Khan Academy: Calculus 1", KA + "calculus-1", "course", "Derivatives and rates of change, the part that matters most.", "Derivadas y razones de cambio, la parte que más importa."),
          r(2, "3Blue1Brown: Essence of Calculus", "https://www.3blue1brown.com/topics/calculus", "video", "Makes derivatives feel obvious.", "Hace que las derivadas se sientan obvias.", false, 2),
        ],
      },
    ],
  },
  {
    id: "code",
    n: "02",
    title: { en: "Learn to code", es: "Aprende a programar" },
    short: { en: "Code", es: "Código" },
    when: { en: "Runs with Phase 01", es: "Va junto con la Fase 01" },
    time: { en: "2 to 3 months", es: "2 a 3 meses" },
    check: [
      { n: 0, en: "I can write a small program from an empty file, without a tutorial open.", es: "Puedo escribir un programa pequeño desde un archivo vacío, sin un tutorial abierto." },
      { n: 1, en: "I can read an error message and find the line it's about.", es: "Puedo leer un mensaje de error y encontrar la línea de la que habla." },
      { n: 2, en: "I can explain every line of my last project out loud.", es: "Puedo explicar en voz alta cada línea de mi último proyecto." },
      { n: 3, en: "I can save my work with Git and go back to a version that worked.", es: "Puedo guardar mi trabajo con Git y volver a una versión que funcionaba." },
      { n: 4, en: "I can make a virtual environment for a project, install a package in it and run a notebook with it.", es: "Puedo crear un entorno virtual para un proyecto, instalar un paquete en él y correr un notebook con ese entorno." },
    ],
    lead: {
      en: "Maths without code is theory you can't test, and code without maths is copying what you don't understand. The goal isn't software engineering: write a script, read someone else's, and fix your own without panic. Python is all you need.",
      es: "Mates sin código es teoría que no puedes probar, y código sin mates es copiar lo que no entiendes. La meta no es ser ingeniero de software: escribir un script, leer el de otro y arreglar el tuyo sin pánico. Python es todo lo que necesitas.",
    },
    meta: [
      { en: "Python only", es: "Solo Python" },
      { en: "Parallel with maths", es: "En paralelo con mates" },
    ],
    extra: "ai",
    build: {
      en: "Write a small command-line tool you'd actually use (a study timer, an expense logger, a file renamer). Keep it in a Git repo with a commit per working step.",
      es: "Escribe una herramienta de terminal pequeña que de verdad usarías (un temporizador de estudio, un registro de gastos, un renombrador de archivos). Guárdala en un repo de Git con un commit por cada paso que funcione.",
    },
    modules: [
      {
        id: "fund",
        title: { en: "Programming fundamentals", es: "Fundamentos de programación" },
        chips: [c("Start here", "Empieza aquí", true), c("Pick one, finish it", "Elige uno y termínalo", true)],
        idea: {
          en: "A program is an ordered list of instructions. Almost every program is built from about six ideas.",
          es: "Un programa es una lista ordenada de instrucciones. Casi todo programa se arma con unas seis ideas.",
        },
        body: {
          en: "Choose one resource and finish it end to end instead of sampling all four. Type the examples out yourself.",
          es: "Elige un recurso y termínalo de principio a fin en vez de probar los cuatro. Escribe los ejemplos tú mismo.",
        },
        terms: [
          t("Variables & types", "Named values. Many early bugs are a value having a different type than you assumed.", "Variables y tipos", "Valores con nombre. Muchos errores al inicio son un valor de un tipo distinto al que creías."),
          t("Control flow", "If/else picks a path; loops repeat until a condition stops them.", "Flujo de control", "If/else elige un camino; los ciclos repiten hasta que una condición los detiene."),
          t("Functions", "Named, reusable blocks with inputs and an output. Small ones are easier to fix.", "Funciones", "Bloques con nombre y reutilizables, con entradas y una salida. Las pequeñas se arreglan más fácil."),
          t("Data structures", "Lists, dictionaries, sets. The right container removes a lot of problems.", "Estructuras de datos", "Listas, diccionarios, conjuntos. El contenedor correcto elimina muchos problemas."),
        ],
        res: [
          r(0, "W3Schools: Python", "https://www.w3schools.com/python/", "course", "Run code in the browser as you read. The gentlest start.", "Corre código en el navegador mientras lees. El inicio más suave."),
          r(1, "Harvard CS50P: Intro to Python", "https://cs50.harvard.edu/python/", "course", "A real university course with proper problem sets. The most solid option.", "Un curso universitario de verdad, con buenos talleres. La opción más sólida.", false, 2),
          r(2, "Automate the Boring Stuff", "https://automatetheboringstuff.com/", "book", "Teaches Python by automating useful chores.", "Enseña Python automatizando tareas útiles.", false, 2),
          r(3, "The official Python tutorial", "https://docs.python.org/3/tutorial/", "docs", "Dry but correct. Best as a reference once you've started.", "Seco pero correcto. Mejor como referencia cuando ya empezaste.", false, 3),
        ],
      },
      {
        id: "debug",
        title: { en: "Debugging & problem solving", es: "Depuración y resolución de problemas" },
        chips: [c("The real skill", "La habilidad real", true)],
        idea: {
          en: "An error message tells you where the computer got confused. Read it from the bottom up.",
          es: "Un mensaje de error te dice dónde se confundió el computador. Léelo de abajo hacia arriba.",
        },
        body: {
          en: "Broken is the normal state of code. What separates beginners from professionals is mostly how calmly and quickly they find the mistake.",
          es: "Lo normal es que el código esté roto. Lo que separa a principiantes de profesionales es, sobre todo, con cuánta calma y rapidez encuentran el error.",
        },
        terms: [
          t("Read the error", "Most messages say exactly what went wrong and where.", "Lee el error", "La mayoría de mensajes dicen justo qué falló y dónde."),
          t("Print everything", "Find the line where what you believe and what's true split apart.", "Imprime todo", "Encuentra la línea donde lo que crees y lo que pasa se separan."),
          t("Shrink the problem", "A ten-line failing example is easy to fix; a 300-line one isn't.", "Achica el problema", "Un ejemplo de diez líneas que falla es fácil de arreglar; uno de 300, no."),
          t("Rubber duck", "Explain the code line by line out loud. You'll often catch the bug mid-sentence.", "El patito de goma", "Explica el código línea por línea en voz alta. Muchas veces encuentras el error a mitad de frase."),
        ],
        notes: ["learning-to-code-when-ai-can-write-it"],
        res: [
          r(0, "Python Tutor", "https://pythontutor.com/", "tool", "Watch your code run line by line with memory drawn out.", "Mira tu código correr línea por línea, con la memoria dibujada."),
          r(1, "Exercism: Python track", "https://exercism.org/tracks/python", "practice", "Hundreds of small exercises with mentor feedback.", "Cientos de ejercicios cortos con retroalimentación de mentores."),
          r(2, "Codewars", "https://www.codewars.com/", "practice", "Short ranked puzzles. Ten minutes a day beats a weekend binge.", "Retos cortos con ranking. Diez minutos al día le ganan a un maratón de fin de semana.", false, 2),
        ],
      },
      {
        id: "git",
        title: { en: "The terminal & Git", es: "La terminal y Git" },
        chips: [c("Tooling", "Herramientas")],
        idea: {
          en: "Git takes snapshots of a whole project so you can always return to a version that worked.",
          es: "Git toma fotos de todo el proyecto para que siempre puedas volver a una versión que funcionaba.",
        },
        body: {
          en: "No course teaches this and every job assumes it. The terminal is how you run things; GitHub hosts your snapshots and doubles as your portfolio.",
          es: "Ningún curso lo enseña y todo trabajo lo da por sentado. La terminal es cómo corres las cosas; GitHub guarda tus fotos y de paso es tu portafolio.",
        },
        res: [
          r(0, "MIT: The Missing Semester", "https://missing.csail.mit.edu/", "course", "Shell, editors, Git and tooling. Exactly the gap other courses leave.", "Shell, editores, Git y herramientas. Justo el vacío que dejan otros cursos.", false, 2),
          r(1, "Learn Git Branching", "https://learngitbranching.js.org/", "practice", "Visual, interactive Git. Branches click in an afternoon.", "Git visual e interactivo. Las ramas se entienden en una tarde."),
          r(2, "GitHub Skills", "https://skills.github.com/", "practice", "Short guided exercises inside real repositories.", "Ejercicios guiados cortos dentro de repositorios reales."),
        ],
      },
      {
        id: "setup",
        title: { en: "Notebooks & environments", es: "Notebooks y entornos" },
        chips: [c("Tooling", "Herramientas")],
        idea: {
          en: "A notebook mixes code, results and notes on one page. A virtual environment gives each project its own Python and its own packages.",
          es: "Un notebook mezcla código, resultados y notas en una sola página. Un entorno virtual le da a cada proyecto su propio Python y sus propios paquetes.",
        },
        body: {
          en: "Start in Colab: there's nothing to install, and it's where most ML tutorials run. Move to your own computer once your projects outlive a notebook, and give each one its own environment, so installing a package for one never breaks another.",
          es: "Empieza en Colab: no hay nada que instalar y es donde corren casi todos los tutoriales de ML. Pásate a tu computador cuando tus proyectos duren más que un notebook, y dale a cada uno su propio entorno, para que instalar un paquete en uno nunca rompa otro.",
        },
        terms: [
          t("Notebook", "Cells of code you run one at a time, with the output right underneath.", "Notebook", "Celdas de código que corres una por una, con el resultado justo debajo."),
          t("Kernel", "The Python behind a notebook. It remembers every cell in the order you ran them, so restart it and run everything before you trust a result.", "Kernel", "El Python detrás del notebook. Recuerda cada celda en el orden en que las corriste, así que reinícialo y córrelo todo antes de confiar en un resultado."),
          t("Virtual environment", "A folder with its own Python and packages, one per project.", "Entorno virtual", "Una carpeta con su propio Python y sus paquetes, una por proyecto."),
          t("Dependencies", "The packages a project needs, written down with their versions so anyone can rebuild it.", "Dependencias", "Los paquetes que necesita un proyecto, anotados con sus versiones para que cualquiera pueda reconstruirlo."),
        ],
        res: [
          r(0, "Google Colab", "https://colab.research.google.com/", "tool", "Free notebooks in the browser, GPU included. Open the welcome notebook and run every cell.", "Notebooks gratis en el navegador, con GPU incluida. Abre el notebook de bienvenida y corre cada celda.", true),
          r(1, "Python Packaging: pip and virtual environments", "https://packaging.python.org/en/latest/guides/installing-using-pip-and-virtual-environments/", "docs", "The official how-to for venv and pip, step by step for each operating system.", "La guía oficial de venv y pip, paso a paso para cada sistema operativo."),
          r(2, "VS Code: Jupyter notebooks", "https://code.visualstudio.com/docs/datascience/jupyter-notebooks", "docs", "Notebooks on your own computer, inside the editor, running in your project's environment.", "Notebooks en tu computador, dentro del editor, corriendo en el entorno de tu proyecto.", false, 2),
          r(3, "uv: working on projects", "https://docs.astral.sh/uv/guides/projects/", "tool", "A fast tool that makes the environment and records the dependencies for you.", "Una herramienta rápida que crea el entorno y anota las dependencias por ti.", false, 3),
        ],
      },
    ],
  },
  {
    id: "ds",
    n: "03",
    title: { en: "Data science & ML", es: "Ciencia de datos y ML" },
    short: { en: "Data science", es: "Ciencia de datos" },
    when: { en: "After 01 and 02", es: "Después de 01 y 02" },
    time: { en: "4 to 5 months", es: "4 a 5 meses" },
    check: [
      { n: 0, en: "I can load a messy table, clean it and describe it with a few plots.", es: "Puedo cargar una tabla desordenada, limpiarla y describirla con unas cuantas gráficas." },
      { n: 1, en: "I can write a SQL query that joins two tables and groups the result.", es: "Puedo escribir una consulta SQL que une dos tablas y agrupa el resultado." },
      { n: 2, en: "I can explain why a model is tested on data it never saw.", es: "Puedo explicar por qué un modelo se prueba con datos que nunca vio." },
      { n: 3, en: "I can train a model and say what its score does and doesn't tell me.", es: "Puedo entrenar un modelo y decir qué me dice su puntaje y qué no." },
      { n: 4, en: "I can put a model behind a small API that answers a request.", es: "Puedo poner un modelo detrás de una API pequeña que responde una petición." },
      { n: 5, en: "I can say why I'd try gradient-boosted trees before a neural network on a table of data.", es: "Puedo decir por qué probaría árboles con gradient boosting antes que una red neuronal con una tabla de datos." },
    ],
    lead: {
      en: "Most real work lives here: getting data, cleaning it, examining it, applying tools that already exist, and putting the result where people can use it. Inventing clever algorithms is a small part of the job.",
      es: "Aquí vive casi todo el trabajo real: conseguir datos, limpiarlos, examinarlos, aplicar herramientas que ya existen y dejar el resultado donde la gente lo pueda usar. Inventar algoritmos ingeniosos es una parte pequeña del oficio.",
    },
    meta: [
      { en: "9 modules", es: "9 módulos" },
      { en: "Deployment lives here", es: "Aquí está el despliegue" },
    ],
    build: {
      en: "Pick a Kaggle dataset you find fun. Clean it, explore it, and train a scikit-learn model that beats a simple baseline on data it never saw. Then serve predictions from a FastAPI endpoint inside Docker.",
      es: "Elige un dataset de Kaggle que te parezca divertido. Límpialo, explóralo y entrena un modelo con scikit-learn que le gane a una línea base sencilla con datos que nunca vio. Luego sirve predicciones desde un endpoint de FastAPI dentro de Docker.",
    },
    modules: [
      {
        id: "stack",
        title: { en: "The data stack", es: "Las herramientas de datos" },
        chips: [c("Foundations", "Bases", true)],
        idea: {
          en: "Pandas is a spreadsheet you drive with code. SQL asks a database for exactly the rows you need. NumPy is the fast arrays underneath both.",
          es: "Pandas es una hoja de cálculo que manejas con código. SQL le pide a una base de datos justo las filas que necesitas. NumPy son los arreglos rápidos debajo de ambos.",
        },
        body: { en: "Beginners often skip SQL and regret it later.", es: "Los principiantes suelen saltarse SQL y luego se arrepienten." },
        res: [
          r(0, "Kaggle Learn: Pandas", "https://www.kaggle.com/learn/pandas", "course", "The library you'll live in. Short and practical.", "La librería en la que vas a vivir. Corto y práctico."),
          r(1, "NumPy: absolute beginner's guide", "https://numpy.org/doc/stable/user/absolute_beginners.html", "docs", "Arrays, shapes and vectorised maths from zero.", "Arreglos, dimensiones y mates vectorizadas desde cero."),
          r(2, "W3Schools: SQL", "https://www.w3schools.com/sql/", "course", "Query basics in a try-it-yourself style.", "Lo básico de consultas, probando tú mismo.", false, 2),
          r(3, "Kaggle Learn: Intro to SQL", "https://www.kaggle.com/learn/intro-to-sql", "course", "Real queries against real tables in a notebook.", "Consultas reales sobre tablas reales en un notebook."),
        ],
      },
      {
        id: "clean",
        title: { en: "Data cleaning", es: "Limpieza de datos" },
        chips: [],
        idea: { en: "Bad data in, bad answers out, no matter how clever the model.", es: "Si entran datos malos, salen respuestas malas, por muy listo que sea el modelo." },
        body: {
          en: "Real data has missing values, typos and wrong formats. Cleaning makes it trustworthy before you ask it anything.",
          es: "Los datos reales traen valores faltantes, errores de tipeo y formatos equivocados. Limpiarlos los vuelve confiables antes de preguntarles algo.",
        },
        res: [
          r(0, "Kaggle Learn: Data Cleaning", "https://www.kaggle.com/learn/data-cleaning", "course", "The messy-data problems you'll actually hit.", "Los problemas de datos sucios con los que de verdad te vas a topar."),
          r(1, "Kaggle Learn: Feature Engineering", "https://www.kaggle.com/learn/feature-engineering", "course", "Turning raw columns into inputs a model can use.", "Convertir columnas crudas en entradas que un modelo pueda usar.", false, 2),
        ],
      },
      {
        id: "eda",
        title: { en: "Exploratory data analysis", es: "Análisis exploratorio de datos" },
        chips: [c("Before you model", "Antes de modelar")],
        idea: {
          en: "Get to know a dataset before trusting it: count things, plot things, look for anything odd.",
          es: "Conoce un dataset antes de confiar en él: cuenta cosas, grafica cosas, busca lo raro.",
        },
        body: {
          en: "The cheapest step in the process, and it catches mistakes that would quietly ruin a model weeks later. Expect to loop between cleaning and EDA several times.",
          es: "El paso más barato del proceso, y atrapa errores que arruinarían un modelo en silencio semanas después. Cuenta con ir y volver entre limpieza y exploración varias veces.",
        },
        terms: [
          t("Shape first", "Rows, columns, types, missing values. Look at raw rows too.", "Primero la forma", "Filas, columnas, tipos, valores faltantes. Mira filas crudas también."),
          t("Distributions", "Skew, double peaks, impossible values.", "Distribuciones", "Sesgos, dos picos, valores imposibles."),
          t("Relationships", "Correlation shows things move together, not that one causes the other.", "Relaciones", "La correlación muestra que dos cosas se mueven juntas, no que una cause la otra."),
          t("Leakage", "A column that secretly contains the answer. Perfect in testing, useless in reality.", "Fuga de datos", "Una columna que en secreto trae la respuesta. Perfecta en pruebas, inútil en la realidad."),
        ],
        res: [
          r(0, "Kaggle Learn: Data Visualization", "https://www.kaggle.com/learn/data-visualization", "course", "Which plot to reach for and how to make it.", "Qué gráfica usar y cómo hacerla.", true),
          r(1, "Python Data Science Handbook", "https://jakevdp.github.io/PythonDataScienceHandbook/", "book", "Full book online. Chapters 3 and 4 are the EDA core.", "El libro completo en línea. Los capítulos 3 y 4 son el núcleo de la exploración.", false, 3),
          r(2, "Seaborn: official tutorial", "https://seaborn.pydata.org/tutorial.html", "docs", "Statistical plots in one line each.", "Gráficas estadísticas en una línea cada una.", false, 2),
          r(3, "StatQuest with Josh Starmer", "https://www.youtube.com/c/joshstarmer", "video", "Short videos on the statistics behind what your plots show.", "Videos cortos sobre la estadística detrás de lo que muestran tus gráficas.", false, 2),
        ],
      },
      {
        id: "ml",
        title: { en: "Machine learning", es: "Machine learning" },
        chips: [c("The big one", "El grande", true)],
        idea: {
          en: "A model is a maths function. Training searches for the version of that function that best matches the answers you already know.",
          es: "Un modelo es una función matemática. Entrenar es buscar la versión de esa función que mejor coincide con las respuestas que ya conoces.",
        },
        body: {
          en: "Feed it inputs with known answers, let it adjust its formula until outputs match, then trust it on new inputs. Reinforcement learning, the third branch, waits until Phase 04.",
          es: "Dale entradas con respuestas conocidas, deja que ajuste su fórmula hasta que las salidas coincidan y luego confía en él con entradas nuevas. El aprendizaje por refuerzo, la tercera rama, espera hasta la Fase 04.",
        },
        terms: [
          t("Weights", "How much each input matters.", "Pesos", "Cuánto importa cada entrada."),
          t("Bias", "A baseline that shifts the whole result up or down.", "Sesgo (bias)", "Una base que sube o baja todo el resultado."),
          t("Supervised", "Every training example comes with the right answer.", "Supervisado", "Cada ejemplo de entrenamiento trae la respuesta correcta."),
          t("Unsupervised", "Finds structure in data with no answers attached.", "No supervisado", "Encuentra estructura en datos que no traen respuestas."),
        ],
        res: [
          r(0, "Google: ML Crash Course", "https://developers.google.com/machine-learning/crash-course", "course", "About 15 hours, well produced, low maths barrier.", "Unas 15 horas, bien hecho, pocas mates de entrada.", true),
          r(1, "Kaggle Learn: Intro to ML", "https://www.kaggle.com/learn/intro-to-machine-learning", "practice", "Train your first model in a browser notebook.", "Entrena tu primer modelo en un notebook del navegador."),
          r(2, "Microsoft: ML for Beginners", "https://github.com/microsoft/ML-For-Beginners", "course", "A gentle full curriculum with lessons and quizzes.", "Un currículo completo y amable, con lecciones y quices.", false, 2),
          r(3, "scikit-learn: User Guide", "https://scikit-learn.org/stable/user_guide.html", "docs", "The library you'll build real models with.", "La librería con la que vas a construir modelos reales.", false, 2),
          r(4, "Kaggle: Datasets", "https://www.kaggle.com/datasets", "practice", "Thousands of real datasets. Pick one you enjoy.", "Miles de datasets reales. Escoge uno que te guste.", false, 2),
        ],
      },
      {
        id: "eval",
        title: { en: "Evaluating models", es: "Evaluar modelos" },
        chips: [c("Don't fool yourself", "No te engañes", true)],
        idea: {
          en: "A model is only as good as its score on data it has never seen. Everything here is about keeping that test honest.",
          es: "Un modelo vale lo que saca con datos que nunca ha visto. Todo aquí se trata de que esa prueba sea honesta.",
        },
        body: {
          en: "A model can memorise its training data and still fail on the next row. Split the data before you start, compare every model against a simple baseline, and choose a metric that measures the mistake that would cost you most.",
          es: "Un modelo puede memorizarse sus datos de entrenamiento y aun así fallar con la siguiente fila. Divide los datos antes de empezar, compara cada modelo contra una línea base sencilla y escoge una métrica que mida el error que más caro te saldría.",
        },
        terms: [
          t("Train, validation, test", "Learn on the first, tune on the second, and look at the third once, at the very end.", "Entrenamiento, validación, prueba", "Aprende con el primero, ajusta con el segundo y mira el tercero una sola vez, al final de todo."),
          t("Overfitting", "Great on the training data, poor on new data: the model learned the noise.", "Sobreajuste", "Excelente con los datos de entrenamiento, malo con datos nuevos: el modelo aprendió el ruido."),
          t("Cross-validation", "Rotate which slice is held out and average the scores, so one lucky split can't fool you.", "Validación cruzada", "Rota qué parte se deja afuera y promedia los puntajes, para que una división con suerte no te engañe."),
          t("Baseline", "The score of the simplest sensible guess, like always predicting the most common answer. Beat it first.", "Línea base", "El puntaje de la suposición más simple que tenga sentido, como predecir siempre la respuesta más común. Primero hay que ganarle."),
          t("Precision & recall", "Of what it flagged, how much was right; of what was there, how much it found.", "Precisión y recall", "De lo que marcó, cuánto era correcto; de lo que había, cuánto encontró."),
          t("Confusion matrix", "Right and wrong answers counted by class. Accuracy hides which mistakes a model makes; this shows them.", "Matriz de confusión", "Aciertos y errores contados por clase. La exactitud esconde qué errores comete un modelo; esta los muestra."),
        ],
        res: [
          r(0, "Google MLCC: Datasets, generalization, and overfitting", "https://developers.google.com/machine-learning/crash-course/overfitting", "course", "Splitting the data and spotting overfitting, with interactive exercises.", "Dividir los datos y detectar el sobreajuste, con ejercicios interactivos.", true),
          r(1, "Google MLCC: Accuracy, precision, recall", "https://developers.google.com/machine-learning/crash-course/classification/accuracy-precision-recall", "course", "Which metric to trust when one answer is much rarer than the other.", "Qué métrica creerle cuando una respuesta es mucho más rara que la otra."),
          r(2, "Kaggle Learn: Intermediate ML", "https://www.kaggle.com/learn/intermediate-machine-learning", "practice", "Cross-validation, pipelines and leakage in real notebooks. It ends with XGBoost, the next module.", "Validación cruzada, pipelines y fuga de datos en notebooks reales. Termina con XGBoost, el siguiente módulo."),
          r(3, "StatQuest: Cross Validation", "https://www.youtube.com/watch?v=fSytzGwwBVw", "video", "A short video on why and how to rotate the held-out data.", "Un video corto sobre por qué y cómo rotar los datos que dejas afuera.", false, 2),
          r(4, "StatQuest: The Confusion Matrix", "https://www.youtube.com/watch?v=Kdsp6soqA7o", "video", "How to read the table of a model's mistakes.", "Cómo leer la tabla de errores de un modelo.", false, 2),
          r(5, "scikit-learn: Model evaluation", "https://scikit-learn.org/stable/modules/model_evaluation.html", "docs", "Every metric in the library, and when each one fits.", "Todas las métricas de la librería, y cuándo sirve cada una.", false, 3),
          r(6, "Kaggle: Competitions", "https://www.kaggle.com/competitions", "practice", "Start with the Getting Started ones, like Titanic. A hidden test set scores you, so a model that only memorised gets caught.", "Empieza por las de Getting Started, como Titanic. Te califica un conjunto de prueba oculto, así que un modelo que solo memorizó queda en evidencia.", false, 3),
        ],
      },
      {
        id: "trees",
        title: { en: "Trees & boosting", es: "Árboles y boosting" },
        chips: [c("Best for tables", "Lo mejor para tablas")],
        idea: {
          en: "A decision tree is a chain of yes-or-no questions. Many trees working together are hard to beat on tables of data.",
          es: "Un árbol de decisión es una cadena de preguntas de sí o no. Muchos árboles trabajando juntos son difíciles de superar con tablas de datos.",
        },
        body: {
          en: "On rows and columns (sales, sensors, medical records) gradient-boosted trees usually beat neural networks, train in seconds and need little preparation. Try them before you reach for deep learning.",
          es: "Con filas y columnas (ventas, sensores, historias clínicas) los árboles con gradient boosting suelen ganarles a las redes neuronales, entrenan en segundos y piden poca preparación. Pruébalos antes de ir al deep learning.",
        },
        terms: [
          t("Decision tree", "Splits the data on one question at a time. Easy to read, quick to overfit.", "Árbol de decisión", "Divide los datos con una pregunta a la vez. Fácil de leer y rápido para sobreajustarse."),
          t("Random forest", "Many trees, each trained on a random slice of the data, with their answers averaged.", "Bosque aleatorio", "Muchos árboles, cada uno entrenado con una parte al azar de los datos, y sus respuestas promediadas."),
          t("Gradient boosting", "Trees built one after another, each fixing the mistakes of the ones before. XGBoost and LightGBM are the usual libraries.", "Gradient boosting", "Árboles construidos uno tras otro, cada uno corrigiendo los errores de los anteriores. XGBoost y LightGBM son las librerías de siempre."),
          t("Feature importance", "Which columns the trees leaned on most. A clue, not proof of cause.", "Importancia de variables", "Qué columnas usaron más los árboles. Es una pista, no una prueba de causa."),
        ],
        res: [
          r(0, "StatQuest: Decision and Classification Trees", "https://www.youtube.com/watch?v=_L39rN6gz7Y", "video", "How a tree chooses its questions, step by step.", "Cómo un árbol escoge sus preguntas, paso a paso.", true),
          r(1, "Google: Decision Forests", "https://developers.google.com/machine-learning/decision-forests", "course", "Trees, random forests and gradient boosting in one short course.", "Árboles, bosques aleatorios y gradient boosting en un curso corto."),
          r(2, "StatQuest: Random Forests", "https://www.youtube.com/watch?v=J4Wdy0Wc_xQ", "video", "Why many ordinary trees beat one good one.", "Por qué muchos árboles comunes le ganan a uno bueno.", false, 2),
          r(3, "StatQuest: Gradient Boost", "https://www.youtube.com/watch?v=3CC4N4z3GJc", "video", "Part 1 of 4: the main idea of boosting, before the maths.", "Parte 1 de 4: la idea central del boosting, antes de las mates.", false, 2),
          r(4, "scikit-learn: Ensembles", "https://scikit-learn.org/stable/modules/ensemble.html", "docs", "Forests and boosting in the library you already use.", "Bosques y boosting en la librería que ya usas.", false, 2),
          r(5, "XGBoost: Introduction to boosted trees", "https://xgboost.readthedocs.io/en/stable/tutorials/model.html", "read", "The maths behind the most-used boosting library.", "Las mates detrás de la librería de boosting más usada.", false, 3),
        ],
      },
      {
        id: "ethics",
        title: { en: "Data ethics", es: "Ética de datos" },
        chips: [],
        idea: {
          en: "A model trained on biased data repeats that bias at scale, with confidence.",
          es: "Un modelo entrenado con datos sesgados repite ese sesgo a gran escala, y con seguridad.",
        },
        body: {
          en: "Ask who could be harmed and how you'd find out before you ship anything. This is part of the job, not an extra.",
          es: "Pregúntate a quién podría perjudicar y cómo te enterarías antes de publicar cualquier cosa. Esto es parte del trabajo, no un extra.",
        },
        res: [
          r(0, "Kaggle Learn: Intro to AI Ethics", "https://www.kaggle.com/learn/intro-to-ai-ethics", "course", "Bias, fairness and auditing a model, hands-on.", "Sesgo, equidad y auditoría de un modelo, con práctica."),
          r(1, "fast.ai: Practical Data Ethics", "https://ethics.fast.ai/", "course", "A full course on real-world consequences.", "Un curso completo sobre consecuencias en el mundo real.", false, 3),
        ],
      },
      {
        id: "mlops",
        title: { en: "Deployment & MLOps", es: "Despliegue y MLOps" },
        chips: [c("Shipping it", "Ponerlo en el mundo", true)],
        idea: {
          en: "A model in a notebook is a sketch. MLOps is everything around it: build it reproducibly, serve it, and notice when it drifts.",
          es: "Un modelo en un notebook es un boceto. MLOps es todo lo que lo rodea: construirlo de forma reproducible, servirlo y notar cuando se desvía.",
        },
        body: {
          en: "Deployment turns a model into something other people can use: packaged, behind an address your app can call, and watched afterwards.",
          es: "Desplegar convierte un modelo en algo que otros pueden usar: empaquetado, detrás de una dirección a la que tu app puede llamar, y vigilado después.",
        },
        terms: [
          t("Serving", "Wrap the model in a small API. FastAPI plus Docker is the standard first stack.", "Servir", "Envuelve el modelo en una API pequeña. FastAPI con Docker es la combinación inicial estándar."),
          t("Reproducibility", "Same data, code and settings, versioned, give the same model.", "Reproducibilidad", "Los mismos datos, código y ajustes, versionados, dan el mismo modelo."),
          t("Monitoring & drift", "The world changes and your model doesn't. Watch inputs and predictions.", "Monitoreo y deriva", "El mundo cambia y tu modelo no. Vigila entradas y predicciones."),
          t("Pipelines", "Collect, clean, train, evaluate, deploy, on a schedule.", "Pipelines", "Recolectar, limpiar, entrenar, evaluar y desplegar, con horario."),
        ],
        res: [
          r(0, "Google MLCC: Production ML Systems", "https://developers.google.com/machine-learning/crash-course/production-ml-systems", "read", "What changes once a model leaves the notebook.", "Qué cambia cuando un modelo sale del notebook.", true),
          r(1, "FastAPI: official docs", "https://fastapi.tiangolo.com/", "docs", "A Python function becomes an API endpoint in about ten lines.", "Una función de Python se vuelve un endpoint en unas diez líneas."),
          r(2, "Docker: Get Started", "https://docs.docker.com/get-started/", "docs", "Containers, so “works on my machine” stops being a problem.", "Contenedores, para que “en mi máquina funciona” deje de ser un problema.", false, 2),
          r(3, "MLOps Zoomcamp", "https://github.com/DataTalksClub/mlops-zoomcamp", "course", "Experiment tracking, pipelines, deployment, monitoring.", "Seguimiento de experimentos, pipelines, despliegue, monitoreo.", false, 3),
          r(4, "Made With ML", "https://madewithml.com/", "course", "Design, build, deploy and iterate on a production ML system.", "Diseña, construye, despliega e itera un sistema de ML en producción.", false, 3),
        ],
      },
      {
        id: "vec",
        title: { en: "Embeddings & vector databases", es: "Embeddings y bases de datos vectoriales" },
        chips: [c("Newer piece", "Pieza más nueva")],
        idea: {
          en: "An embedding turns meaning into coordinates. A vector database finds the nearest points fast.",
          es: "Un embedding convierte el significado en coordenadas. Una base de datos vectorial encuentra rápido los puntos más cercanos.",
        },
        body: {
          en: "Similar things land close together, so “find what's nearest” powers semantic search, recommendations and the retrieval step in RAG.",
          es: "Las cosas parecidas quedan cerca, así que “busca lo más cercano” es lo que mueve la búsqueda semántica, las recomendaciones y el paso de recuperación en RAG.",
        },
        terms: [
          t("Similarity", "Cosine similarity is the usual measure of closeness.", "Similitud", "La similitud coseno es la medida de cercanía más común."),
          t("Chunking", "How you split documents is the biggest lever on retrieval quality.", "Fragmentación", "Cómo partes los documentos es lo que más pesa en la calidad de la recuperación."),
          t("ANN indexes", "Approximate search gives up a little accuracy for huge speed.", "Índices ANN", "La búsqueda aproximada sacrifica un poco de precisión a cambio de muchísima velocidad."),
        ],
        res: [
          r(0, "Chroma: docs", "https://docs.trychroma.com/", "docs", "The easiest vector database to run on your laptop.", "La base de datos vectorial más fácil de correr en tu portátil.", true),
          r(1, "Pinecone: Learn", "https://www.pinecone.io/learn/", "read", "Vendor-written but excellent explainers on embeddings and search.", "Escritos por una empresa, pero explicaciones excelentes de embeddings y búsqueda.", false, 2),
          r(2, "Sentence Transformers", "https://sbert.net/", "tool", "Make embeddings locally with a few lines of Python.", "Crea embeddings en local con unas pocas líneas de Python.", false, 2),
          r(3, "FAISS: wiki", "https://github.com/facebookresearch/faiss/wiki", "docs", "Meta's similarity-search library and a tour of ANN indexes.", "La librería de búsqueda por similitud de Meta y un recorrido por los índices ANN.", false, 3),
          r(4, "pgvector", "https://github.com/pgvector/pgvector", "tool", "Vector search inside Postgres. Often all you need.", "Búsqueda vectorial dentro de Postgres. Muchas veces es todo lo que necesitas.", false, 3),
        ],
      },
    ],
  },
  {
    id: "dl",
    n: "04",
    title: { en: "Deep learning", es: "Deep learning" },
    short: { en: "Deep learning", es: "Deep learning" },
    when: { en: "After 03", es: "Después de 03" },
    time: { en: "3 to 4 months", es: "3 a 4 meses" },
    check: [
      { n: 0, en: "I can explain what one layer computes: weights, bias, activation.", es: "Puedo explicar qué calcula una capa: pesos, sesgo, activación." },
      { n: 1, en: "I can describe gradient descent and backpropagation in my own words.", es: "Puedo describir el descenso de gradiente y la retropropagación con mis palabras." },
      { n: 2, en: "I can train a small network and read what its loss curve is telling me.", es: "Puedo entrenar una red pequeña y leer lo que me dice su curva de pérdida." },
      { n: 3, en: "I can say why one kind of network suits images and another suits text.", es: "Puedo decir por qué un tipo de red sirve para imágenes y otro para texto." },
      { n: 4, en: "I can write a training loop in PyTorch: predict, measure the loss, backpropagate, take a step.", es: "Puedo escribir un ciclo de entrenamiento en PyTorch: predecir, medir la pérdida, retropropagar y dar un paso." },
    ],
    lead: {
      en: "Deep learning stacks many simple functions so the output of one layer feeds the next. That lets a model learn patterns far too complex for one formula. Vision models and language models are the same idea arranged in different shapes.",
      es: "El deep learning apila muchas funciones simples para que la salida de una capa alimente la siguiente. Así un modelo aprende patrones demasiado complejos para una sola fórmula. Los modelos de visión y los de lenguaje son la misma idea acomodada de formas distintas.",
    },
    meta: [
      { en: "Core first", es: "Primero lo esencial" },
      { en: "RL comes last", es: "RL va al final" },
    ],
    build: {
      en: "Train an image classifier on a small dataset you collect yourself, then write a one-page note on where it fails and why.",
      es: "Entrena un clasificador de imágenes con un dataset pequeño que recojas tú mismo y escribe una nota de una página sobre dónde falla y por qué.",
    },
    modules: [
      {
        id: "core",
        title: { en: "Core concepts", es: "Conceptos esenciales" },
        chips: [c("Do not skip", "No te lo saltes", true)],
        idea: {
          en: "A network is many tiny functions in layers, learning by nudging every weight to shrink its error.",
          es: "Una red son muchas funciones diminutas en capas, que aprenden empujando cada peso un poquito para achicar su error.",
        },
        body: {
          en: "Learn these before any specific architecture. Every deep learning system shares them. Then write them in PyTorch, the library most courses and papers use.",
          es: "Apréndelos antes de cualquier arquitectura específica. Todo sistema de deep learning los comparte. Luego escríbelos en PyTorch, la librería que usan casi todos los cursos y papers.",
        },
        terms: [
          t("Neuron", "Multiplies each input by a weight, adds a bias, outputs one number.", "Neurona", "Multiplica cada entrada por un peso, suma un sesgo y saca un número."),
          t("Activation", "Lets the network bend and curve instead of drawing only straight lines.", "Activación", "Deja que la red se doble y se curve en vez de trazar solo líneas rectas."),
          t("Layers", "Neurons side by side, then stacked, each feeding the next.", "Capas", "Neuronas lado a lado, luego apiladas, cada una alimentando la siguiente."),
          t("Loss", "One number for how wrong the network is. Training is pushing it down.", "Pérdida", "Un número que dice qué tan equivocada está la red. Entrenar es bajarlo."),
          t("Gradient descent", "Move every weight a small step in the direction that lowers the loss, then repeat.", "Descenso de gradiente", "Mover cada peso un pasito en la dirección que baja la pérdida, y repetir."),
          t("Backpropagation", "Traces the error backwards and adjusts each weight a little, millions of times.", "Retropropagación", "Recorre el error hacia atrás y ajusta cada peso un poco, millones de veces."),
          t("Logits", "The raw scores a model gives each class before softmax: any number, positive or negative.", "Logits", "Los puntajes crudos que el modelo le da a cada clase antes del softmax: cualquier número, positivo o negativo."),
          t("Softmax", "Turns a list of scores into probabilities that add up to 1, keeping their order.", "Softmax", "Convierte una lista de puntajes en probabilidades que suman 1, sin cambiar su orden."),
          t("Cross-entropy", "The loss for classes: minus the log of the probability given to the right one.", "Entropía cruzada", "La pérdida para clases: menos el logaritmo de la probabilidad que recibió la correcta."),
        ],
        notes: ["where-loss-functions-come-from"],
        res: [
          r(0, "3Blue1Brown: Neural Networks", "https://www.3blue1brown.com/topics/neural-networks", "video", "The best visual explanation of neurons and backprop.", "La mejor explicación visual de neuronas y retropropagación.", true),
          r(1, "Andrej Karpathy: Zero to Hero", "https://www.youtube.com/playlist?list=PLAqhIrjkxbuWI23v9cThsA9GvCAUhRvKZ", "video", "Build a network from scratch. Code along, don't just watch.", "Construye una red desde cero. Programa a la par, no solo mires.", false, 2),
          r(2, "Andrew Ng: Deep Learning Specialization", "https://www.deeplearning.ai/courses/deep-learning-specialization/", "course", "The structured course once the intuition lands. Free to audit.", "El curso estructurado cuando ya tengas la intuición. Gratis como oyente.", false, 3),
          r(3, "PyTorch: Learn the Basics", "https://docs.pytorch.org/tutorials/beginner/basics/intro.html", "course", "Tensors, data, a model and the training loop, in the library most of deep learning uses.", "Tensores, datos, un modelo y el ciclo de entrenamiento, en la librería que usa casi todo el deep learning."),
        ],
      },
      {
        id: "cnn",
        title: { en: "Vision models (CNNs)", es: "Modelos de visión (CNN)" },
        chips: [c("Model family", "Familia de modelos")],
        idea: {
          en: "A CNN slides small filters across an image. Early layers find edges; later layers find whole objects.",
          es: "Una CNN desliza filtros pequeños por la imagen. Las primeras capas encuentran bordes; las últimas, objetos completos.",
        },
        body: { en: "Built for images, where meaning lives in patches of nearby pixels.", es: "Hecha para imágenes, donde el significado vive en parches de píxeles cercanos." },
        res: [
          r(0, "fast.ai: Practical Deep Learning", "https://course.fast.ai/", "course", "You train a working image classifier in lesson one.", "Entrenas un clasificador de imágenes que funciona desde la primera lección.", true),
          r(1, "Stanford CS231n: Notes", "https://cs231n.github.io/", "read", "The classic course notes on CNNs.", "Los apuntes clásicos sobre las CNN.", false, 3),
        ],
      },
      {
        id: "rnn",
        title: { en: "Sequence models (RNNs & LSTMs)", es: "Modelos de secuencias (RNN y LSTM)" },
        chips: [c("Model family", "Familia de modelos")],
        idea: {
          en: "Reads one step at a time and carries a memory of what came before.",
          es: "Lee un paso a la vez y lleva una memoria de lo que vino antes.",
        },
        body: { en: "For data where order matters: text, speech, time series.", es: "Para datos donde el orden importa: texto, voz, series de tiempo." },
        res: [
          r(0, "StatQuest: RNNs & LSTMs", "https://www.youtube.com/watch?v=AsNTP8Kwu80", "video", "Beginner-paced explanation of memory in networks.", "Explicación a ritmo de principiante de la memoria en las redes."),
          r(1, "colah's blog: Understanding LSTMs", "https://colah.github.io/posts/2015-08-Understanding-LSTMs/", "read", "The famous illustrated write-up.", "El famoso artículo ilustrado.", false, 2),
        ],
      },
      {
        id: "tf",
        title: { en: "Transformers", es: "Transformers" },
        chips: [c("Model family", "Familia de modelos")],
        idea: {
          en: "Looks at the whole input at once and learns, for each token, which other tokens matter.",
          es: "Mira toda la entrada a la vez y aprende, para cada token, qué otros tokens importan.",
        },
        body: {
          en: "The architecture behind modern language models and most of today's AI. Still stacked functions underneath.",
          es: "La arquitectura detrás de los modelos de lenguaje modernos y de casi toda la IA de hoy. Por debajo siguen siendo funciones apiladas.",
        },
        terms: [
          t("Embedding", "A token's learned vector: a list of numbers where tokens used alike end up close together.", "Embedding", "El vector aprendido de un token: una lista de números donde los tokens que se usan parecido quedan cerca."),
          t("Attention", "Each position pulls in information from the earlier ones, weighted by how much each matters to it.", "Atención", "Cada posición trae información de las anteriores, pesada según cuánto le importa cada una."),
        ],
        notes: ["what-happens-in-one-call-to-an-llm"],
        res: [
          r(0, "3Blue1Brown: But what is a GPT?", "https://www.youtube.com/watch?v=wjZofJX0v4M", "video", "Visual intro to transformers and attention.", "Introducción visual a los transformers y la atención.", true),
          r(1, "The Illustrated Transformer", "https://jalammar.github.io/illustrated-transformer/", "read", "Picture-by-picture walkthrough of the architecture.", "Recorrido imagen por imagen de la arquitectura.", false, 2),
          r(2, "Hugging Face: LLM Course", "https://huggingface.co/learn/llm-course", "course", "Use real transformer models in code.", "Usa transformers reales desde el código."),
        ],
      },
      {
        id: "rl",
        title: { en: "Reinforcement learning", es: "Aprendizaje por refuerzo" },
        chips: [c("Different kind of learning", "Otra forma de aprender")],
        idea: {
          en: "Supervised learning uses an answer key. Reinforcement learning learns from consequences.",
          es: "El aprendizaje supervisado usa una hoja de respuestas. El aprendizaje por refuerzo aprende de las consecuencias.",
        },
        body: {
          en: "An agent acts, gets a reward or penalty, and works out which behaviour pays off. It sits here because modern RL uses a neural network as the agent's policy, and chat models are tuned with RL from human feedback.",
          es: "Un agente actúa, recibe una recompensa o un castigo y descubre qué comportamiento le conviene. Va aquí porque el RL moderno usa una red neuronal como política del agente, y los modelos de chat se ajustan con RL a partir de retroalimentación humana.",
        },
        terms: [
          t("Agent & environment", "The decision-maker and the world it acts in.", "Agente y entorno", "Quien decide y el mundo en el que actúa."),
          t("Reward", "One number for good or bad. Design it badly and the agent games it.", "Recompensa", "Un número para bueno o malo. Diséñala mal y el agente le hace trampa."),
          t("Policy", "The strategy. In deep RL, a neural network.", "Política", "La estrategia. En deep RL, una red neuronal."),
          t("Explore vs exploit", "Take the known reward, or try something that might pay more.", "Explorar vs. explotar", "Tomar la recompensa conocida o probar algo que podría dar más."),
        ],
        res: [
          r(0, "Hugging Face: Deep RL Course", "https://huggingface.co/learn/deep-rl-course", "course", "Hands-on from unit one in free Colab notebooks.", "Práctico desde la primera unidad, en notebooks gratis de Colab.", true, 2),
          r(1, "OpenAI: Spinning Up in Deep RL", "https://spinningup.openai.com/", "read", "Theory with readable implementations. After the HF course.", "Teoría con implementaciones legibles. Después del curso de HF.", false, 3),
          r(2, "Gymnasium", "https://gymnasium.farama.org/", "tool", "Standard practice environments, from cartpole to Atari.", "Entornos de práctica estándar, desde cartpole hasta Atari.", false, 3),
          r(3, "Sutton & Barto: RL, an Introduction", "http://incompleteideas.net/book/the-book-2nd.html", "book", "The field's textbook. Dense, but the reference.", "El libro de texto del área. Denso, pero es la referencia.", false, 3),
        ],
      },
    ],
  },
  {
    id: "llm",
    n: "05",
    title: { en: "Working with LLMs", es: "Trabajar con LLMs" },
    short: { en: "LLMs", es: "LLMs" },
    when: { en: "Last, on purpose", es: "Al final, a propósito" },
    time: { en: "1 to 2 months", es: "1 a 2 meses" },
    check: [
      { n: 0, en: "I can explain what a token is, and why a model can say something false with full confidence.", es: "Puedo explicar qué es un token y por qué un modelo puede decir algo falso con total seguridad." },
      { n: 1, en: "I can write a prompt, test it on several inputs and improve it.", es: "Puedo escribir un prompt, probarlo con varias entradas y mejorarlo." },
      { n: 2, en: "I can call a model from my own code and use its answer.", es: "Puedo llamar a un modelo desde mi propio código y usar su respuesta." },
      { n: 3, en: "I can explain what giving a model my own documents adds, and when I'd do it.", es: "Puedo explicar qué aporta darle a un modelo mis propios documentos, y cuándo lo haría." },
      { n: 4, en: "I check an AI's answer against a source before I trust it.", es: "Reviso la respuesta de una IA contra una fuente antes de confiar en ella." },
    ],
    lead: {
      en: "LLMs are daily tools for learning and building. They come last because they're most useful once you know enough to catch them being wrong. Many apps with a chatbot are a model plus a prompt.",
      es: "Los LLMs son herramientas diarias para aprender y construir. Van al final porque sirven más cuando ya sabes lo suficiente para pillarlos equivocándose. Muchas apps con chatbot son un modelo más un prompt.",
    },
    meta: [
      { en: "Prompt → API → agents", es: "Prompt → API → agentes" },
      { en: "2 optional modules", es: "2 módulos opcionales" },
    ],
    build: {
      en: "Build a small agent with two tools (for example, search your notes in Chroma and run a Python calculation), a cap on steps, and five test tasks you re-run after every change.",
      es: "Construye un agente pequeño con dos herramientas (por ejemplo, buscar en tus notas con Chroma y correr un cálculo en Python), un límite de pasos y cinco tareas de prueba que vuelvas a correr tras cada cambio.",
    },
    modules: [
      {
        id: "partner",
        title: { en: "LLMs as a learning partner", es: "Los LLMs como compañeros de estudio" },
        chips: [],
        idea: {
          en: "An LLM predicts likely next words. It doesn't look facts up, so verify anything that matters.",
          es: "Un LLM predice las palabras siguientes más probables. No consulta datos, así que verifica todo lo que importe.",
        },
        body: {
          en: "Paste an error, ask for a concept explained five ways, or have it quiz you. Treat every answer as a smart friend's guess.",
          es: "Pega un error, pide que te expliquen un concepto de cinco formas o que te haga un quiz. Toma cada respuesta como la suposición de un amigo listo.",
        },
        res: [
          r(0, "Anthropic: Learn", "https://www.anthropic.com/learn", "read", "Guides on getting useful, accurate answers.", "Guías para sacar respuestas útiles y precisas."),
          r(1, "DeepLearning.AI: Short Courses", "https://www.deeplearning.ai/short-courses/", "course", "Hour-long courses on building with LLMs.", "Cursos de una hora sobre construir con LLMs.", false, 2),
        ],
      },
      {
        id: "prompt",
        title: { en: "Prompt engineering", es: "Ingeniería de prompts" },
        chips: [],
        idea: { en: "Say who it should be, what you want, and show one example.", es: "Di quién debe ser, qué quieres y muestra un ejemplo." },
        body: {
          en: "The model only has what you give it. “Fix my code” is weak; a role, the code, the error and the output you want is strong.",
          es: "El modelo solo tiene lo que le das. “Arregla mi código” es débil; un rol, el código, el error y la salida que quieres es fuerte.",
        },
        res: [
          r(0, "Anthropic: Prompt Engineering", "https://docs.claude.com/en/docs/build-with-claude/prompt-engineering/overview", "docs", "Clear instructions, examples, step-by-step reasoning.", "Instrucciones claras, ejemplos, razonamiento paso a paso.", true),
          r(1, "Prompting Guide", "https://www.promptingguide.ai/", "read", "Thorough reference of techniques with examples.", "Referencia completa de técnicas, con ejemplos.", false, 2),
        ],
      },
      {
        id: "api",
        title: { en: "Calling an LLM API", es: "Llamar la API de un LLM" },
        chips: [c("Chatting → building", "De chatear a construir", true)],
        idea: {
          en: "One request in, one reply out. The API remembers nothing; your code holds the conversation.",
          es: "Entra una petición, sale una respuesta. La API no recuerda nada; tu código guarda la conversación.",
        },
        body: {
          en: "The same conversation as a chat box, done in Python so you can build your own apps.",
          es: "La misma conversación que en un chat, pero en Python para que puedas construir tus propias apps.",
        },
        terms: [
          t("Messages & roles", "A system instruction, then alternating user and assistant turns.", "Mensajes y roles", "Una instrucción de sistema y luego turnos alternos de usuario y asistente."),
          t("Tokens", "Roughly three-quarters of a word. You pay per token in and out.", "Tokens", "Más o menos tres cuartos de palabra. Pagas por token de entrada y de salida."),
          t("Temperature", "Randomness in wording, not intelligence.", "Temperatura", "Aleatoriedad en la redacción, no inteligencia."),
          t("Top-p", "Keeps only the likeliest tokens until their chances add up to p, then picks among them.", "Top-p", "Deja solo los tokens más probables hasta que sus probabilidades sumen p, y escoge entre ellos."),
          t("Streaming", "Get the reply piece by piece.", "Streaming", "Recibir la respuesta pedazo a pedazo."),
          t("Structured output", "Ask for JSON when your code needs to use the answer.", "Salida estructurada", "Pide JSON cuando tu código tenga que usar la respuesta."),
          t("API keys", "Keep them in environment variables, never in the file.", "Llaves de API", "Guárdalas en variables de entorno, nunca en el archivo."),
        ],
        notes: ["what-happens-in-one-call-to-an-llm"],
        res: [
          r(0, "Anthropic: Get Started", "https://docs.claude.com/en/docs/get-started", "docs", "Your first API call in Python.", "Tu primera llamada a la API en Python.", true),
          r(1, "Anthropic: Messages API reference", "https://platform.claude.com/docs/en/api/messages", "docs", "Every parameter. Keep it open while you build.", "Todos los parámetros. Tenla abierta mientras construyes.", false, 3),
          r(2, "W3Schools: Python Requests", "https://www.w3schools.com/python/module_requests.asp", "course", "How code sends and receives data over HTTP.", "Cómo el código envía y recibe datos por HTTP.", false, 2),
          r(3, "Ollama", "https://ollama.com/", "tool", "Run an open model locally. No key, no bill.", "Corre un modelo abierto en local. Sin llave, sin factura.", false, 2),
        ],
      },
      {
        id: "ctx",
        title: { en: "Context, caching & cost", es: "Contexto, caché y costos" },
        chips: [c("Costs money", "Cuesta plata")],
        idea: {
          en: "The context window is everything the model sees at once, and you pay for all of it on every call.",
          es: "La ventana de contexto es todo lo que el modelo ve a la vez, y lo pagas completo en cada llamada.",
        },
        body: {
          en: "Filling it with junk makes answers worse, so choosing what goes in is a skill (context engineering). Caching lets you pay once for a prefix that never changes; put stable content first and changing content last.",
          es: "Llenarla de basura empeora las respuestas, así que elegir qué entra es una habilidad (ingeniería de contexto). La caché te deja pagar una vez por un prefijo que no cambia; pon primero lo estable y al final lo que cambia.",
        },
        terms: [
          t("Context engineering", "Curate what the model sees instead of stuffing everything in.", "Ingeniería de contexto", "Escoger lo que ve el modelo en vez de meterle todo."),
          t("Prompt caching", "Reuse a processed, unchanged prefix cheaply. One edit near the top breaks it.", "Caché de prompts", "Reusar barato un prefijo ya procesado que no cambió. Un cambio cerca del inicio lo rompe."),
          t("Prefill & decode", "Reading the whole prompt at once, then writing the reply one token at a time. The second is the slow part.", "Prefill y decode", "Leer todo el prompt de una vez y luego escribir la respuesta token por token. Lo segundo es lo lento."),
          t("KV cache", "What attention keeps from every earlier token, so none is computed twice. It grows with the context.", "Caché KV", "Lo que la atención guarda de cada token anterior para no calcular ninguno dos veces. Crece con el contexto."),
          t("Batching", "Async jobs at a discount when speed doesn't matter.", "Lotes", "Trabajos asíncronos con descuento cuando la velocidad no importa."),
          t("Routing", "A cheap model for easy steps, the expensive one only where it earns it.", "Enrutamiento", "Un modelo barato para los pasos fáciles y el caro solo donde vale la pena."),
        ],
        notes: ["why-running-a-model-costs-what-it-does"],
        res: [
          r(0, "Anthropic: Context windows", "https://platform.claude.com/docs/en/build-with-claude/context-windows", "docs", "What counts toward the window.", "Qué cuenta dentro de la ventana.", true),
          r(1, "Anthropic: Prompt caching", "https://platform.claude.com/docs/en/build-with-claude/prompt-caching", "docs", "How prefix caching works and what invalidates it.", "Cómo funciona la caché de prefijos y qué la invalida.", false, 3),
          r(2, "Anthropic: Batch processing", "https://platform.claude.com/docs/en/build-with-claude/batch-processing", "docs", "Async jobs at lower cost.", "Trabajos asíncronos a menor costo.", false, 3),
          r(3, "Anthropic: Effective context engineering", "https://www.anthropic.com/engineering/effective-context-engineering-for-ai-agents", "read", "Why curating context beats stuffing it.", "Por qué escoger el contexto le gana a llenarlo.", false, 2),
        ],
      },
      {
        id: "agents",
        title: { en: "Agents, harnesses & the loop", es: "Agentes, el arnés y el ciclo" },
        chips: [c("Where it's going", "Hacia dónde va")],
        idea: {
          en: "An agent is a model in a loop with tools: it asks, your code acts, the result goes back in.",
          es: "Un agente es un modelo en un ciclo con herramientas: él pide, tu código actúa y el resultado vuelve a entrar.",
        },
        body: {
          en: "The model never runs anything itself. Everything around it (tool definitions, execution, memory, permissions, the loop) is the harness, and that's what you build. Most problems don't need an agent; one good prompt or a fixed chain is cheaper and more predictable.",
          es: "El modelo nunca ejecuta nada por sí mismo. Todo lo que lo rodea (definir herramientas, ejecutarlas, memoria, permisos, el ciclo) es el arnés, y eso es lo que construyes. La mayoría de problemas no necesitan un agente; un buen prompt o una cadena fija es más barato y predecible.",
        },
        terms: [
          t("Harness", "The code around the model that runs tools and manages the loop.", "Arnés", "El código alrededor del modelo que ejecuta herramientas y maneja el ciclo."),
          t("Tools", "Describe them as carefully as your prompt; it's all the model sees.", "Herramientas", "Descríbelas con el mismo cuidado que tu prompt; es todo lo que ve el modelo."),
          t("Evals", "Known-good tasks you re-run after every change.", "Evaluaciones", "Tareas con resultado conocido que vuelves a correr tras cada cambio."),
          t("Limits", "Fewest tools that work, hard caps on steps and spend.", "Límites", "Las mínimas herramientas que funcionen, topes firmes de pasos y de gasto."),
        ],
        res: [
          r(0, "Anthropic: Building effective agents", "https://www.anthropic.com/engineering/building-effective-agents", "read", "Workflows vs agents and the patterns worth knowing.", "Flujos de trabajo vs. agentes y los patrones que vale la pena conocer.", true),
          r(1, "Hugging Face: AI Agents Course", "https://huggingface.co/learn/agents-course", "course", "Build the think-act-observe loop yourself.", "Construye tú mismo el ciclo pensar-actuar-observar.", false, 2),
          r(2, "Anthropic: Tool use", "https://platform.claude.com/docs/en/agents-and-tools/tool-use/overview", "docs", "Defining tools and handling the model's calls.", "Definir herramientas y manejar las llamadas del modelo."),
          r(3, "Model Context Protocol", "https://modelcontextprotocol.io/", "docs", "An open standard for plugging tools and data into models.", "Un estándar abierto para conectar herramientas y datos a los modelos.", false, 3),
        ],
      },
      {
        id: "open",
        title: { en: "Open models & fine-tuning", es: "Modelos abiertos y fine-tuning" },
        chips: [c("Last resort", "Último recurso")],
        idea: {
          en: "Fine-tuning keeps training an existing model on your own examples. It changes how a model answers far more than what it knows.",
          es: "El fine-tuning sigue entrenando un modelo existente con tus propios ejemplos. Cambia mucho más cómo responde el modelo que lo que sabe.",
        },
        body: {
          en: "Reach for it last: a better prompt fixes most problems, and giving the model your documents fixes most of the rest. Open-weight models you can download are where you'd try it, often on a free Colab GPU with LoRA.",
          es: "Úsalo de último: un mejor prompt arregla casi todo, y darle tus documentos al modelo arregla casi todo lo demás. Los modelos de pesos abiertos que puedes descargar son donde lo probarías, muchas veces en una GPU gratis de Colab con LoRA.",
        },
        terms: [
          t("Open weights", "Models you can download and run yourself, with Ollama or Hugging Face.", "Pesos abiertos", "Modelos que puedes descargar y correr tú mismo, con Ollama o Hugging Face."),
          t("Fine-tuning", "More training on a few hundred to a few thousand examples of the behaviour you want.", "Fine-tuning", "Más entrenamiento con unos cientos o unos miles de ejemplos del comportamiento que quieres."),
          t("LoRA", "Trains a small add-on instead of the whole model, so the job fits on one GPU.", "LoRA", "Entrena un complemento pequeño en vez del modelo entero, así que el trabajo cabe en una sola GPU."),
          t("Quantization", "Storing each weight in fewer bits. At 4 bits a model is about a third of its 16-bit size and loses little.", "Cuantización", "Guardar cada peso en menos bits. A 4 bits un modelo pesa más o menos un tercio de lo que pesa a 16 y pierde poco."),
          t("Cheap fixes first", "Prompt, then your documents, then tuning. Tune only once you can show the first two fall short.", "Primero lo barato", "Prompt, luego tus documentos, luego ajuste. Ajusta solo cuando puedas mostrar que lo primero no alcanza."),
        ],
        notes: ["why-running-a-model-costs-what-it-does"],
        res: [
          r(0, "Hugging Face: LLM Course, fine-tuning", "https://huggingface.co/learn/llm-course/chapter11/1", "course", "Supervised fine-tuning and LoRA, hands-on.", "Fine-tuning supervisado y LoRA, con práctica.", false, 3),
          r(1, "Hugging Face: Models", "https://huggingface.co/models", "tool", "Browse open models by task, size and licence.", "Explora modelos abiertos por tarea, tamaño y licencia.", false, 3),
          r(2, "Hugging Face: PEFT", "https://huggingface.co/docs/peft/index", "docs", "The library behind LoRA and its relatives.", "La librería detrás de LoRA y sus parientes.", false, 3),
          r(3, "Unsloth: Fine-tuning LLMs Guide", "https://unsloth.ai/docs/get-started/fine-tuning-llms-guide", "read", "A practical walkthrough, from choosing a model to running the result.", "Un recorrido práctico, desde escoger el modelo hasta correr el resultado.", false, 3),
        ],
      },
      {
        id: "papers",
        title: { en: "Reading papers & keeping up", es: "Leer papers y mantenerse al día" },
        chips: [c("Never finished", "Nunca se termina")],
        idea: {
          en: "A paper is read in passes: first its shape, then its argument, and every detail only for the few that matter to you.",
          es: "Un paper se lee por pasadas: primero su forma, luego su argumento, y cada detalle solo en los pocos que te importan.",
        },
        body: {
          en: "The field moves every month, but the foundations in this route barely change. Follow a few good summaries, skim widely, and read deeply only what you'll use. Reproducing one small paper teaches more than skimming fifty.",
          es: "El campo cambia cada mes, pero las bases de esta ruta casi no cambian. Sigue unos pocos buenos resúmenes, ojea mucho y lee a fondo solo lo que vayas a usar. Reproducir un paper pequeño enseña más que ojear cincuenta.",
        },
        terms: [
          t("Three passes", "Title, abstract and figures; then the body, skipping proofs; then the details, as if you had to rebuild it.", "Tres pasadas", "Título, resumen y figuras; luego el cuerpo, saltando las demostraciones; luego los detalles, como si tuvieras que reconstruirlo."),
          t("Preprint", "A paper posted on arXiv before review. Most of ML appears there first, and not all of it holds up.", "Preprint", "Un paper publicado en arXiv antes de que lo revisen. Casi todo el ML aparece ahí primero, y no todo se sostiene."),
          t("Reproduce", "Rerun the code or rebuild the result. The surest way to learn what a paper really shows.", "Reproducir", "Volver a correr el código o reconstruir el resultado. La forma más segura de saber qué muestra de verdad un paper."),
        ],
        res: [
          r(0, "S. Keshav: How to Read a Paper", "https://web.stanford.edu/class/ee384m/Handouts/HowtoReadPaper.pdf", "read", "Three pages on the three-pass method.", "Tres páginas sobre el método de las tres pasadas.", false, 3),
          r(1, "Hugging Face: Daily Papers", "https://huggingface.co/papers", "read", "New papers picked by the community every day, many with code and models.", "Papers nuevos escogidos por la comunidad cada día, muchos con código y modelos.", false, 3),
          r(2, "Distill", "https://distill.pub/", "read", "No longer publishing, but its interactive explanations are still among the clearest.", "Ya no publica, pero sus explicaciones interactivas siguen entre las más claras.", false, 3),
          r(3, "arXiv: Machine Learning, recent", "https://arxiv.org/list/cs.LG/recent", "read", "Where papers appear first. Skim the titles; nobody keeps up with all of it.", "Donde aparecen primero los papers. Ojea los títulos; nadie alcanza a seguirlo todo.", false, 3),
        ],
      },
    ],
  },
];

// ---- Slots
// Visitors' progress is saved in their browser under ids made of slots: "ds.ml.2" for a
// resource, "check.ds.0" for a self-check, "build.ds" for a phase's project. A slot belongs
// to its item for good, wherever the item sits in the list, so resources and checks can be
// reordered freely. A new item takes the next unused number. When one is taken out, add its
// number to the module's `retired` (or the phase's `retiredChecks`) so it is never handed to
// something else, which would tick it for everyone who had ticked the old one.
// Slots run from 0 to 30: the progress code packs each module into one 31-bit number.
// Phase and module ids are part of every saved id, so they never change either.

export const resId = (p: Phase, m: Module, r: Resource) => `${p.id}.${m.id}.${r.n}`;
export const checkId = (p: Phase, c: Check) => `check.${p.id}.${c.n}`;
export const buildId = (p: Phase) => `build.${p.id}`;
export const MAX_SLOT = 30;

// fails the build when two items share a slot or a retired one comes back
function checkSlots(list: { n: number }[], retired: number[] = [], where: string) {
  const seen = new Set<number>();
  for (const { n } of list) {
    if (!Number.isInteger(n) || n < 0 || n > MAX_SLOT) throw new Error(`learn.ts: slot ${n} in ${where} is outside 0–${MAX_SLOT}`);
    if (seen.has(n)) throw new Error(`learn.ts: slot ${n} is used twice in ${where}`);
    if (retired.includes(n)) throw new Error(`learn.ts: slot ${n} in ${where} is retired; take the next unused number`);
    seen.add(n);
  }
}
const ids = new Set<string>();
for (const p of phases) {
  if (ids.has(p.id)) throw new Error(`learn.ts: phase id "${p.id}" is used twice`);
  ids.add(p.id);
  checkSlots(p.check, p.retiredChecks, `the self-check of ${p.id}`);
  const mods = new Set<string>();
  for (const m of p.modules) {
    if (mods.has(m.id)) throw new Error(`learn.ts: module id "${m.id}" is used twice in ${p.id}`);
    mods.add(m.id);
    checkSlots(m.res, m.retired, `${p.id}.${m.id}`);
  }
}
