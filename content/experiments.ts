// The notes' interactive figures (components/LlmFigures.tsx, MathsFigures.tsx and
// DitherFigures.tsx): the question each one answers, and its "Try this" experiments.
//
// A finished experiment is saved with Learn ML's progress, in this browser, under
//   fx.<figure>.<experiment>        e.g. fx.likelihood:nll.log
// and Learn ML counts them next to each note. The figure is its :: name, plus its mode or view
// when the same figure appears more than once ("softmax:loss"). Its id is fixed by the figure,
// not by the note, so a figure used in two notes shares its ticks.
//
// Slots: each list is in slot order, and the progress code stores an experiment by its place
// here. Only ever add to the end of a list; to take one out, leave its place as "".

export const EXPERIMENTS: Record<string, string[]> = {
  likelihood: ["peak", "more", "all"],
  "likelihood:nll": ["under", "log"],
  outliers: ["up", "sq", "back"],
  softmax: ["shift", "gap"],
  "softmax:loss": ["wrong", "right"],
  "softmax:temp": ["cold", "hot"],
  pipeline: ["temp", "max"],
  tokens: ["lang", "spell"],
  attention: ["amb", "last", "first"],
  sampling: ["zero", "hot", "topp"],
  generate: ["end", "cut"],
  phases: ["prompt", "reply"],
  kvcache: ["full", "heads", "q4"],
  prefix: ["doc", "clock"],
  quantize: ["two", "eight"],
  bandwidth: ["deck", "big", "mine"],
  // components/MathsFigures.tsx
  minkowski: ["p1", "p2", "big"],
  dice: ["one", "two", "ten"],
  stepsize: ["small", "one", "boom"],
  valleys: ["trap", "deep", "jump"],
  pcafit: ["find", "worst"],
  unmix: ["hum", "drum"],
  tangent: ["line", "bottom", "steep"],
  // components/DitherFigures.tsx
  dither: ["one", "eight", "fs"],
};

/** The question each figure answers: shown on top of it, and in the feeds in its place. */
export const QUESTIONS: Record<string, { en: string; es: string }> = {
  "likelihood": { en: "Which coin best explains the flips you saw?", es: "¿Qué moneda explica mejor los lanzamientos que viste?" },
  "likelihood:nll": { en: "Why does everyone take the log?", es: "¿Por qué todo el mundo saca el logaritmo?" },
  "outliers": { en: "When does mean squared error mislead you?", es: "¿Cuándo te engaña el error cuadrático medio?" },
  "softmax": { en: "What does softmax do to the model's scores?", es: "¿Qué le hace softmax a los puntajes del modelo?" },
  "softmax:loss": { en: "Why does cross-entropy punish confident mistakes hardest?", es: "¿Por qué la entropía cruzada castiga más los errores con confianza?" },
  "softmax:temp": { en: "What does temperature change, and what doesn't it?", es: "¿Qué cambia la temperatura, y qué no?" },
  "pipeline": { en: "Where does each setting of your request act?", es: "¿Dónde actúa cada ajuste de tu petición?" },
  "tokens": { en: "What does the model actually receive?", es: "¿Qué recibe el modelo en realidad?" },
  "attention": { en: "How does the model work out what “it” refers to?", es: "¿Cómo sabe el modelo quién estaba cansado?" },
  "sampling": { en: "What do temperature and top-p do to the reply?", es: "¿Qué le hacen la temperatura y top-p a la respuesta?" },
  "generate": { en: "Why does a reply stop where it stops?", es: "¿Por qué una respuesta termina donde termina?" },
  "phases": { en: "Why is a long reply slow when a long prompt isn't?", es: "¿Por qué una respuesta larga es lenta y un prompt largo no?" },
  "kvcache": { en: "How much memory does a long conversation need?", es: "¿Cuánta memoria necesita una conversación larga?" },
  "prefix": { en: "In what order should a prompt go, so caching works?", es: "¿En qué orden debe ir un prompt para que la caché funcione?" },
  "quantize": { en: "What do you lose when weights get fewer bits?", es: "¿Qué se pierde cuando los pesos tienen menos bits?" },
  "bandwidth": { en: "How fast can a model run on a given machine?", es: "¿Qué tan rápido puede correr un modelo en una máquina dada?" },
  "minkowski": { en: "What does the power p do to a distance?", es: "¿Qué le hace la potencia p a una distancia?" },
  "dice": { en: "Why does a mix of many things look like a bell?", es: "¿Por qué una mezcla de muchas cosas parece una campana?" },
  "stepsize": { en: "How big should each step be?", es: "¿Qué tan grande debe ser cada paso?" },
  "valleys": { en: "Does where you start decide where you end up?", es: "¿El punto de partida decide dónde terminas?" },
  "pcafit": { en: "Which single line keeps the most of the data?", es: "¿Qué línea, sola, conserva más de los datos?" },
  "unmix": { en: "Can you pull one sound back out of a mix?", es: "¿Puedes sacar un sonido de una mezcla?" },
  "tangent": { en: "What is the slope where you're standing?", es: "¿Cuál es la pendiente donde estás parado?" },
  "dither": { en: "Why does dither-moon use a fixed grid of thresholds?", es: "¿Por qué dither-moon usa una cuadrícula fija de umbrales?" },
};

/** The figure a :: line draws, as EXPERIMENTS names it. */
export const figureKey = (name: string, props: Record<string, string> = {}) => {
  const variant = props.mode ?? props.view;
  // the default mode or view of a figure ("probs", "l") is the figure itself
  return variant && variant !== "probs" && variant !== "l" ? `${name}:${variant}` : name;
};

export const experimentId = (figure: string, task: string) => `fx.${figure}.${task}`;

/** Every experiment in a list of figures, as saved ids. */
export const experimentsOf = (figures: string[]) =>
  [...new Set(figures)].flatMap((f) => (EXPERIMENTS[f] ?? []).filter(Boolean).map((x) => experimentId(f, x)));
