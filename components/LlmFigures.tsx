"use client";

// Interactive figures for the notes on losses, LLM calls and inference costs. Same style as
// LearnFigures.tsx (bone lines, blue for the one thing to look at, the pixel font).
//
// Each figure is built around one question. It opens with the question, then the drawing,
// a row of live numbers, the controls, and two or three small experiments. Doing an
// experiment (or pressing "show me") reveals what it shows and why it matters in practice.
// Nothing above the controls changes size while you use them, so they never move under
// the pointer.
//
// Notes place them with a :: line (see NoteFigures.tsx):
//
//   ::likelihood view=l|nll       coin flips, a slider for p, and L(p) or −log L(p)
//                                 (view=l asks about the best coin, view=nll about why the log)
//   ::outliers                    a line fitted by squared error and one by absolute error; drag a point
//   ::softmax    mode=probs|loss|temp   logits → probabilities; the loss and its slopes; temperature
//   ::pipeline                    the path of one API call, and where each request setting acts
//   ::tokens                      a toy tokenizer to type into
//   ::attention                   which earlier words one word looks at
//   ::sampling                    temperature, top-p, and drawing the next token
//   ::generate                    the loop: one token per pass, and why it stopped
//   ::phases                      prefill and decode on a timeline
//   ::kvcache                     the KV cache against memory, by context length
//   ::prefix                      prompt caching: what one edit costs
//   ::quantize                    rounding a block of weights to fewer bits
//   ::bandwidth                   the decode speed ceiling on a few machines, or yours
//
// Each takes caption="…". The words inside follow the page's language. Everything starts in
// the same state on the server and in the browser; randomness only happens on a click.
// The frame they share (question, numbers, controls, experiments) is in FigureKit.tsx.


import { useEffect, useMemo, useRef, useState } from "react";
import { Arrows, seeded } from "@/components/LearnFigures";
import { figureKey } from "@/content/experiments";
import {
  Btn,
  Choice,
  FigureCtx,
  Formula,
  Fx,
  NB,
  Slider,
  Stats,
  clamp,
  fmt,
  pct,
  r2,
  sum,
  useSvgId,
  useT,
  type Lang,
  type P,
  type Task,
} from "@/components/FigureKit";

// ------------------------------------------------------------------ likelihood (coin flips)

const FLIPS = [10, 100, 1000, 10000];

function Likelihood({ p }: { p: P }) {
  const { lang, t } = useT();
  const nllNote = p.view === "nll";
  const [flips, setFlips] = useState<boolean[]>(() => Array.from({ length: 10 }, (_, i) => i < 7));
  const [q, setQ] = useState(0.5);
  const [view, setView] = useState<"l" | "nll">(nllNote ? "nll" : "l");
  const [n, setN] = useState(10);
  const k = flips.filter(Boolean).length;
  const K = (k * n) / 10;
  const L = (x: number) => x ** K * (1 - x) ** (n - K); // computed the naive way on purpose: it underflows
  const nll = (x: number) => -(K * Math.log(x) + (n - K) * Math.log(1 - x));
  const best = k / 10;
  const top = L(best);
  const gone = top === 0;
  const yMax = Math.max(nll(0.02), nll(0.98));

  const X = (x: number) => 60 + x * 420;
  const Y = (v: number) => 230 - (view === "l" ? (gone ? 0 : v / (top * 1.1)) : Math.min(v, yMax) / yMax) * 200;
  const curve = Array.from({ length: 201 }, (_, i) => {
    const x = view === "l" ? i / 200 : 0.0025 + (i / 200) * 0.995;
    return `${i ? "L" : "M"}${X(x).toFixed(1)} ${Y(view === "l" ? L(x) : nll(x)).toFixed(1)}`;
  }).join("");
  const here = view === "l" ? L(q) : nll(q);
  // 1, 0.25, 0.00222, 9.33e-302: never "1.000", which reads as a thousand in Spanish
  const sig = (v: number) => (v === 0 ? "0" : v >= 0.01 ? String(Number(v.toFixed(3))) : v.toPrecision(3));
  const qs = q.toFixed(2);
  const om = (1 - q).toFixed(2);
  const Ks = fmt(lang, K);
  const Ts = fmt(lang, n - K);

  const tasks: Task[] = nllNote
    ? [
        {
          id: "under",
          ask: t("Show L(p) and switch to 10,000 flips.", "Muestra L(p) y pasa a 10.000 lanzamientos."),
          done: view === "l" && n === 10000,
          found: t(
            "The curve is gone. Every value is smaller than about 10⁻³⁰⁸, the smallest number a computer's usual floats can hold, so all of them round to 0, and a curve of zeros has no peak to find.",
            "La curva desapareció. Cada valor es menor que unos 10⁻³⁰⁸, el número más pequeño que cabe en los decimales de siempre del computador, así que todos se redondean a 0, y una curva de ceros no tiene pico que encontrar.",
          ),
        },
        {
          id: "log",
          ask: t("Keep 10,000 flips and switch to −log L(p).", "Deja los 10.000 lanzamientos y pasa a −log L(p)."),
          done: view === "nll" && n === 10000,
          found: t(
            "Same data, and a clean valley with its bottom at 0.7. The log turned a product of 10,000 small numbers into a sum of 10,000 ordinary ones. Every training loop lives on this side of the log.",
            "Los mismos datos, y un valle limpio con el fondo en 0.7. El logaritmo convirtió un producto de 10.000 números pequeños en una suma de 10.000 números normales. Todo ciclo de entrenamiento vive de este lado del logaritmo.",
          ),
        },
      ]
    : [
        {
          id: "peak",
          ask: t("Move p to the top of the curve.", "Mueve p hasta la cima de la curva."),
          done: view === "l" && Math.abs(q - best) < 0.015,
          found: t(
            "It peaks at the share of heads. Here maximum likelihood gives the answer you'd have guessed anyway. It earns its keep where there's nothing to guess, like the millions of weights in a network: same rule, found by gradient descent instead of by eye.",
            "El pico está en la proporción de caras. Aquí la máxima verosimilitud da la respuesta que habrías adivinado de todas formas. Se gana el puesto donde no hay nada que adivinar, como los millones de pesos de una red: la misma regla, encontrada con descenso de gradiente en vez de a ojo.",
          ),
        },
        {
          id: "more",
          ask: t("Switch to 1,000 flips.", "Pasa a 1.000 lanzamientos."),
          done: n >= 1000,
          found: t(
            "Same peak, much narrower curve. 7 heads in 10 can't rule out a fair coin; 700 in 1,000 can. More data makes the likelihood sharper, which is a fair one-line summary of why models want so much of it.",
            "El mismo pico, una curva mucho más angosta. 7 caras de 10 no descartan una moneda justa; 700 de 1.000 sí. Más datos vuelven más aguda la verosimilitud, que es un buen resumen en una línea de por qué los modelos quieren tantos.",
          ),
        },
        {
          id: "all",
          ask: t("Turn every coin to heads.", "Pon todas las monedas en cara."),
          done: k === 10,
          found: t(
            "Now the best coin is p = 1, one that can never land tails, and ten flips were enough to claim it. Maximum likelihood trusts the data completely. That's overfitting in its smallest form, and why models get more data, or a penalty for extreme answers.",
            "Ahora la mejor moneda es p = 1, una que nunca puede caer sello, y bastaron diez lanzamientos para afirmarlo. La máxima verosimilitud le cree todo a los datos. Ese es el sobreajuste en su forma más pequeña, y la razón por la que a los modelos se les dan más datos, o un castigo por las respuestas extremas.",
          ),
        },
      ];

  return (
    <Fx
      p={p}
      label={t(
        `${view === "l" ? "The likelihood" : "The negative log-likelihood"} of ${Ks} heads in ${fmt(lang, n)} flips, for every p; the best p is ${best}`,
        `${view === "l" ? "La verosimilitud" : "La log-verosimilitud negativa"} de ${Ks} caras en ${fmt(lang, n)} lanzamientos, para cada p; la mejor p es ${best}`,
      )}
      draw={
        <svg viewBox="0 0 520 262">
          <path className="dg-line dg-ash" d="M60 24V230H484" />
          {[0, 0.25, 0.5, 0.75, 1].map((x) => (
            <text key={x} className="dg-m" x={X(x)} y="250" textAnchor="middle">
              {x}
            </text>
          ))}
          {view === "l" ? (
            <>
              {!gone && (
                <>
                  <text className="dg-m" x="54" y={r2(Y(top) + 5)} textAnchor="end">{sig(top)}</text>
                  <path className="dg-grid" d={`M60 ${r2(Y(top))}H484`} />
                </>
              )}
              <text className="dg-m" x="54" y="235" textAnchor="end">0</text>
            </>
          ) : (
            [0, yMax / 2, yMax].map((v) => (
              <g key={v}>
                <path className="dg-grid" d={`M60 ${r2(Y(v))}H484`} />
                <text className="dg-m" x="54" y={r2(Y(v) + 5)} textAnchor="end">{fmt(lang, v)}</text>
              </g>
            ))
          )}
          <text className="dg-m" x="66" y="18">{view === "l" ? "L(p)" : "−log L(p)"}</text>
          <text className="dg-m" x="496" y="235">p</text>
          <path className="dg-line dg-dash dg-ash" d={`M${X(best)} 26V230`} />
          <text className="dg-m" x={clamp(X(best), 110, 430)} y="18" textAnchor="middle">
            {t("best", "mejor")}: p = {best}
          </text>
          <path className="dg-line dg-thick" d={curve} />
          {gone && view === "l" && (
            <text className="dg-t dg-blue-t" x="272" y="200" textAnchor="middle">
              {t("every value rounds to 0", "todos los valores se redondean a 0")}
            </text>
          )}
          <path className="dg-line dg-thin dg-blue" d={`M${r2(X(q))} ${r2(Y(here))}V230`} />
          <rect className="dg-solid dg-blue" x={r2(X(q) - 5)} y={r2(Y(here) - 5)} width="10" height="10" />
        </svg>
      }
      stats={
        <Formula>
          {view === "l"
            ? `L(${qs}) = ${qs}^${Ks} × ${om}^${Ts} = ${sig(L(q))}`
            : `−log L(${qs}) = −${Ks}·log ${qs} − ${Ts}·log ${om} = ${fmt(lang, nll(q), 1)}`}
        </Formula>
      }
      controls={
        <>
          <div className="fx-choice" role="group" aria-label={t("Ten flips: press one to turn it over", "Diez lanzamientos: toca uno para voltearlo")}>
            <span className="fx-label fx-w6">{t(`heads ${k}/10`, `caras ${k}/10`)}</span>
            {flips.map((h, i) => (
              <button
                key={i}
                type="button"
                className="fx-coin"
                aria-pressed={h}
                aria-label={`${i + 1}: ${h ? t("heads", "cara") : t("tails", "sello")}`}
                onClick={() => setFlips((f) => f.map((v, j) => (j === i ? !v : v)))}
              >
                {h ? t("H", "C") : t("T", "S")}
              </button>
            ))}
          </div>
          <Choice
            label={t("flips", "lanzamientos")}
            value={n}
            onChange={setN}
            options={(nllNote ? FLIPS : FLIPS.slice(0, 3)).map((v) => ({ v, label: fmt(lang, v) }))}
          />
          <Slider label={t("coin's p", "p de la moneda")} value={q} min={0.01} max={0.99} step={0.01} onChange={setQ} show={qs} />
          <Choice
            label={t("show", "ver")}
            value={view}
            onChange={setView}
            options={[
              { v: "l", label: "L(p)" },
              { v: "nll", label: "−log L(p)" },
            ]}
          />
        </>
      }
      tasks={tasks}
    />
  );
}

// ------------------------------------------------------------------ outliers (squared vs absolute error)

const OUT_BASE = (() => {
  const r = seeded(5);
  return Array.from({ length: 10 }, (_, i) => [i + 1, 2 + 1.2 * (i + 1) + (r() - 0.5) * 2.4] as [number, number]);
})();
const OUT_I = 8; // the point you can move

/** weighted least squares for y = a + b·x */
function wls(pts: [number, number][], w: number[]): [number, number] {
  const W = sum(w);
  const mx = sum(pts.map(([x], i) => w[i] * x)) / W;
  const my = sum(pts.map(([, y], i) => w[i] * y)) / W;
  const sxy = sum(pts.map(([x, y], i) => w[i] * (x - mx) * (y - my)));
  const sxx = sum(pts.map(([x], i) => w[i] * (x - mx) ** 2));
  const b = sxy / sxx;
  return [my - b * mx, b];
}

/** least absolute error, by reweighting: each point counts 1/|its miss| */
function lad(pts: [number, number][]): [number, number] {
  let ab = wls(pts, pts.map(() => 1));
  for (let it = 0; it < 80; it++) {
    const w = pts.map(([x, y]) => 1 / Math.max(Math.abs(y - ab[0] - ab[1] * x), 1e-4));
    ab = wls(pts, w);
  }
  return ab;
}

// the slope with every point where it was measured (both fits agree closely there)
const OUT_REF = wls(OUT_BASE, OUT_BASE.map(() => 1))[1];

function Outliers({ p }: { p: P }) {
  const { t } = useT();
  const clip = useSvgId();
  const [oy, setOyNow] = useState(27);
  // the point starts raised, so "drag it to 25 or higher" only counts once it has been moved
  const [moved, setMoved] = useState(false);
  const setOy = (v: number) => {
    setOyNow(v);
    setMoved(true);
  };
  const [squares, setSquares] = useState(false);
  const svg = useRef<SVGSVGElement>(null);
  const drag = useRef(false);
  const pts = OUT_BASE.map(([x, y], i) => [x, i === OUT_I ? oy : y] as [number, number]);
  const sq = wls(pts, pts.map(() => 1));
  const ab = lad(pts);
  const X = (x: number) => 60 + (x - 0.5) * 42;
  const Y = (y: number) => 250 - y * 7.333;
  const line = ([a, b]: [number, number]) => `M${X(0.5)} ${Y(a + b * 0.5)}L${X(10.5)} ${Y(a + b * 10.5)}`;
  const off = (b: number) => `${b >= OUT_REF ? "+" : "−"}${pct(Math.abs(b - OUT_REF) / OUT_REF)}`;

  const move = (e: React.PointerEvent) => {
    const m = svg.current?.getScreenCTM();
    if (!m) return;
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(m.inverse());
    setOy(Math.round(clamp((250 - pt.y) / 7.333, 0, 30) * 10) / 10);
  };

  return (
    <Fx
      p={p}
      label={t(
        "Ten points and two fitted lines: squared error tilts towards the moved point, absolute error mostly ignores it",
        "Diez puntos y dos rectas ajustadas: el error cuadrático se inclina hacia el punto movido, el absoluto casi lo ignora",
      )}
      draw={
        <svg
          ref={svg}
          viewBox="0 0 520 272"
          onPointerMove={(e) => drag.current && move(e)}
          onPointerUp={() => (drag.current = false)}
          onPointerCancel={() => (drag.current = false)}
        >
          <defs>
            <clipPath id={clip}>
              <rect x="60" y="24" width="424" height="226" />
            </clipPath>
          </defs>
          <path className="dg-line dg-ash" d="M60 24V250H484" />
          <g clipPath={`url(#${clip})`}>
            {squares &&
              pts.map(([x, y], i) => {
                const fit = sq[0] + sq[1] * x;
                const s = Math.abs(y - fit) * 7.333;
                return (
                  <rect
                    key={i}
                    className={`fx-sq ${i === OUT_I ? "is-big" : ""}`}
                    x={x > 5 ? X(x) - s : X(x)}
                    y={Math.min(Y(y), Y(fit))}
                    width={s}
                    height={s}
                  />
                );
              })}
            <path className="dg-line dg-thick dg-blue" d={line(sq)} />
            <path className="dg-line dg-thick dg-dash" d={line(ab)} />
          </g>
          {pts.map(([x, y], i) =>
            i === OUT_I ? null : <rect key={i} className="dg-solid dg-ash" x={X(x) - 4} y={Y(y) - 4} width="8" height="8" />,
          )}
          <path className="dg-line dg-thin dg-ash dg-dash" d={`M${X(9)} ${Y(OUT_BASE[OUT_I][1])}V${Y(oy)}`} />
          <rect className="dg-solid" x={X(9) - 6} y={Y(oy) - 6} width="12" height="12" />
          <rect
            className="fx-handle"
            x={X(9) - 18}
            y={Y(oy) - 18}
            width="36"
            height="36"
            onPointerDown={(e) => {
              drag.current = true;
              (e.target as Element).setPointerCapture?.(e.pointerId);
              move(e);
            }}
          />
          <text className="dg-m" x={X(9) + 12} y={clamp(Y(oy) - 10, 16, 240)}>
            {t("drag me", "arrástrame")}
          </text>
          <path className="dg-line dg-thick dg-blue" d="M78 36H102" />
          <text className="dg-m" x="110" y="41">{t("squared error (MSE)", "error cuadrático (MSE)")}</text>
          <path className="dg-line dg-thick dg-dash" d="M78 60H102" />
          <text className="dg-m" x="110" y="65">{t("absolute error", "error absoluto")}</text>
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("slope, point in line", "pendiente, punto en su sitio"), v: OUT_REF.toFixed(2) },
            { k: t("squared error", "error cuadrático"), v: `${sq[1].toFixed(2)} (${off(sq[1])})`, hi: true },
            { k: t("absolute error", "error absoluto"), v: `${ab[1].toFixed(2)} (${off(ab[1])})` },
          ]}
        />
      }
      controls={
        <>
          <Slider label={t("that point", "ese punto")} value={oy} min={0} max={30} step={0.1} onChange={setOy} show={oy.toFixed(1)} />
          <div className="fx-row">
            <Btn onClick={() => setSquares((s) => !s)} pressed={squares}>
              {t("show the squared errors", "mostrar los errores al cuadrado")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "up",
          ask: t("Drag the raised point to 25 or higher.", "Arrastra el punto alto hasta 25 o más."),
          done: moved && oy >= 25,
          found: t(
            "The squared-error line swings towards it, half again as steep as the data says; the absolute-error line barely moves. One bad reading out of ten changed the answer.",
            "La recta del error cuadrático gira hacia él, hasta quedar la mitad más empinada de lo que dicen los datos; la del error absoluto casi no se mueve. Una lectura mala de diez cambió la respuesta.",
          ),
        },
        {
          id: "sq",
          ask: t("Show the squared errors.", "Muestra los errores al cuadrado."),
          done: squares && oy >= 20,
          found: t(
            "Each square is one point's squared miss: what MSE adds up. The bad point's square outweighs all the others together, so pleasing it is most of what MSE cares about. Absolute error adds up lengths instead, and there it's just one long line among ten.",
            "Cada cuadrado es el fallo de un punto, al cuadrado: lo que suma el MSE. El cuadrado del punto malo pesa más que todos los demás juntos, así que complacerlo es casi todo lo que le importa al MSE. El error absoluto suma longitudes, y ahí es solo una línea larga entre diez.",
          ),
        },
        {
          id: "back",
          ask: t("Bring the point back down to the others (about 12).", "Baja el punto de vuelta hasta los demás (más o menos 12)."),
          done: Math.abs(oy - OUT_BASE[OUT_I][1]) < 1.2,
          found: t(
            "The two lines agree again. With honest noise and no wild points, both losses give nearly the same fit, and MSE is smoother to optimise, which is why it's the default. Switch when some of your data can be plain wrong.",
            "Las dos rectas vuelven a coincidir. Con ruido honesto y sin puntos locos, las dos pérdidas dan casi el mismo ajuste, y el MSE es más suave de optimizar, por eso es el que viene por defecto. Cambia cuando parte de tus datos pueda estar simplemente mal.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ softmax, cross-entropy, temperature

function softmax(z: number[], T = 1) {
  const m = Math.max(...z);
  const e = z.map((v) => Math.exp((v - m) / T));
  const s = sum(e);
  return e.map((v) => v / s);
}

function Softmax({ p }: { p: P }) {
  const { t } = useT();
  const mode = p.mode === "loss" ? "loss" : p.mode === "temp" ? "temp" : "probs";
  const names = [t("cat", "gato"), t("dog", "perro"), t("fox", "zorro")];
  const [z, setZ] = useState([2, 1, 0]);
  const [T, setT] = useState(1);
  const [right, setRight] = useState(1);
  const [shifted, setShifted] = useState(false);
  const temp = mode === "temp" ? T : 1;
  const probs = softmax(z, temp);
  const base = softmax(z, 1);
  const ez = z.map((v) => Math.exp(v / temp));
  const row = (i: number) => 52 + i * 58;
  const grad = probs.map((q, i) => q - (i === right ? 1 : 0));
  const loss = -Math.log(probs[right]);
  // never "1.000" or "0.000": in Spanish the first reads as a thousand
  const p3 = (v: number) => (v > 0.9995 ? ">0.999" : v < 0.0005 ? "<0.001" : v.toFixed(3));
  const big = (v: number) => (v >= 1000 ? v.toExponential(1) : v.toFixed(2));

  // the loss curve under the bars, in loss mode
  const LX = (q: number) => 96 + q * 400;
  const LY = (l: number) => 300 - (Math.min(l, 7) / 7) * 80;
  const lossCurve = Array.from({ length: 120 }, (_, i) => {
    const q = 0.001 + (i / 119) * 0.999;
    return `${i ? "L" : "M"}${LX(q).toFixed(1)} ${LY(-Math.log(q)).toFixed(1)}`;
  }).join("");


  const tasks: Task[] =
    mode === "probs"
      ? [
          {
            id: "shift",
            ask: t("Press “+1 to all” a couple of times.", "Toca “+1 a todos” un par de veces."),
            done: shifted,
            found: t(
              "The probabilities don't move: only the gaps between logits matter. Real code uses this to stay safe, subtracting the largest logit before taking e, so the numbers never overflow and the answer is the same.",
              "Las probabilidades no se mueven: solo importan las diferencias entre logits. El código real lo usa para no tener problemas: le resta el logit más grande a todos antes de sacar e, así los números nunca se desbordan y la respuesta es la misma.",
            ),
          },
          {
            id: "gap",
            ask: t("Put cat 3 points above both of the others.", "Pon gato 3 puntos por encima de los otros dos."),
            done: z[0] - Math.max(z[1], z[2]) >= 2.95,
            found: t(
              "Cat gets at least 90%. Each point of gap multiplies the odds by e ≈ 2.7, so three points is already about 20 to 1 against each rival. That's why a model's top choice so often looks very sure of itself.",
              "Gato se lleva al menos el 90 %. Cada punto de diferencia multiplica las probabilidades por e ≈ 2.7, así que tres puntos ya son unas 20 a 1 contra cada rival. Por eso la primera opción de un modelo tan a menudo se ve muy segura de sí misma.",
            ),
          },
        ]
      : mode === "loss"
        ? [
            {
              id: "wrong",
              ask: t("Make the model confidently wrong: the right class under 1%.", "Haz que el modelo se equivoque con confianza: la clase correcta por debajo del 1 %."),
              done: probs[right] < 0.01,
              found: t(
                "The loss passes 4.6 and has no ceiling: at 0.1% it's 6.9. The slope on the right class gets close to −1, the hardest push it can give. Confident mistakes are where training spends most of its effort.",
                "La pérdida pasa de 4.6 y no tiene techo: con 0.1 % es 6.9. La pendiente de la clase correcta se acerca a −1, el empujón más fuerte que puede dar. Los errores con confianza son donde el entrenamiento pone casi todo su esfuerzo.",
              ),
            },
            {
              id: "right",
              ask: t("Now make it confidently right: over 99%.", "Ahora haz que acierte con confianza: más del 99 %."),
              done: probs[right] > 0.99,
              found: t(
                "Loss and slopes all close to 0. Examples the model already gets right barely move it. It's also why a model trained this way can end up overconfident: nothing pushes back once it's right.",
                "La pérdida y las pendientes, todas cerca de 0. Los ejemplos que el modelo ya acierta casi no lo mueven. También por eso un modelo entrenado así puede terminar demasiado seguro: nada lo frena una vez acierta.",
              ),
            },
          ]
        : [
            {
              id: "cold",
              ask: t("Set the temperature to 0.2.", "Pon la temperatura en 0.2."),
              done: T <= 0.25,
              found: t(
                "Cat takes over 99%: the pick is all but fixed. Low temperatures are for answers that should come out the same every time: extraction, classification, code, tests.",
                "Gato se lleva más del 99 %: la elección queda casi fija. Las temperaturas bajas son para respuestas que deben salir igual cada vez: extracción, clasificación, código, pruebas.",
              ),
            },
            {
              id: "hot",
              ask: t("Set it to 2.5 or higher.", "Ponla en 2.5 o más."),
              done: T >= 2.5,
              found: t(
                "The three drift towards a third each, but the order never changes: cat is still first. Temperature can't make a model know more or think differently, only pick less like its favourite.",
                "Los tres se acercan a un tercio cada uno, pero el orden nunca cambia: gato sigue de primero. La temperatura no puede hacer que un modelo sepa más ni que piense distinto, solo que escoja menos como su favorito.",
              ),
            },
          ];

  return (
    <Fx
      p={p}
      label={t(
        `Softmax over cat, dog and fox: ${probs.map((v, i) => `${names[i]} ${p3(v)}`).join(", ")}`,
        `Softmax sobre gato, perro y zorro: ${probs.map((v, i) => `${names[i]} ${p3(v)}`).join(", ")}`,
      )}
      draw={
        <svg viewBox={`0 0 520 ${mode === "loss" ? 318 : 210}`}>
          {mode !== "loss" ? (
            <>
              <text className="dg-m" x="92" y="18">logit</text>
              <text className="dg-m" x="170" y="18">{mode === "temp" ? "e^(z/T)" : "e^z"}</text>
              <text className="dg-m" x="270" y="18">{t("probability", "probabilidad")}</text>
            </>
          ) : (
            <>
              <text className="dg-m" x="96" y="18">{t("probability", "probabilidad")}</text>
              <text className="dg-m" x="400" y="18" textAnchor="middle">{t("slope of the loss", "pendiente de la pérdida")}</text>
            </>
          )}
          {names.map((nm, i) => {
            const y = row(i);
            const hit = mode === "loss" && i === right;
            return (
              <g key={i}>
                <text className={`dg-t ${hit ? "dg-blue-t" : ""}`} x="14" y={y + 6}>
                  {nm}
                </text>
                {mode !== "loss" ? (
                  <>
                    <text className="dg-t" x="92" y={y + 6}>{z[i].toFixed(1)}</text>
                    <text className="dg-t" x="170" y={y + 6}>{big(ez[i])}</text>
                    <rect className="dg-solid dg-faint" x="270" y={y - 9} width="170" height="18" />
                    {mode === "temp" && <rect className="fx-ghost" x="270" y={y - 9} width={r2(170 * base[i])} height="18" />}
                    <rect className="dg-solid dg-blue" x="270" y={y - 9} width={r2(170 * probs[i])} height="18" />
                    <text className="dg-t" x="512" y={y + 6} textAnchor="end">{p3(probs[i])}</text>
                  </>
                ) : (
                  <>
                    <rect className="dg-solid dg-faint" x="96" y={y - 9} width="150" height="18" />
                    <rect className={`dg-solid ${hit ? "dg-blue" : ""}`} x="96" y={y - 9} width={r2(150 * probs[i])} height="18" />
                    <text className="dg-t" x="254" y={y + 6}>{p3(probs[i])}</text>
                    <rect
                      className={`dg-solid ${hit ? "dg-blue" : ""}`}
                      x={grad[i] >= 0 ? 400 : r2(400 + 90 * grad[i])}
                      y={y - 9}
                      width={r2(Math.abs(90 * grad[i]))}
                      height="18"
                    />
                    <text className="dg-t" x={grad[i] >= 0 ? 394 : 406} y={y + 6} textAnchor={grad[i] >= 0 ? "end" : "start"}>
                      {grad[i] >= 0 ? "+" : "−"}
                      {Math.abs(grad[i]).toFixed(3)}
                    </text>
                  </>
                )}
              </g>
            );
          })}
          {mode === "loss" && (
            <>
              <path className="dg-line dg-ash" d="M400 30V190" />
              <text className="dg-m" x="14" y="232">{t("loss", "pérdida")}</text>
              <text className="dg-m" x="14" y="250">= −log p</text>
              <path className="dg-line dg-ash" d="M96 216V300H496" />
              <text className="dg-m" x="96" y="316" textAnchor="middle">0</text>
              <text className="dg-m" x="496" y="316" textAnchor="middle">1</text>
              <text className="dg-m" x="296" y="316" textAnchor="middle">{t("probability of the right class", "probabilidad de la clase correcta")}</text>
              <path className="dg-line" d={lossCurve} />
              <rect className="dg-solid dg-blue" x={r2(LX(probs[right]) - 5)} y={r2(LY(loss) - 5)} width="10" height="10" />
            </>
          )}
          {mode === "temp" && (
            <>
              <rect className="fx-ghost" x="270" y="190" width="16" height="10" />
              <text className="dg-m" x="292" y="200">{t("at T = 1", "con T = 1")}</text>
            </>
          )}
        </svg>
      }
      stats={
        mode === "probs" ? (
          <Formula>{`${ez.map(big).join(" + ")} = ${big(sum(ez))}`}</Formula>
        ) : mode === "loss" ? (
          <Stats
            items={[
              { k: t("p(right class)", "p(clase correcta)"), v: p3(probs[right]) },
              { k: t("loss", "pérdida"), v: loss.toFixed(2), hi: true },
              { k: t("its slope", "su pendiente"), v: grad[right].toFixed(3) },
            ]}
          />
        ) : (
          <Formula>{`logits ÷ T = ${z.map((v) => (v / T).toFixed(1)).join(", ")}`}</Formula>
        )
      }
      controls={
        <>
          {mode === "loss" && (
            <Choice label={t("the photo is a", "la foto es un")} value={right} onChange={setRight} options={names.map((nm, i) => ({ v: i, label: nm }))} />
          )}
          {mode === "temp" ? (
            <Slider label={t("temperature", "temperatura")} value={T} min={0.1} max={3} step={0.05} onChange={setT} show={T.toFixed(2)} />
          ) : (
            names.map((nm, i) => (
              <Slider
                key={i}
                label={`logit ${nm}`}
                value={z[i]}
                min={-3}
                max={6}
                step={0.1}
                onChange={(v) => setZ((zz) => zz.map((x, j) => (j === i ? v : x)))}
                show={z[i].toFixed(1)}
              />
            ))
          )}
          {mode === "probs" && (
            <div className="fx-row">
              <Btn
                onClick={() => {
                  setZ((zz) => (Math.max(...zz) >= 6 ? zz.map((x) => x - 3) : zz.map((x) => x + 1)));
                  setShifted(true);
                }}
              >
                {t("+1 to all", "+1 a todos")}
              </Btn>
              <Btn onClick={() => setZ([2, 1, 0])}>{t("back to 2, 1, 0", "volver a 2, 1, 0")}</Btn>
            </div>
          )}
        </>
      }
      tasks={tasks}
    />
  );
}

// ------------------------------------------------------------------ the path of one call

const STAGES = [
  { x: 20, y: 24, en: "messages", es: "mensajes", step: 1 },
  { x: 145, y: 24, en: "one text", es: "un texto", step: 1 },
  { x: 270, y: 24, en: "tokens", es: "tokens", step: 2 },
  { x: 395, y: 24, en: "vectors", es: "vectores", step: 3 },
  { x: 395, y: 134, en: "32 layers", es: "32 capas", step: 4 },
  { x: 270, y: 134, en: "logits", es: "logits", step: 5 },
  { x: 145, y: 134, en: "softmax", es: "softmax", step: 5 },
  { x: 20, y: 134, en: "pick one", es: "escoger uno", step: 6 },
];

function Pipeline({ p }: { p: P }) {
  const { t } = useT();
  const [step, setStep] = useState(0);
  const [sections, setSections] = useState<Record<number, string>>({});
  // the note's own "1. …" to "7. …" headings, so each step can link to its section
  useEffect(() => {
    const found: Record<number, string> = {};
    document.querySelectorAll<HTMLHeadingElement>(".note-text h2[id]").forEach((h) => {
      const m = h.textContent?.match(/^(\d)\./);
      if (m) found[Number(m[1])] = h.id;
    });
    setSections(found);
  }, []);

  const steps = [
    {
      title: t("The whole path", "Todo el camino"),
      text: t(
        "Every call runs this path. Press a box, or use the arrows, to go through it; each step is a section of this note.",
        "Toda llamada recorre este camino. Toca una caja, o usa las flechas, para recorrerlo; cada paso es una sección de esta nota.",
      ),
      fields: [] as string[],
    },
    {
      title: t("Messages become one text", "Los mensajes se vuelven un texto"),
      text: t(
        "Roles and messages are flattened into one text with markers. The whole conversation is sent again on every call.",
        "Roles y mensajes se aplanan en un solo texto con marcas. La conversación completa se manda otra vez en cada llamada.",
      ),
      fields: ["system", "messages"],
    },
    {
      title: t("Text becomes tokens", "El texto se vuelve tokens"),
      text: t(
        "The text is cut into pieces from a fixed vocabulary. The context limit and the input price are counted here, in tokens.",
        "El texto se corta en pedazos de un vocabulario fijo. El límite de contexto y el precio de entrada se cuentan aquí, en tokens.",
      ),
      fields: [t("input tokens", "tokens de entrada")],
    },
    {
      title: t("Tokens become vectors", "Los tokens se vuelven vectores"),
      text: t(
        "Each token number picks one row of the embedding table: 4,096 learned numbers per token in Llama 3 8B.",
        "Cada número de token escoge una fila de la tabla de embeddings: 4.096 números aprendidos por token en Llama 3 8B.",
      ),
      fields: [],
    },
    {
      title: t("32 layers", "32 capas"),
      text: t(
        "Attention and feed-forward blocks rework every vector, 32 times over. Nearly all the computing happens here, and no setting in the request changes it.",
        "Bloques de atención y feed-forward reelaboran cada vector, 32 veces. Aquí pasa casi todo el cómputo, y ningún ajuste de la petición lo cambia.",
      ),
      fields: [],
    },
    {
      title: t("Scores, then probabilities", "Puntajes, luego probabilidades"),
      text: t(
        "The last vector gets one score for each of the 128,256 tokens in the vocabulary, and softmax turns the scores into probabilities.",
        "El último vector recibe un puntaje por cada uno de los 128.256 tokens del vocabulario, y softmax convierte los puntajes en probabilidades.",
      ),
      fields: [],
    },
    {
      title: t("One token is picked", "Se escoge un token"),
      text: t(
        "Temperature and top-p reshape the probabilities, then one token is drawn at random from what's left.",
        "La temperatura y top-p reacomodan las probabilidades, y luego se saca un token al azar de lo que queda.",
      ),
      fields: ["temperature", "top_p"],
    },
    {
      title: t("Repeat", "Repetir"),
      text: t(
        "The token joins the text and steps 3 to 6 run again, once per output token, until the model ends its turn or max_tokens runs out.",
        "El token se suma al texto y los pasos 3 a 6 corren otra vez, una vez por token de salida, hasta que el modelo termina su turno o se acaba max_tokens.",
      ),
      fields: ["max_tokens", "stop_sequences", t("output tokens", "tokens de salida")],
    },
  ];

  const W = 105;
  const H = 46;
  const press = (s: number) => ({
    role: "button",
    tabIndex: 0,
    onClick: () => setStep(s),
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        setStep(s);
      }
    },
  });

  return (
    <Fx
      p={p}
      wide
      mode="group"
      label={t("The path of one call. Press a box to see its step.", "El camino de una llamada. Toca una caja para ver su paso.")}
      draw={
        <svg viewBox="0 0 520 236">
          <Arrows />
          {[0, 1, 2].map((i) => (
            <path key={i} className="dg-line" d={`M${STAGES[i].x + W} 47H${STAGES[i + 1].x - 4}`} markerEnd="url(#dg-arrow)" />
          ))}
          <path className="dg-line" d="M447 70V130" markerEnd="url(#dg-arrow)" />
          {[4, 5, 6].map((i) => (
            <path key={i} className="dg-line" d={`M${STAGES[i].x} 157H${STAGES[i + 1].x + W + 4}`} markerEnd="url(#dg-arrow)" />
          ))}
          <g className="fx-hit" {...press(7)} aria-label={steps[7].title}>
            <path
              className={`dg-line ${step === 7 ? "dg-blue dg-thick" : "dg-dash"}`}
              d={`M72 180V212H512V47H${395 + W + 4}`}
              markerEnd={step === 7 ? "url(#dg-arrow-blue)" : "url(#dg-arrow)"}
            />
            <path className="fx-hit-area" d={`M72 180V212H512V47H${395 + W + 4}`} />
            <text className={`dg-m ${step === 7 ? "fx-blue-m" : ""}`} x="290" y="230" textAnchor="middle">
              {t("7 · add it to the text, run again", "7 · súmalo al texto, otra vuelta")}
            </text>
          </g>
          {STAGES.map((s, i) => {
            const on = s.step === step;
            return (
              <g key={i} className="fx-hit" {...press(s.step)} aria-label={`${s.step}. ${steps[s.step].title}`}>
                <rect className={`dg-box ${on ? "fx-box-on" : ""}`} x={s.x} y={s.y} width={W} height={H} />
                <text className={`dg-t dg-fixed ${on ? "dg-blue-t" : ""}`} x={s.x + W / 2} y={s.y + 29} textAnchor="middle">
                  {t(s.en, s.es)}
                </text>
                <text className={`dg-m ${on ? "fx-blue-m" : ""}`} x={s.x + 4} y={s.y - 5}>
                  {s.step}
                </text>
              </g>
            );
          })}
        </svg>
      }
      stats={
        // every step's text sits in the same cell, so the box is as tall as the longest and never jumps
        <div className="fx-stack" aria-live="polite">
          {steps.map((s, i) => (
            <div key={i} className={`fx-step ${i === step ? "is-on" : ""}`} aria-hidden={i !== step}>
              <p className="fx-step-title">
                {i ? `${i} · ` : ""}
                {s.title}
              </p>
              <p>{s.text}</p>
              <p className="fx-step-meta">
                {s.fields.length ? (
                  <>
                    <span>{t("in your request:", "en tu petición:")}</span>
                    {s.fields.map((f) => (
                      <code key={f}>{f}</code>
                    ))}
                  </>
                ) : (
                  i > 0 && <span>{t("nothing in the request changes this step", "nada de la petición cambia este paso")}</span>
                )}
                {sections[i] && (
                  <a href={`#${sections[i]}`} tabIndex={i === step ? 0 : -1}>
                    {t(`read section ${i} ↓`, `leer la sección ${i} ↓`)}
                  </a>
                )}
              </p>
            </div>
          ))}
        </div>
      }
      controls={
        <div className="fx-row">
          <Btn onClick={() => setStep((s) => Math.max(0, s - 1))} disabled={step === 0} label={t("previous step", "paso anterior")}>
            ←
          </Btn>
          <span className="fx-count">{step ? `${step} / 7` : "· / 7"}</span>
          <Btn onClick={() => setStep((s) => Math.min(7, s + 1))} disabled={step === 7} label={t("next step", "paso siguiente")}>
            →
          </Btn>
        </div>
      }
      tasks={[
        {
          id: "temp",
          ask: t("Find the step where temperature acts.", "Encuentra el paso donde actúa la temperatura."),
          done: step === 6,
          found: t(
            "Step 6, at the very end. Everything before the pick, which is nearly all the work, is identical at any temperature. Changing it doesn't change the cost or what the model computed, only how it chooses from the result.",
            "El paso 6, al final de todo. Todo lo que pasa antes de escoger, que es casi todo el trabajo, es idéntico con cualquier temperatura. Cambiarla no cambia el costo ni lo que el modelo calculó, solo cómo escoge entre el resultado.",
          ),
        },
        {
          id: "max",
          ask: t("Find the step where max_tokens acts.", "Encuentra el paso donde actúa max_tokens."),
          done: step === 7,
          found: t(
            "Step 7: it only counts turns of the loop. The model isn't told about it, so it doesn't plan a shorter answer; it just gets cut off. Ask for brevity in the prompt, and keep max_tokens as a safety cap.",
            "El paso 7: solo cuenta vueltas del ciclo. Al modelo no se lo dicen, así que no planea una respuesta más corta; simplemente lo cortan. Pide brevedad en el prompt, y deja max_tokens como un tope de seguridad.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ a toy tokenizer

// A few hundred pieces, English-heavy the way real vocabularies are. Real ones have 100k–200k
// entries learned from data; this one is hand-picked, but it cuts text the same way:
// the longest piece it knows, again and again. A space belongs to the piece after it.
const WORDS =
  "the a an is are was were be been of to in on at for with as by and or but not that this it its from than then so because " +
  "why what how when where who which many much more most very too far did does do can you your one ones two " +
  "sky blue red green light air sun sunlight colour colours color colors short long wave waves reaches eyes every direction " +
  "made molecules scatter scatters scattered answer paragraph see letters word words model models token tokens text " +
  "animal street cross tired wide " +
  // Spanish: the commonest words, plus the ones in the examples
  "el la los las de del que y en un una por con para se lo al es no más muy cielo azul porque aire luz sol";
const PIECES =
  "un believ able str aw berry in creí ble fer car ril s es ed ing er ers ly al tion ation ment ness " +
  "ci elo ción mente ar ir os as an ue qu az ul dis per sa ro ja po rque ai re lu ta te ti to do da ma mo ca co ce na ne ni " +
  "no so ra ri le li lo ga go mu cho tra ec ol ores ond cor tas ales gas así des de";
const STARTS = "Why What How The When It Sun Light Blue Because Sunlight El La Por Porque Cuando Se Es Azul Los Las";
const VOCAB = [
  ...WORDS.split(" ").filter(Boolean).map((w) => " " + w),
  ...STARTS.split(" "),
  ...PIECES.split(" ").filter(Boolean).flatMap((w) => [w, " " + w]),
  " ",
  ".",
  ",",
  "?",
  "¿",
  "!",
  "'",
  "'s",
  "n't",
];
const VOCAB_ID = new Map<string, number>();
VOCAB.forEach((v) => VOCAB_ID.has(v) || VOCAB_ID.set(v, 1000 + VOCAB_ID.size * 7));
const LONGEST = Math.max(...VOCAB.map((v) => v.length));

function tokenize(text: string) {
  const out: { text: string; id: number }[] = [];
  let i = 0;
  while (i < text.length) {
    let len = Math.min(LONGEST, text.length - i);
    while (len > 1 && !VOCAB_ID.has(text.slice(i, i + len))) len--;
    const piece = text.slice(i, i + len);
    out.push({ text: piece, id: VOCAB_ID.get(piece) ?? piece.codePointAt(0)! });
    i += len;
  }
  return out;
}

function Tok({ text, id, cls }: { text: string; id?: number; cls?: string }) {
  const lead = text.startsWith(" ");
  return (
    <span className={`fx-tok ${cls ?? ""}`}>
      <span>
        {lead && <span className="fx-sp">·</span>}
        {lead ? text.slice(1) : text}
      </span>
      {id != null && <small>{id}</small>}
    </span>
  );
}

const SENT_EN = "The sky is blue because air scatters blue light more than red light.";
const SENT_ES = "El cielo es azul porque el aire dispersa más la luz azul que la roja.";

function Tokens({ p }: { p: P }) {
  const { lang, t } = useT();
  const presets = [
    { k: "q", label: t("the question", "la pregunta"), text: t("Why is the sky blue?", "¿Por qué el cielo es azul?") },
    { k: "en", label: "English", text: SENT_EN },
    { k: "es", label: "español", text: SENT_ES },
    { k: "spell", label: t("strawberry", "ferrocarril"), text: t("How many r's are in strawberry?", "¿Cuántas erres tiene ferrocarril?") },
  ];
  const [text, setText] = useState(presets[0].text);
  const [seen, setSeen] = useState<Record<string, boolean>>({});
  const toks = tokenize(text);
  const enN = tokenize(SENT_EN).length;
  const esN = tokenize(SENT_ES).length;
  const pick = (k: string, v: string) => {
    setText(v);
    setSeen((s) => ({ ...s, [k]: true }));
  };
  return (
    <Fx
      p={p}
      wide
      mode="text"
      controlsFirst
      draw={
        <div className="fx-tokens is-tall" aria-label={t("Tokens", "Tokens")}>
          {toks.map((x, i) => (
            <Tok key={i} text={x.text} id={x.id} cls={i % 2 ? "is-alt" : ""} />
          ))}
        </div>
      }
      stats={
        <Stats
          items={[
            { k: t("characters", "caracteres"), v: fmt(lang, text.length) },
            { k: "tokens", v: fmt(lang, toks.length), hi: true },
            { k: t("characters per token", "caracteres por token"), v: (text.length / Math.max(1, toks.length)).toFixed(1) },
          ]}
        />
      }
      controls={
        <>
          <input
            className="fx-input"
            type="text"
            value={text}
            maxLength={160}
            spellCheck={false}
            aria-label={t("Text to cut into tokens", "Texto para cortar en tokens")}
            onChange={(e) => setText(e.target.value)}
          />
          <div className="fx-choice" role="group" aria-label={t("Examples", "Ejemplos")}>
            <span className="fx-label">{t("load", "cargar")}</span>
            {presets.map((x) => (
              <button key={x.k} type="button" aria-pressed={text === x.text} onClick={() => pick(x.k, x.text)}>
                {x.label}
              </button>
            ))}
          </div>
        </>
      }
      tasks={[
        {
          id: "lang",
          ask: t("Load the English sentence, then the Spanish one.", "Carga la frase en inglés y luego la de español."),
          done: !!(seen.en && seen.es),
          found: t(
            `Same meaning, ${enN} tokens against ${esN}: about ${pct(esN / enN - 1)} more in Spanish, and real tokenizers show a similar gap. Every token costs money, context space and generation time, so estimates built on “4 characters per token” come up short in Spanish.`,
            `El mismo significado, ${enN} tokens contra ${esN}: más o menos un ${pct(esN / enN - 1)} más en español, y los tokenizadores reales muestran una brecha parecida. Cada token cuesta plata, espacio de contexto y tiempo de generación, así que las cuentas hechas con “4 caracteres por token” se quedan cortas en español.`,
          ),
        },
        {
          id: "spell",
          ask: t("Load the strawberry question.", "Carga la pregunta de ferrocarril."),
          done: !!seen.spell,
          found: t(
            "The word arrives as str, aw, berry: three numbers, no letters. To count its r's the model has to remember how a word it has never seen spelled out is spelled. Ask it to spell the word letter by letter first and it does much better, because then the letters are tokens.",
            "La palabra llega como fer, ro, car, ril: cuatro números, ninguna letra. Para contar sus erres el modelo tiene que recordar cómo se escribe una palabra que nunca ha visto deletreada. Pídele que primero la deletree letra por letra y le va mucho mejor, porque entonces las letras sí son tokens.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ attention

// one head, written by hand: for some words, how much of each earlier word they pull in
type AttSet = { words: string[]; ends: [string, string]; ambiguous: number; special: Record<string, Record<number, number>> };
const ATT: Record<Lang, AttSet> = {
  en: {
    words: ["The", " animal", " didn't", " cross", " the", " street", " because", " it", " was", " too"],
    ends: [" tired", " wide"],
    ambiguous: 7,
    special: {
      "3": { 0: 0.08, 1: 0.32, 2: 0.3, 3: 0.3 },
      "5": { 0: 0.05, 1: 0.07, 2: 0.05, 3: 0.25, 4: 0.38, 5: 0.2 },
      "7": { 0: 0.04, 1: 0.33, 2: 0.03, 3: 0.04, 4: 0.03, 5: 0.27, 6: 0.1, 7: 0.16 },
      "10:0": { 0: 0.03, 1: 0.44, 2: 0.01, 3: 0.01, 4: 0.01, 5: 0.03, 6: 0.02, 7: 0.17, 8: 0.06, 9: 0.12, 10: 0.1 },
      "10:1": { 0: 0.01, 1: 0.03, 2: 0.01, 3: 0.03, 4: 0.03, 5: 0.43, 6: 0.02, 7: 0.17, 8: 0.06, 9: 0.11, 10: 0.1 },
    },
  },
  es: {
    words: ["El", " animal", " no", " cruzó", " la", " calle", " porque", " estaba", " muy"],
    ends: [" cansado", " ancha"],
    ambiguous: 7,
    special: {
      "3": { 0: 0.08, 1: 0.32, 2: 0.3, 3: 0.3 },
      "5": { 0: 0.05, 1: 0.07, 2: 0.05, 3: 0.25, 4: 0.38, 5: 0.2 },
      "7": { 0: 0.04, 1: 0.3, 2: 0.06, 3: 0.04, 4: 0.03, 5: 0.26, 6: 0.12, 7: 0.15 },
      "9:0": { 0: 0.04, 1: 0.47, 2: 0.02, 3: 0.01, 4: 0.01, 5: 0.03, 6: 0.03, 7: 0.17, 8: 0.12, 9: 0.1 },
      "9:1": { 0: 0.01, 1: 0.03, 2: 0.02, 3: 0.02, 4: 0.08, 5: 0.44, 6: 0.03, 7: 0.15, 8: 0.12, 9: 0.1 },
    },
  },
};

function attention(set: AttSet, s: number, end: 0 | 1) {
  const last = set.words.length;
  const sp = set.special[s === last ? `${s}:${end}` : String(s)];
  const raw = Array.from({ length: s + 1 }, (_, j) => sp?.[j] ?? (j === s ? 3 : j === s - 1 ? 2 : j === 0 ? 1.2 : 0.5));
  const tot = sum(raw);
  return raw.map((v) => v / tot);
}

function Attention({ p }: { p: P }) {
  const { lang, t } = useT();
  const set = ATT[lang];
  const words = [...set.words, set.ends[0]];
  const last = set.words.length;
  const [sel, setSel] = useState(set.ambiguous);
  const [end, setEnd] = useState<0 | 1>(0);
  const [flippedAt, setFlippedAt] = useState<Record<string, boolean>>({});
  const shown = words.map((w, i) => (i === last ? set.ends[end] : w));
  const w = attention(set, sel, end);
  const top = w
    .map((v, j) => [v, j] as const)
    .sort((a, b) => b[0] - a[0])
    .slice(0, 2);
  const word = (i: number) => shown[i].trim();
  const switchEnd = (e: 0 | 1) => {
    if (e !== end) setFlippedAt((f) => ({ ...f, [sel === last ? "last" : sel === set.ambiguous ? "amb" : "other"]: true }));
    setEnd(e);
  };

  return (
    <Fx
      p={p}
      wide
      mode="text"
      draw={
        <div className="fx-att" role="group" aria-label={t("Press a word to see what it looks at", "Toca una palabra para ver a qué mira")}>
          {shown.map((wd, j) => {
            const future = j > sel;
            return (
              <button
                key={j}
                type="button"
                aria-pressed={j === sel}
                className={future ? "is-future" : ""}
                style={{ ["--w" as string]: future ? 0 : w[j] }}
                onClick={() => setSel(j)}
              >
                <span>{wd.trim()}</span>
                <small>{future ? "—" : pct(w[j])}</small>
              </button>
            );
          })}
        </div>
      }
      stats={
        <Stats
          items={[
            { k: t("chosen word", "palabra escogida"), v: `“${word(sel)}”` },
            { k: t("looks most at", "mira más a"), v: `${word(top[0][1])} ${pct(top[0][0])}`, hi: true },
            { k: t("then", "luego"), v: top[1] ? `${word(top[1][1])} ${pct(top[1][0])}` : "—" },
          ]}
        />
      }
      controls={
        <Choice
          label={t("end the sentence with", "termina la frase con")}
          value={end}
          onChange={switchEnd}
          options={[
            { v: 0, label: set.ends[0].trim() },
            { v: 1, label: set.ends[1].trim() },
          ]}
        />
      }
      tasks={[
        {
          id: "amb",
          ask:
            lang === "es"
              ? "Con “estaba” escogida, cambia el final entre cansado y ancha."
              : "With “it” selected, switch the ending between tired and wide.",
          done: !!flippedAt.amb,
          found:
            lang === "es"
              ? "Para “estaba” no cambia nada: no puede ver las palabras que vienen después. En ese punto el modelo todavía no puede saber si habla del animal o de la calle, así que reparte su atención entre los dos."
              : "Nothing changes for “it”: it can't see words that come after it. At that point the model can't know yet whether it means the animal or the street, so it splits its attention between them.",
        },
        {
          id: "last",
          ask: t("Now select the last word, and switch the ending again.", "Ahora escoge la última palabra, y cambia el final otra vez."),
          done: !!flippedAt.last,
          found:
            lang === "es"
              ? "Aquí se resuelve: “cansado” mira al animal, “ancha” a la calle (el género ayuda). En un transformer el sentido se arma tarde, con palabras posteriores que miran hacia atrás, nunca con palabras anteriores que miran hacia adelante."
              : "This is where it's resolved: “tired” looks back at the animal, “wide” at the street. In a transformer, meaning gets settled late, by later words looking back, never by earlier words looking ahead.",
        },
        {
          id: "first",
          ask: t("Select the first word.", "Escoge la primera palabra."),
          done: sel === 0,
          found: t(
            "It can only look at itself. Since no word ever looks forward, what an earlier word contributes never changes as text is added after it, so it can be computed once and kept. That's the KV cache in the next note, and it only works because of this rule.",
            "Solo puede mirarse a sí misma. Como ninguna palabra mira hacia adelante, lo que aporta una palabra anterior nunca cambia cuando se agrega texto después, así que se puede calcular una vez y guardar. Esa es la caché KV de la siguiente nota, y solo funciona por esta regla.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ sampling the next token

const CANDS: Record<Lang, [string, number][]> = {
  en: [["The", 0.31], ["Sun", 0.12], ["Light", 0.09], ["Because", 0.08], ["Sunlight", 0.07], ["It", 0.05], ["Blue", 0.04], ["When", 0.03]],
  es: [["La", 0.31], ["El", 0.12], ["Porque", 0.09], ["Cuando", 0.08], ["Se", 0.07], ["Es", 0.05], ["Azul", 0.04], ["Los", 0.03]],
};
// the rest of a 128,256-token vocabulary: a few dozen plausible openings, then everything else
const TAIL = [
  { n: 40, mass: 0.18 },
  { n: 3000, mass: 0.0299 },
  { n: 125208, mass: 0.0001 },
];
const PLAUSIBLE: Record<Lang, string[]> = {
  en: ["Air", "Rayleigh", "Daylight", "Our", "Simply", "Scattering", "Great", "Short"],
  es: ["Aire", "Rayleigh", "Nuestro", "Simplemente", "Buena", "Durante", "Esto", "Hay"],
};
const ODD: Record<Lang, string[]> = {
  en: ["Kazakh", "spoon", "_init", "Ж", "Neptune", "rug", "lugnut", "Bavaria", "){", "sandwich"],
  es: ["kazajo", "cuchara", "_init", "Ж", "Neptuno", "alfombra", "tuerca", "Baviera", "){", "sánduche"],
};

function nextTokenDist(lang: Lang, T: number, topP: number) {
  const items = [...CANDS[lang].map(([, q]) => ({ n: 1, per: q })), ...TAIL.map((x) => ({ n: x.n, per: x.mass / x.n }))];
  let per: number[];
  if (T <= 0.001) per = items.map((_, i) => (i === 0 ? 1 : 0)); // temperature 0: always the favourite
  else {
    const lw = items.map((it) => Math.log(it.per) / T);
    const m = Math.max(...lw);
    const w = lw.map((v) => Math.exp(v - m));
    const Z = sum(w.map((v, i) => v * items[i].n));
    per = w.map((v) => v / Z);
  }
  // top-p: keep the likeliest tokens until their chances add up to p
  const kept = items.map(() => 0);
  let cum = 0;
  for (let i = 0; i < items.length && cum < topP - 1e-9; i++) {
    if (per[i] <= 0) break;
    const k = Math.min(items[i].n, Math.max(1, Math.ceil((topP - cum) / per[i] - 1e-9)));
    kept[i] = k;
    cum += k * per[i];
  }
  return { items, per, kept, keptMass: cum };
}

function Sampling({ p }: { p: P }) {
  const { lang, t } = useT();
  const [T, setT] = useState(1);
  const [topP, setTopP] = useState(1);
  const [tally, setTally] = useState<number[]>(() => Array(10).fill(0));
  const [last, setLast] = useState<string[]>([]);
  const d = nextTokenDist(lang, T, topP);
  const cands = CANDS[lang];
  // rows: the eight named tokens, the plausible tier, and the two unlikely tiers together
  const groups = [...cands.map((_, i) => [i]), [8], [9, 10]];
  const rows = groups.map((g, r) => {
    const pre = sum(g.map((i) => d.per[i] * d.items[i].n));
    const keptMass = sum(g.map((i) => d.per[i] * d.kept[i]));
    const label =
      r < 8
        ? cands[r][0]
        : r === 8
          ? t("+40 plausible", "+40 plausibles")
          : t(`+${fmt(lang, TAIL[1].n + TAIL[2].n)} rare`, `+${fmt(lang, TAIL[1].n + TAIL[2].n)} raros`);
    return { label, pre, fin: keptMass / d.keptMass, keptFrac: pre ? keptMass / pre : 0 };
  });
  const keptCount = sum(d.kept);
  const draws = sum(tally);
  const rowOf = (i: number) => (i < 8 ? i : i === 8 ? 8 : 9);
  const lastKept = d.kept.reduce((a, k, i) => (k ? i : a), 0);

  const reset = () => {
    setTally(Array(10).fill(0));
    setLast([]);
  };
  const draw = (times: number) => {
    const add = Array(10).fill(0);
    const got: string[] = [];
    for (let n = 0; n < times; n++) {
      // eslint-disable-next-line react-hooks/purity -- draw() only runs from a click
      let r = Math.random() * d.keptMass;
      let item = lastKept;
      for (let i = 0; i < d.items.length; i++) {
        r -= d.kept[i] * d.per[i];
        if (r <= 0) {
          item = i;
          break;
        }
      }
      const row = rowOf(item);
      add[row]++;
      const pool = row === 8 ? PLAUSIBLE[lang] : ODD[lang];
      // eslint-disable-next-line react-hooks/purity -- draw() only runs from a click
      got.push(row < 8 ? cands[row][0] : pool[Math.floor(Math.random() * pool.length)]);
    }
    setTally((tl) => tl.map((v, i) => v + add[i]));
    setLast((l) => [...got.reverse(), ...l].slice(0, 8));
  };

  const Y = (i: number) => 34 + i * 26;
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Chances for the reply's first token at temperature ${T.toFixed(2)} and top-p ${topP.toFixed(2)}`,
        `Probabilidades del primer token de la respuesta con temperatura ${T.toFixed(2)} y top-p ${topP.toFixed(2)}`,
      )}
      draw={
        <svg viewBox="0 0 560 296">
          <text className="dg-m" x="190" y="16">{t("chance of being picked", "probabilidad de salir")}</text>
          <text className="dg-m" x="548" y="16" textAnchor="end">{t("drawn", "salió")}</text>
          {rows.map((r, i) => {
            const y = Y(i);
            const cut = r.fin <= 0;
            return (
              <g key={i}>
                <text className={`dg-t ${cut ? "fx-cut" : ""} ${i === 9 ? "dg-blue-t" : ""}`} x="14" y={y + 6}>
                  {r.label}
                </text>
                <rect className="dg-solid dg-faint" x="190" y={y - 8} width={r2(Math.max(1, 250 * r.pre))} height="16" />
                <rect className={`dg-solid ${i === 9 ? "dg-blue" : ""}`} x="190" y={y - 8} width={r2(250 * r.pre * r.keptFrac)} height="16" />
                <text className={`dg-t ${cut ? "fx-cut" : ""}`} x={r2(198 + Math.max(1, 250 * r.pre))} y={y + 6}>
                  {cut ? t("cut", "fuera") : pct(r.fin)}
                </text>
                {tally[i] > 0 && (
                  <text className="dg-t dg-blue-t" x="548" y={y + 6} textAnchor="end">
                    ×{tally[i]}
                  </text>
                )}
              </g>
            );
          })}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("tokens still in play", "tokens en juego"), v: fmt(lang, keptCount) },
            { k: t("draws from the rare row", "salidas de la fila de raros"), v: draws ? `${tally[9]} / ${draws}` : "—", hi: true },
            { k: t("last drawn", "últimos"), v: last.length ? last.join(" ") : "—" },
          ]}
        />
      }
      controls={
        <>
          <Slider
            label={t("temperature", "temperatura")}
            value={T}
            min={0}
            max={2}
            step={0.05}
            onChange={(v) => {
              setT(v);
              reset();
            }}
            show={T.toFixed(2)}
          />
          <Slider
            label="top-p"
            value={topP}
            min={0.05}
            max={1}
            step={0.05}
            onChange={(v) => {
              setTopP(v);
              reset();
            }}
            show={topP.toFixed(2)}
          />
          <div className="fx-row">
            <Btn onClick={() => draw(1)}>{t("draw one", "sacar uno")}</Btn>
            <Btn onClick={() => draw(20)}>{t("draw 20", "sacar 20")}</Btn>
            <Btn onClick={reset} disabled={!draws}>
              {t("clear", "borrar")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "zero",
          ask: t("Set the temperature to 0 and draw 20.", "Pon la temperatura en 0 y saca 20."),
          done: T === 0 && draws >= 20,
          found: t(
            `“${cands[0][0]}” every time. Temperature 0 means always the favourite, so the same request gives the same reply: what you want for extraction, classification and tests.`,
            `“${cands[0][0]}” todas las veces. Temperatura 0 es siempre el favorito, así que la misma petición da la misma respuesta: lo que quieres para extracción, clasificación y pruebas.`,
          ),
        },
        {
          id: "hot",
          ask: t("Set the temperature to 1.5, top-p to 1, and draw 20.", "Pon la temperatura en 1.5, top-p en 1, y saca 20."),
          done: T >= 1.45 && topP === 1 && draws >= 20,
          found: t(
            "About a third of the draws now come from the blue row: tokens the model itself rated near-impossible, each one rare but together a big target. A reply is hundreds of picks in a row, so this is how a hot reply wanders into nonsense.",
            "Más o menos un tercio de las salidas ahora vienen de la fila azul: tokens que el mismo modelo calificó de casi imposibles, cada uno raro pero juntos un blanco grande. Una respuesta son cientos de elecciones seguidas, y así es como una respuesta caliente termina en disparates.",
          ),
        },
        {
          id: "topp",
          ask: t("Keep 1.5, lower top-p to 0.6, and draw 20 again.", "Deja 1.5, baja top-p a 0.6, y saca 20 otra vez."),
          done: T >= 1.45 && topP <= 0.6 && draws >= 20,
          found: t(
            "The rare row is cut to nothing, while the plausible alternatives stay in play. That's what top-p is for: more variety than a low temperature gives, without letting the absurd tail in.",
            "La fila de raros queda en nada, y las alternativas plausibles siguen en juego. Para eso es top-p: más variedad de la que da una temperatura baja, sin dejar entrar la cola absurda.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ the generation loop

const REPLY = {
  en: "Sunlight is made of every colour, and the air's molecules scatter short blue waves far more than long red ones, so blue light reaches your eyes from every direction of the sky.",
  es: "La luz del sol trae todos los colores, y las moléculas del aire dispersan mucho más las ondas cortas azules que las largas rojas, así que la luz azul te llega desde todas las direcciones del cielo.",
};

function Generate({ p }: { p: P }) {
  const { lang, t } = useT();
  const reply = useMemo(() => tokenize(REPLY[lang]), [lang]);
  const [n, setN] = useState(0);
  const [ended, setEnded] = useState(false);
  const [max, setMax] = useState(80);
  const [running, setRunning] = useState(false);
  const stop = ended ? "end_turn" : n >= max ? "max_tokens" : null;

  const step = () => {
    if (stop) return;
    if (n >= reply.length) setEnded(true);
    else setN(n + 1);
  };
  // eslint-disable-next-line react-hooks/exhaustive-deps -- one step per render while running, on purpose: the timer chain stops when it ends
  useEffect(() => {
    if (!running) return;
    if (stop) {
      setRunning(false);
      return;
    }
    const id = window.setTimeout(step, 90);
    return () => window.clearTimeout(id);
  });
  const reset = () => {
    setN(0);
    setEnded(false);
    setRunning(false);
  };

  return (
    <Fx
      p={p}
      wide
      mode="text"
      draw={
        // the whole reply is laid out from the start, unwritten tokens invisible, so the box never grows
        <div className="fx-tokens" aria-label={t("The reply so far", "La respuesta hasta ahora")}>
          <span className="fx-tok is-prompt">
            <span>{t("Why is the sky blue?", "¿Por qué el cielo es azul?")}</span>
          </span>
          {reply.map((x, i) => (
            <Tok
              key={i}
              text={x.text}
              cls={[i >= n ? "is-ghost" : "", i === n - 1 && !ended ? "is-new" : i % 2 ? "is-alt" : "", stop === "max_tokens" && i === n - 1 ? "is-cutafter" : ""].join(" ")}
            />
          ))}
          <Tok text="<|end|>" cls={ended ? "is-new" : "is-ghost"} />
        </div>
      }
      stats={
        <Stats
          items={[
            { k: t("passes through the model", "pasadas por el modelo"), v: String(n + (ended ? 1 : 0)) },
            { k: t("output tokens billed", "tokens de salida cobrados"), v: String(n) },
            { k: "stop_reason", v: stop ?? "—", hi: !!stop },
          ]}
        />
      }
      controls={
        <>
          <Slider label="max_tokens" value={max} min={5} max={80} step={1} onChange={setMax} />
          <div className="fx-row">
            <Btn onClick={step} disabled={!!stop}>
              {t("next token", "siguiente token")}
            </Btn>
            <Btn onClick={() => setRunning((r) => !r)} disabled={!!stop} wide>
              {running ? t("pause", "pausa") : t("run", "correr")}
            </Btn>
            <Btn onClick={reset} disabled={n === 0}>
              {t("start over", "volver a empezar")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "end",
          ask: t("Run it to the end.", "Córrelo hasta el final."),
          done: stop === "end_turn",
          found: t(
            "stop_reason: end_turn. The model ended its own turn by predicting its end-of-turn token, the same way it predicts any other token.",
            "stop_reason: end_turn. El modelo terminó su turno prediciendo su token de fin de turno, igual que predice cualquier otro token.",
          ),
        },
        {
          id: "cut",
          ask: t("Set max_tokens to 15, start over, and run it.", "Pon max_tokens en 15, vuelve a empezar y córrelo."),
          done: stop === "max_tokens" && max <= 15,
          found: t(
            "stop_reason: max_tokens. The reply is cut wherever the count runs out, mid-sentence if need be, and every token so far is still billed. In code, check stop_reason before you use the text: if it says max_tokens, the answer is incomplete.",
            "stop_reason: max_tokens. La respuesta se corta donde se acaba la cuenta, a mitad de frase si toca, y todos los tokens escritos se cobran igual. En código, revisa stop_reason antes de usar el texto: si dice max_tokens, la respuesta está incompleta.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ prefill and decode

// an 8B model at 16 bits on a GPU like an RTX 4090: about 1 TB/s of memory and 165 trillion operations a second
const GPU = { bytes: 16.06e9, bw: 1008e9, flops: 165e12, params: 8.03e9 };
const READ_S = GPU.bytes / GPU.bw; // one trip of the weights through memory
const PREFILL_PER_TOKEN = (2 * GPU.params) / GPU.flops;

function Phases({ p }: { p: P }) {
  const { lang, t } = useT();
  const [inTok, setIn] = useState(1000);
  const [outTok, setOut] = useState(120);
  const [now, setNow] = useState<number | null>(null);
  const prefill = Math.max(READ_S, inTok * PREFILL_PER_TOKEN);
  const total = prefill + outTok * READ_S;
  const raf = useRef(0);

  const play = () => {
    cancelAnimationFrame(raf.current);
    const t0 = performance.now();
    const tick = () => {
      const s = (performance.now() - t0) / 1000;
      setNow(Math.min(s, total));
      if (s < total) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
  };
  useEffect(() => () => cancelAnimationFrame(raf.current), []);
  useEffect(() => {
    cancelAnimationFrame(raf.current);
    setNow(null);
  }, [inTok, outTok]);

  const X = (s: number) => 30 + (s / total) * 470;
  const at = now ?? total;
  const done = Math.max(0, Math.min(outTok, Math.floor((at - prefill) / READ_S + 1e-9)));
  const ticks = outTok <= 160;
  const sec = (s: number) => (s < 1 ? `${fmt(lang, s * 1000)}${NB}ms` : `${s.toFixed(1)}${NB}s`);
  const perIn = prefill / inTok;

  return (
    <Fx
      p={p}
      wide
      label={t(
        `A timeline: prefill reads ${inTok} prompt tokens in ${sec(prefill)}, then decode writes ${outTok} tokens one at a time in ${sec(outTok * READ_S)}`,
        `Una línea de tiempo: el prefill lee ${inTok} tokens del prompt en ${sec(prefill)}, y el decode escribe ${outTok} tokens uno por uno en ${sec(outTok * READ_S)}`,
      )}
      draw={
        <svg viewBox="0 0 520 170">
          <text className="dg-m fx-blue-m" x="30" y="30">prefill</text>
          <text className="dg-m" x={clamp(X(prefill) + 6, 110, 420)} y="30">
            decode
          </text>
          <rect className="dg-solid dg-blue" x="30" y="44" width={Math.max(2, X(prefill) - 30)} height="50" />
          {ticks ? (
            Array.from({ length: outTok }, (_, i) => {
              const x0 = X(prefill + i * READ_S);
              const w = Math.max(0.6, X(prefill + (i + 1) * READ_S) - x0 - (outTok > 80 ? 0.6 : 1.5));
              return <rect key={i} className={`dg-solid ${i < done ? "" : "dg-faint"}`} x={x0} y="44" width={w} height="50" />;
            })
          ) : (
            <>
              <rect className="dg-solid dg-faint" x={X(prefill)} y="44" width={X(total) - X(prefill)} height="50" />
              <rect className="dg-solid" x={X(prefill)} y="44" width={X(prefill + done * READ_S) - X(prefill)} height="50" />
            </>
          )}
          <path className="dg-line dg-ash" d="M30 104H500" />
          <text className="dg-m" x="30" y="124">0</text>
          <text className="dg-m" x="500" y="124" textAnchor="end">{sec(total)}</text>
          <path className="dg-line dg-thin dg-blue" d={`M${X(prefill)} 98V140`} />
          <text className="dg-m fx-blue-m" x={X(prefill) + 4} y="156">
            {t("first token", "primer token")}
          </text>
          {now != null && now < total && <path className="dg-line dg-dash" d={`M${X(now)} 36V102`} />}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("first token after", "primer token a los"), v: sec(prefill), hi: true },
            { k: t("whole reply after", "respuesta completa a los"), v: sec(total) },
            { k: t("each input token", "cada token de entrada"), v: `${(perIn * 1000).toFixed(2)}${NB}ms` },
            { k: t("each output token", "cada token de salida"), v: `${(READ_S * 1000).toFixed(0)}${NB}ms` },
          ]}
        />
      }
      controls={
        <>
          <Slider label={t("prompt tokens", "tokens del prompt")} value={inTok} min={50} max={8000} step={50} onChange={setIn} show={fmt(lang, inTok)} />
          <Slider label={t("reply tokens", "tokens de respuesta")} value={outTok} min={10} max={1000} step={10} onChange={setOut} show={fmt(lang, outTok)} />
          <div className="fx-row">
            <Btn onClick={play}>{t("play in real time", "reproducir en tiempo real")}</Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "prompt",
          ask: t("Make the prompt 8,000 tokens.", "Haz el prompt de 8.000 tokens."),
          done: inTok >= 8000,
          found: t(
            "The first token now comes after about 0.8 s: reading 8,000 tokens takes about as long as writing 50. Long instructions, documents and examples are cheap in time; don't trim them to save speed.",
            "El primer token llega ahora a los 0.8 s más o menos: leer 8.000 tokens toma casi lo mismo que escribir 50. Instrucciones, documentos y ejemplos largos salen baratos en tiempo; no los recortes para ganar velocidad.",
          ),
        },
        {
          id: "reply",
          ask: t("Make the reply 1,000 tokens and press play.", "Haz la respuesta de 1.000 tokens y dale a reproducir."),
          done: outTok >= 1000 && now != null,
          found: t(
            "About 16 seconds, almost all of it decode. If an app feels slow, the length of what it asks the model to write is the first thing to look at. Streaming helps too: the reader starts at the first token instead of the last.",
            "Unos 16 segundos, casi todos de decode. Si una aplicación se siente lenta, lo primero que hay que mirar es cuánto le pide escribir al modelo. Hacer streaming también ayuda: quien lee empieza en el primer token y no en el último.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ the KV cache

const CTX = [1000, 2000, 4000, 8000, 16000, 32000, 64000, 128000];

function KvCache({ p }: { p: P }) {
  const { lang, t } = useT();
  const [ci, setCi] = useState(3);
  const [bits, setBits] = useState<16 | 4>(16);
  const [heads, setHeads] = useState<8 | 32>(8);
  const ctx = CTX[ci];
  const perTok = 2 * 32 * heads * 128 * 2;
  const kv = (ctx * perTok) / 1e9;
  const weights = bits === 16 ? 16.06 : 4.9;
  const X = (gb: number) => 30 + (gb / 80) * 460;
  const marks = [
    { gb: 16, y: 26, en: "16 GB: laptop, Steam Deck", es: "16 GB: portátil, Steam Deck" },
    { gb: 24, y: 44, en: "24 GB: RTX 4090", es: "24 GB: RTX 4090" },
    { gb: 80, y: 26, en: "80 GB: H100", es: "80 GB: H100" },
  ];
  const gb = (v: number) => `${v.toFixed(1)}${NB}GB`;
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Weights ${weights.toFixed(1)} GB plus a KV cache of ${kv.toFixed(1)} GB at ${ctx} tokens`,
        `Pesos de ${weights.toFixed(1)} GB más una caché KV de ${kv.toFixed(1)} GB con ${ctx} tokens`,
      )}
      draw={
        <svg viewBox="0 0 520 132">
          {marks.map((m) => (
            <g key={m.gb}>
              <path className="dg-line dg-thin dg-ash dg-dash" d={`M${X(m.gb)} ${m.y + 6}V116`} />
              <text className="dg-m" x={X(m.gb) + (m.gb === 80 ? -4 : 4)} y={m.y} textAnchor={m.gb === 80 ? "end" : "start"}>
                {t(m.en, m.es)}
              </text>
            </g>
          ))}
          <rect className="dg-solid" x="30" y="64" width={X(weights) - 30} height="44" />
          <rect className="dg-solid dg-blue" x={X(weights)} y="64" width={Math.max(1, X(weights + kv) - X(weights))} height="44" />
          <text className="dg-m" x="30" y="128">{t("weights", "pesos")}</text>
          <text className="dg-m fx-blue-m" x={Math.min(X(weights) + 4, 420)} y="128">
            {t("KV cache", "caché KV")}
          </text>
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("per token", "por token"), v: `${perTok / 1024}${NB}KB` },
            { k: t("weights", "pesos"), v: gb(weights) },
            { k: t("KV cache", "caché KV"), v: gb(kv), hi: true },
            { k: "total", v: gb(weights + kv) },
          ]}
        />
      }
      controls={
        <>
          <Slider label={t("context", "contexto")} value={ci} min={0} max={CTX.length - 1} step={1} onChange={setCi} show={fmt(lang, ctx)} />
          <Choice
            label={t("weights", "pesos")}
            value={bits}
            onChange={setBits}
            options={[
              { v: 16, label: "16-bit" },
              { v: 4, label: "4-bit" },
            ]}
          />
          <Choice
            label={t("KV heads", "cabezas KV")}
            value={heads}
            onChange={setHeads}
            options={[
              { v: 8, label: t("8, shared", "8, compartidas") },
              { v: 32, label: t("32, one per head", "32, una por cabeza") },
            ]}
          />
        </>
      }
      tasks={[
        {
          id: "full",
          ask: t("Slide the context to 128,000.", "Lleva el contexto a 128.000."),
          done: ci === CTX.length - 1,
          found: t(
            "The cache, 16.8 GB, now weighs more than the 16-bit weights, and the total doesn't fit even a 24 GB GPU. That's why local tools load models with a context of a few thousand tokens unless you ask for more, and why long-context requests are priced higher.",
            "La caché, 16.8 GB, ya pesa más que los pesos de 16 bits, y el total no cabe ni en una GPU de 24 GB. Por eso las herramientas locales cargan los modelos con un contexto de unos pocos miles de tokens a menos que pidas más, y por eso las peticiones de contexto largo cuestan más.",
          ),
        },
        {
          id: "heads",
          ask: t("Switch to 32 KV heads.", "Pasa a 32 cabezas KV."),
          done: heads === 32,
          found: t(
            "Four times the cache. Sharing keys and values between heads (grouped-query attention) is a large part of why 128,000-token contexts became affordable at all.",
            "Cuatro veces la caché. Compartir claves y valores entre cabezas (grouped-query attention) es buena parte de la razón por la que los contextos de 128.000 tokens se volvieron pagables.",
          ),
        },
        {
          id: "q4",
          ask: t("Switch the weights to 4 bits.", "Pasa los pesos a 4 bits."),
          done: bits === 4,
          found: t(
            "The weights shrink to 4.9 GB; the cache doesn't move. Quantizing a model leaves its cache alone. Tools like llama.cpp can shrink the cache too, as a separate setting, at a small cost in quality.",
            "Los pesos bajan a 4.9 GB; la caché no se mueve. Cuantizar un modelo no toca su caché. Herramientas como llama.cpp también pueden achicar la caché, como un ajuste aparte, a cambio de un poco de calidad.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ prompt caching

const BLOCKS = [
  { k: "sys", n: 1500, en: "system prompt", es: "prompt de sistema" },
  { k: "tools", n: 2500, en: "tool definitions", es: "herramientas" },
  { k: "doc", n: 20000, en: "a long document", es: "un documento largo" },
  { k: "chat", n: 6000, en: "the chat so far", es: "el chat hasta ahora" },
  { k: "new", n: 300, en: "new message", es: "mensaje nuevo" },
];

function Prefix({ p }: { p: P }) {
  const { lang, t } = useT();
  const [changed, setChanged] = useState<Set<string>>(() => new Set(["new"]));
  const [clock, setClock] = useState(false);
  // the time goes inside the system prompt, at its top, so the system prompt counts as changed
  const blocks = BLOCKS.map((b) => (clock && b.k === "sys" ? { ...b, n: b.n + 20 } : b));
  const isChanged = (k: string) => changed.has(k) || (clock && k === "sys");
  const first = blocks.findIndex((b) => isChanged(b.k));
  const total = sum(blocks.map((b) => b.n));
  const cached = sum(blocks.slice(0, first < 0 ? blocks.length : first).map((b) => b.n));
  const fresh = total - cached;
  const cost = (cached * 0.1 + fresh) / total;
  const toggle = (k: string) =>
    setChanged((s) => {
      const c = new Set(s);
      if (c.has(k)) c.delete(k);
      else c.add(k);
      return c;
    });
  return (
    <Fx
      p={p}
      wide
      mode="text"
      draw={
        <>
          <div className="fx-segs" role="group" aria-label={t("The prompt, in order. Press a part to change it in this call.", "El prompt, en orden. Toca una parte para cambiarla en esta llamada.")}>
            {blocks.map((b, i) => {
              const hit = first < 0 || i < first;
              return (
                <button
                  key={b.k}
                  type="button"
                  aria-pressed={isChanged(b.k)}
                  className={`fx-seg ${hit ? "is-hit" : "is-miss"}`}
                  style={{ ["--n" as string]: Math.sqrt(BLOCKS[i].n) }}
                  onClick={() => toggle(b.k)}
                >
                  <span>{t(b.en, b.es)}</span>
                  <small>
                    {isChanged(b.k) ? "✎ " : hit ? "✓ " : "↻ "}
                    {fmt(lang, b.n)}
                  </small>
                  {b.k === "sys" && <small className={`fx-seg-time ${clock ? "" : "is-off"}`}>+ {t("the time now", "la hora")}</small>}
                </button>
              );
            })}
          </div>
          <p className="fx-legend">
            <span className="is-hit">✓ {t("from the cache", "de la caché")}</span>
            <span>✎ {t("changed in this call", "cambió en esta llamada")}</span>
            <span>↻ {t("computed again", "se calcula otra vez")}</span>
          </p>
        </>
      }
      stats={
        <Stats
          items={[
            { k: t("from the cache", "de la caché"), v: fmt(lang, cached) },
            { k: t("computed again", "calculados otra vez"), v: fmt(lang, fresh) },
            { k: t("you pay, of full price", "pagas, del precio completo"), v: pct(cost), hi: true },
          ]}
        />
      }
      controls={
        <div className="fx-row">
          <Btn onClick={() => setClock((c) => !c)} pressed={clock}>
            {t("the time at the top", "la hora arriba")}
          </Btn>
          <Btn
            onClick={() => {
              setChanged(new Set(["new"]));
              setClock(false);
            }}
          >
            {t("start over", "volver a empezar")}
          </Btn>
        </div>
      }
      tasks={[
        {
          id: "doc",
          ask: t("Change the long document.", "Cambia el documento largo."),
          done: changed.has("doc"),
          found: t(
            "Everything after it is computed again, the chat included, even though only the document changed. Put what changes least first: instructions, tools, reference documents, and only then the conversation.",
            "Todo lo que viene después se calcula otra vez, el chat incluido, aunque solo cambió el documento. Pon primero lo que menos cambia: instrucciones, herramientas, documentos de referencia, y solo después la conversación.",
          ),
        },
        {
          id: "clock",
          ask: t("Start over, then put the time at the top.", "Vuelve a empezar, y pon la hora arriba."),
          done: clock,
          found: t(
            "Nothing is cached any more, on every single call. A timestamp, a request ID or a user's name in the system prompt does this without any error to warn you. Move them to the last message.",
            "Ya no queda nada en caché, en ninguna llamada. Una fecha y hora, un ID de petición o el nombre del usuario en el prompt de sistema hacen esto sin que ningún error te avise. Pásalos al último mensaje.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ quantization

const QW = (() => {
  const r = seeded(23);
  const gauss = () => (r() + r() + r() + r() - 2) * 1.7;
  return Array.from({ length: 32 }, () => ({ w: gauss() * 0.02, jitter: r() }));
})();
const QMAX = Math.max(...QW.map((x) => Math.abs(x.w)));
// bits per weight once the per-block scales are counted, roughly as in llama.cpp's formats
const BPW: Record<number, number> = { 2: 2.6, 3: 3.9, 4: 4.85, 8: 8.5, 16: 16 };

function Quantize({ p }: { p: P }) {
  const { t } = useT();
  const [bits, setBits] = useState(4);
  const qmax = 2 ** (bits - 1) - 1;
  const scale = QMAX / qmax;
  const q = QW.map(({ w }) => Math.round(w / scale) * scale);
  const err = sum(QW.map(({ w }, i) => Math.abs(w - q[i]))) / sum(QW.map(({ w }) => Math.abs(w)));
  const zeros = q.filter((v) => v === 0).length;
  const X = (w: number) => 260 + (w / QMAX) * 220;
  const levels = Array.from({ length: 2 * qmax + 1 }, (_, i) => (i - qmax) * scale);
  const size = (8.03 * BPW[bits]) / 8;
  return (
    <Fx
      p={p}
      wide
      label={t(
        `32 weights rounded to ${2 * qmax + 1} levels; average error ${pct(err)}`,
        `32 pesos redondeados a ${2 * qmax + 1} niveles; error promedio ${pct(err)}`,
      )}
      draw={
        <svg viewBox="0 0 520 210">
          <text className="dg-m" x="14" y="22">{t("original (16-bit)", "original (16 bits)")}</text>
          <text className="dg-m fx-blue-m" x="14" y="200">{t(`rounded (${bits}-bit)`, `redondeado (${bits} bits)`)}</text>
          {levels.map((l, i) => (
            <path key={i} className={bits >= 8 ? "dg-grid" : "dg-line dg-thin dg-ash"} d={`M${X(l)} 96V114`} />
          ))}
          <path className="dg-line dg-ash" d="M30 105H490" />
          {QW.map(({ w, jitter }, i) => (
            <g key={i}>
              <path className="dg-line dg-thin dg-ash" d={`M${X(w)} ${44 + jitter * 30}L${X(q[i])} ${150 + jitter * 22}`} opacity="0.6" />
              <rect className="dg-solid" x={X(w) - 3} y={41 + jitter * 30} width="6" height="6" />
              <rect className="dg-solid dg-blue" x={X(q[i]) - 3} y={147 + jitter * 22} width="6" height="6" />
            </g>
          ))}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("levels", "niveles"), v: String(2 * qmax + 1) },
            { k: t("average error", "error promedio"), v: pct(err), hi: true },
            { k: t("weights now 0", "pesos que quedan en 0"), v: `${zeros} / 32` },
            { k: t("an 8B model", "un modelo de 8B"), v: `${size.toFixed(1)}${NB}GB` },
          ]}
        />
      }
      controls={<Choice label="bits" value={bits} onChange={setBits} options={[2, 3, 4, 8].map((b) => ({ v: b, label: String(b) }))} />}
      tasks={[
        {
          id: "two",
          ask: t("Try 2 bits.", "Prueba 2 bits."),
          done: bits === 2,
          found: t(
            "Three levels: −max, 0 and +max. Most weights collapse to 0 and the block keeps little more than the signs of its biggest ones. This is around where models stop working well, which is why 2-bit downloads are a last resort.",
            "Tres niveles: −máx, 0 y +máx. Casi todos los pesos se van a 0 y el bloque guarda poco más que el signo de los más grandes. Más o menos aquí es donde los modelos dejan de funcionar bien, y por eso las descargas de 2 bits son el último recurso.",
          ),
        },
        {
          id: "eight",
          ask: t("Try 8 bits.", "Prueba 8 bits."),
          done: bits === 8,
          found: t(
            "255 levels, and every weight moves by less than 1% on average. For practical purposes this is the original model at half the size. Use it when it fits; drop to 4 bits when it doesn't.",
            "255 niveles, y cada peso se mueve menos del 1 % en promedio. Para efectos prácticos es el modelo original a la mitad del tamaño. Úsalo cuando quepa; baja a 4 bits cuando no.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ the speed ceiling

const MACHINES = [
  { k: "laptop", en: "laptop (DDR5)", es: "portátil (DDR5)", bw: 90, mem: 16 },
  { k: "deck", en: "Steam Deck", es: "Steam Deck", bw: 88, mem: 16 },
  { k: "mac", en: "M3 Max", es: "M3 Max", bw: 400, mem: 64 },
  { k: "4090", en: "RTX 4090", es: "RTX 4090", bw: 1008, mem: 24 },
  { k: "h100", en: "H100", es: "H100", bw: 3350, mem: 80 },
  { k: "mine", en: "yours", es: "la tuya", bw: 0, mem: 0 },
];

function Bandwidth({ p }: { p: P }) {
  const { lang, t } = useT();
  const [mk, setMk] = useState("laptop");
  const [params, setParams] = useState(8.03);
  const [myBw, setMyBw] = useState(100);
  const [myMem, setMyMem] = useState(16);
  const base = MACHINES.find((x) => x.k === mk)!;
  const m = mk === "mine" ? { ...base, bw: myBw, mem: myMem } : base;
  const rows = [16, 8, 4].map((b) => {
    const size = (params * BPW[b]) / 8;
    return { b, size, speed: m.bw / size, fits: size + 1.5 <= m.mem };
  });
  const X = (v: number) => r2(120 + (Math.log10(clamp(v, 1, 1000)) / 3) * 330);
  const best = rows.find((r) => r.fits);
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Top decode speed on ${m.en}: ${rows.map((r) => `${r.b}-bit ${r.fits ? `${r.speed.toFixed(0)} tokens/s` : "doesn't fit"}`).join(", ")}`,
        `Velocidad máxima de decode en ${m.es}: ${rows.map((r) => `${r.b} bits ${r.fits ? `${r.speed.toFixed(0)} tokens/s` : "no cabe"}`).join(", ")}`,
      )}
      draw={
        <svg viewBox="0 0 520 220">
          {[1, 10, 100, 1000].map((v) => (
            <g key={v}>
              <path className="dg-grid" d={`M${X(v)} 22V178`} />
              <text className="dg-m" x={X(v)} y="196" textAnchor="middle">{fmt(lang, v)}</text>
            </g>
          ))}
          <text className="dg-m" x="450" y="214" textAnchor="end">{t("tokens a second, at most", "tokens por segundo, como máximo")}</text>
          <path className="dg-line dg-thin dg-dash" d={`M${X(5)} 22V178`} />
          <text className="dg-m" x={X(5) + 4} y="16">{t("reading speed", "velocidad de lectura")}</text>
          {rows.map((r, i) => {
            const y = 54 + i * 48;
            return (
              <g key={r.b}>
                <text className="dg-t" x="14" y={y}>{r.b}-bit</text>
                <text className="dg-m" x="14" y={y + 18}>{r.size.toFixed(1)} GB</text>
                {r.fits ? (
                  <>
                    <rect className={`dg-solid ${r === best ? "dg-blue" : ""}`} x="120" y={y - 16} width={X(r.speed) - 120} height="24" />
                    <text className="dg-t" x={X(r.speed) + 6} y={y + 2}>{fmt(lang, r.speed)}</text>
                  </>
                ) : (
                  <>
                    <rect className="fx-ghost" x="120" y={y - 16} width={Math.max(2, X(r.speed) - 120)} height="24" />
                    <text className="dg-m" x={Math.max(X(r.speed), 120) + 6} y={y + 2}>
                      {t(`doesn't fit in ${m.mem} GB`, `no cabe en ${m.mem} GB`)}
                    </text>
                  </>
                )}
              </g>
            );
          })}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("memory speed", "velocidad de memoria"), v: `${fmt(lang, m.bw)}${NB}GB/s` },
            { k: t("most bits that fit", "lo máximo que cabe"), v: best ? `${best.b}-bit, ${best.size.toFixed(1)}${NB}GB` : t("nothing", "nada") },
            { k: t("its ceiling", "su techo"), v: best ? `${fmt(lang, best.speed)} tok/s` : "—", hi: true },
          ]}
        />
      }
      controls={
        <>
          <Choice label={t("machine", "máquina")} value={mk} onChange={setMk} options={MACHINES.map((x) => ({ v: x.k, label: t(x.en, x.es) }))} />
          <Choice
            label={t("model", "modelo")}
            value={params}
            onChange={setParams}
            options={[
              { v: 8.03, label: "8B" },
              { v: 70.6, label: "70B" },
            ]}
          />
          {mk === "mine" && (
            <>
              <Slider label={t("bandwidth GB/s", "ancho de banda GB/s")} value={myBw} min={10} max={1000} step={10} onChange={setMyBw} show={fmt(lang, myBw)} />
              <Slider label={t("memory GB", "memoria GB")} value={myMem} min={4} max={128} step={2} onChange={setMyMem} show={String(myMem)} />
            </>
          )}
        </>
      }
      tasks={[
        {
          id: "deck",
          ask: t("Pick the Steam Deck.", "Escoge la Steam Deck."),
          done: mk === "deck" && params < 10,
          found: t(
            "The 8B model fits at 8 or 4 bits, with ceilings of about 10 and 18 tokens a second. Real speeds land below that, but 4-bit still outruns your reading: enough for a local assistant on a handheld.",
            "El modelo de 8B cabe en 8 o 4 bits, con techos de unos 10 y 18 tokens por segundo. Las velocidades reales quedan por debajo, pero el de 4 bits igual le gana a tu lectura: suficiente para un asistente local en una consola de mano.",
          ),
        },
        {
          id: "big",
          ask: t("Pick 70B, then try the RTX 4090 and the M3 Max.", "Escoge 70B, y prueba la RTX 4090 y el M3 Max."),
          done: params > 10 && mk === "mac",
          found: t(
            "On the 4090 it doesn't fit even at 4 bits (43 GB against 24), however fast its memory is. The M3 Max, with slower memory but 64 GB of it, runs it at about 9 tokens a second. For big models, the amount of memory is the first wall and its speed the second.",
            "En la 4090 no cabe ni en 4 bits (43 GB contra 24), por rápida que sea su memoria. El M3 Max, con memoria más lenta pero 64 GB, lo corre a unos 9 tokens por segundo. Con los modelos grandes, la cantidad de memoria es el primer muro y su velocidad el segundo.",
          ),
        },
        {
          id: "mine",
          ask: t("Pick “yours” and enter your machine.", "Escoge “la tuya” y pon tu máquina."),
          done: mk === "mine",
          found: t(
            "Search for your chip's name plus “memory bandwidth”; for a graphics card, use its own memory (VRAM) and bandwidth. The ceiling is just bandwidth divided by the model's size on disk, so you can work it out before downloading anything.",
            "Busca el nombre de tu chip más “memory bandwidth”; para una tarjeta gráfica, usa su propia memoria (VRAM) y su ancho de banda. El techo es solo el ancho de banda dividido por el tamaño del modelo en disco, así que lo puedes calcular antes de descargar nada.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------

export function LlmFigure({ name, props }: { name: string; props: P }): React.ReactNode | undefined {
  const figure = pickFigure(name, props);
  return figure && <FigureCtx.Provider value={figureKey(name, props)}>{figure}</FigureCtx.Provider>;
}

function pickFigure(name: string, props: P): React.ReactNode | undefined {
  if (name === "likelihood") return <Likelihood p={props} />;
  if (name === "outliers") return <Outliers p={props} />;
  if (name === "softmax") return <Softmax p={props} />;
  if (name === "pipeline") return <Pipeline p={props} />;
  if (name === "tokens") return <Tokens p={props} />;
  if (name === "attention") return <Attention p={props} />;
  if (name === "sampling") return <Sampling p={props} />;
  if (name === "generate") return <Generate p={props} />;
  if (name === "phases") return <Phases p={props} />;
  if (name === "kvcache") return <KvCache p={props} />;
  if (name === "prefix") return <Prefix p={props} />;
  if (name === "quantize") return <Quantize p={props} />;
  if (name === "bandwidth") return <Bandwidth p={props} />;
  return undefined;
}
