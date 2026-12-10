"use client";

// Interactive figures for "Why machine learning needs maths", built on the pieces in
// FigureKit.tsx: a question on top, live numbers, controls, and experiments to try.
//
//   ::minkowski   the power p in a distance, and the shape of "the same distance"
//   ::dice        add up dice until the bell curve appears
//   ::stepsize    gradient descent on (w − 3)², with the learning rate on a slider
//   ::valleys     two valleys: where you start and how big you step decide where you end
//   ::pcafit      turn a line through a cloud of points until it keeps the most spread
//   ::unmix       two microphones, a hum and a drum: subtract one from the other to unmix them
//   ::tangent     a parabola or a line, and the slope where you stand
//
// Each takes an optional caption="…". Randomness only happens on a click, so the page the
// server sends matches the first paint.

import { useMemo, useState } from "react";
import { seeded } from "@/components/LearnFigures";
import { figureKey } from "@/content/experiments";
import { Btn, Choice, FigureCtx, Formula, Fx, Slider, Stats, clamp, fmt, pct, r2, useT as useFigT, type P } from "@/components/FigureKit";

// ------------------------------------------------------------------ the power in a distance

const GAP = [3, 4] as const;

function Minkowski({ p }: { p: P }) {
  const { lang, t } = useFigT();
  // starts at 3, so neither p = 1 nor p = 2 counts as found before the slider moves
  const [pw, setPw] = useState(3);
  const d = (GAP[0] ** pw + GAP[1] ** pw) ** (1 / pw);
  const U = 17;
  const ax = 250;
  const ay = 150;
  const bx = ax + GAP[0] * U;
  const by = ay - GAP[1] * U;
  // every point at distance d from A: |x|^p + |y|^p = d^p
  const ring = Array.from({ length: 241 }, (_, i) => {
    const a = (i / 240) * 2 * Math.PI;
    const c = Math.cos(a);
    const s = Math.sin(a);
    const x = Math.sign(c) * Math.abs(c) ** (2 / pw) * d;
    const y = Math.sign(s) * Math.abs(s) ** (2 / pw) * d;
    return `${i ? "L" : "M"}${r2(ax + x * U)} ${r2(ay - y * U)}`;
  }).join("");
  const n = (x: number) => fmt(lang, x, 2);
  const name =
    Math.abs(pw - 1) < 0.05
      ? t("Manhattan", "Manhattan")
      : Math.abs(pw - 2) < 0.05
        ? t("Euclidean (Pythagoras)", "euclidiana (Pitágoras)")
        : pw >= 6
          ? t("≈ the largest gap", "≈ la brecha mayor")
          : "—";
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Points A and B, 3 apart sideways and 4 up. With p = ${pw.toFixed(1)} their distance is ${d.toFixed(2)}; the outline marks every point that far from A.`,
        `Los puntos A y B, a 3 de lado y 4 hacia arriba. Con p = ${pw.toFixed(1)} su distancia es ${d.toFixed(2)}; el contorno marca cada punto a esa distancia de A.`,
      )}
      draw={
        <svg viewBox="0 0 520 300">
          {Array.from({ length: 17 }, (_, i) => i - 8).map((k) => (
            <g key={k}>
              <path className="dg-grid" d={`M${ax + k * U} ${ay - 8 * U}V${ay + 8 * U}`} />
              <path className="dg-grid" d={`M${ax - 8 * U} ${ay + k * U}H${ax + 8 * U}`} />
            </g>
          ))}
          <path className="dg-line dg-thick dg-blue" d={ring} fill="none" />
          <path className="dg-line dg-dash dg-ash" d={`M${ax} ${ay}H${bx}V${by}`} />
          <path className="dg-line dg-thin" d={`M${ax} ${ay}L${bx} ${by}`} />
          <text className="dg-m" x={(ax + bx) / 2} y={ay + 16} textAnchor="middle">3</text>
          <text className="dg-m" x={bx + 8} y={(ay + by) / 2 + 4}>4</text>
          <rect className="dg-solid" x={ax - 4} y={ay - 4} width="8" height="8" />
          <rect className="dg-solid" x={bx - 4} y={by - 4} width="8" height="8" />
          <text className="dg-t" x={ax - 10} y={ay + 18} textAnchor="end">A</text>
          <text className="dg-t" x={bx + 8} y={by - 6}>B</text>
          <text className="dg-m fx-blue-m" x="398" y="40">{t("same distance", "misma distancia")}</text>
          <text className="dg-m fx-blue-m" x="398" y="58">{t("from A as B", "de A que B")}</text>
        </svg>
      }
      stats={
        <>
          <Formula>
            D = (3<sup>{pw.toFixed(1)}</sup> + 4<sup>{pw.toFixed(1)}</sup>)<sup>1/{pw.toFixed(1)}</sup> = {n(d)}
          </Formula>
          <Stats
            items={[
              { k: "p", v: pw.toFixed(1) },
              { k: t("distance A to B", "distancia de A a B"), v: n(d), hi: true },
              { k: t("known as", "se conoce como"), v: name },
            ]}
          />
        </>
      }
      controls={<Slider label={t("the power p", "la potencia p")} value={pw} min={1} max={8} step={0.1} onChange={setPw} show={pw.toFixed(1)} />}
      tasks={[
        {
          id: "p1",
          ask: t("Set p to 1.", "Pon p en 1."),
          done: Math.abs(pw - 1) < 0.05,
          found: t(
            "3 + 4 = 7: the distance walking city blocks, and the outline is a diamond. Every gap counts the same, however big.",
            "3 + 4 = 7: la distancia caminando por cuadras, y el contorno es un rombo. Cada brecha cuenta igual, sea del tamaño que sea.",
          ),
        },
        {
          id: "p2",
          ask: t("Set p to 2.", "Pon p en 2."),
          done: Math.abs(pw - 2) < 0.05,
          found: t(
            "5, the straight line: Pythagoras. The outline is a circle. This is the distance k-nearest neighbours and k-means use unless told otherwise.",
            "5, la línea recta: Pitágoras. El contorno es un círculo. Es la distancia que usan k vecinos más cercanos y k-medias si no se les dice otra cosa.",
          ),
        },
        {
          id: "big",
          ask: t("Push p to 6 or more.", "Sube p a 6 o más."),
          done: pw >= 6,
          found: t(
            "The distance closes in on 4, the larger gap alone, and the outline turns into a square. A bigger power punishes the biggest gap more and ignores the small ones. Squared error is the same choice made with p = 2, which is why it chases outliers.",
            "La distancia se acerca a 4, solo la brecha más grande, y el contorno se vuelve un cuadrado. Una potencia mayor castiga más la brecha más grande e ignora las pequeñas. El error cuadrático es esa misma decisión con p = 2, y por eso persigue a los atípicos.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ adding dice until a bell appears

const DICE = [1, 2, 3, 10];

function Dice({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [k, setK] = useState(1);
  const [counts, setCounts] = useState<number[]>(() => Array(6).fill(0));
  const lo = k;
  const bins = 5 * k + 1;
  const total = counts.reduce((a, b) => a + b, 0);
  const pick = (v: number) => {
    setK(v);
    setCounts(Array(5 * v + 1).fill(0));
  };
  const roll = (times: number) => {
    const next = counts.length === bins ? [...counts] : Array(bins).fill(0);
    for (let r = 0; r < times; r++) {
      let s = 0;
      for (let i = 0; i < k; i++) s += 1 + Math.floor(Math.random() * 6);
      next[s - lo]++;
    }
    setCounts(next);
  };
  const mean = 3.5 * k;
  const sd = Math.sqrt((35 / 12) * k);
  const bell = (s: number) => (total * Math.exp(-0.5 * ((s - mean) / sd) ** 2)) / (sd * Math.sqrt(2 * Math.PI));
  const top = Math.max(1, ...counts, bell(mean)) * 1.08;
  const bw = 450 / bins;
  const X = (i: number) => 40 + i * bw;
  const Y = (c: number) => 200 - (c / top) * 170;
  const curve = Array.from({ length: 121 }, (_, i) => {
    const s = lo - 0.5 + (i / 120) * bins;
    return `${i ? "L" : "M"}${r2(40 + (s - lo + 0.5) * bw)} ${r2(Y(bell(s)))}`;
  }).join("");
  const avg = total ? counts.reduce((a, c, i) => a + c * (i + lo), 0) / total : 0;
  const mode = total ? counts.indexOf(Math.max(...counts)) + lo : 0;
  const ticks = k === 1 ? [1, 2, 3, 4, 5, 6] : k === 2 ? [2, 7, 12] : k === 3 ? [3, 10, 18] : [10, 35, 60];
  return (
    <Fx
      p={p}
      wide
      label={t(
        `How often each total came up in ${total} rolls of ${k} dice, next to the bell curve`,
        `Cuántas veces salió cada total en ${total} lanzamientos de ${k} dados, junto a la campana`,
      )}
      draw={
        <svg viewBox="0 0 520 240">
          <path className="dg-line dg-ash" d="M30 200H500" />
          {counts.map((c, i) => (
            <rect key={i} className="dg-solid" x={r2(X(i) + bw * 0.12)} y={r2(Y(c))} width={r2(bw * 0.76)} height={r2(200 - Y(c))} />
          ))}
          {total > 0 && <path className="dg-line dg-dash dg-blue" d={curve} fill="none" />}
          {ticks.map((s) => (
            <text key={s} className="dg-m" x={r2(X(s - lo) + bw / 2)} y="218" textAnchor="middle">
              {s}
            </text>
          ))}
          <text className="dg-m" x="270" y="236" textAnchor="middle">
            {t(k === 1 ? "the number on one die" : `the total of ${k} dice`, k === 1 ? "el número de un dado" : `la suma de ${k} dados`)}
          </text>
          {total === 0 ? (
            <text className="dg-m" x="265" y="110" textAnchor="middle">
              {t("roll to start", "lanza para empezar")}
            </text>
          ) : (
            <text className="dg-m fx-blue-m" x="496" y="22" textAnchor="end">
              {t("- - the bell, for comparison", "- - la campana, para comparar")}
            </text>
          )}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("rolls", "lanzamientos"), v: fmt(lang, total) },
            { k: t("average total", "suma promedio"), v: total ? fmt(lang, avg, 2) : "—" },
            { k: t("most common", "la más común"), v: total ? String(mode) : "—", hi: true },
          ]}
        />
      }
      controls={
        <>
          <Choice label={t("dice added", "dados sumados")} value={k} onChange={pick} options={DICE.map((v) => ({ v, label: String(v) }))} />
          <div className="fx-row">
            <Btn onClick={() => roll(100)}>{t("roll 100", "lanzar 100")}</Btn>
            <Btn onClick={() => roll(1000)}>{t(`roll ${fmt(lang, 1000)}`, `lanzar ${fmt(lang, 1000)}`)}</Btn>
            <Btn onClick={() => setCounts(Array(bins).fill(0))} disabled={!total}>
              {t("clear", "borrar")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "one",
          ask: t("With 1 die, roll at least 500 times.", "Con 1 dado, lanza al menos 500 veces."),
          done: k === 1 && total >= 500,
          found: t(
            "Flat: every face as likely as the others, nothing like the bell. One source on its own keeps its own shape. That's the single voice in the karaoke example.",
            "Plano: cada cara tan probable como las demás, nada parecido a la campana. Una sola fuente conserva su propia forma. Es la voz sola del ejemplo del karaoke.",
          ),
        },
        {
          id: "two",
          ask: t("Now add 2 dice and roll at least 500 times.", "Ahora suma 2 dados y lanza al menos 500 veces."),
          done: k === 2 && total >= 500,
          found: t(
            "A triangle peaking at 7, because more pairs make 7 (six of them) than 2 or 12 (one each). Adding two flat things already makes the middle more common.",
            "Un triángulo con el pico en 7, porque hay más parejas que suman 7 (seis) que 2 o 12 (una cada una). Sumar dos cosas planas ya hace más común el centro.",
          ),
        },
        {
          id: "ten",
          ask: t("Add 10 dice and roll at least 500 times.", "Suma 10 dados y lanza al menos 500 veces."),
          done: k === 10 && total >= 500,
          found: t(
            "The bell, though nobody asked for one: add up enough independent things and this shape appears (the central limit theorem). It's why mixed recordings look like bells, and why ICA hunts for the directions that look least like one.",
            "La campana, aunque nadie la pidió: suma suficientes cosas independientes y aparece esta forma (el teorema del límite central). Por eso las grabaciones mezcladas parecen campanas, y por eso ICA busca las direcciones que menos se parecen a una.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ the size of each step

// the same loss as the code in the note: (w − 3)², starting from w = 0
const sl = (w: number) => (w - 3) ** 2;
const sg = (w: number) => 2 * (w - 3);

function StepSize({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [eta, setEtaNow] = useState(0.1);
  const [ws, setWs] = useState<number[]>([0]);
  const setEta = (v: number) => {
    setEtaNow(v);
    setWs([0]);
  };
  const step = (n: number) => {
    const next = [...ws];
    for (let i = 0; i < n; i++) next.push(next[next.length - 1] - eta * sg(next[next.length - 1]));
    setWs(next);
  };
  const w = ws[ws.length - 1];
  const steps = ws.length - 1;
  const X = (v: number) => r2(60 + ((clamp(v, -3, 9) + 3) / 12) * 420);
  const Y = (v: number) => r2(220 - (Math.min(v, 36) / 36) * 196);
  const curve = Array.from({ length: 121 }, (_, i) => {
    const v = -3 + i / 10;
    return `${i ? "L" : "M"}${X(v)} ${Y(sl(v))}`;
  }).join("");
  const off = Math.abs(w - 3) > 6;
  const n = (v: number) => (Math.abs(v) >= 1000 ? v.toExponential(1) : fmt(lang, v, 2));
  const next = w - eta * sg(w);
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Gradient descent on (w − 3)² from w = 0 with a learning rate of ${eta.toFixed(2)}: after ${steps} steps w is ${w.toFixed(2)}`,
        `Descenso de gradiente sobre (w − 3)² desde w = 0 con una tasa de aprendizaje de ${eta.toFixed(2)}: tras ${steps} pasos w vale ${w.toFixed(2)}`,
      )}
      draw={
        <svg viewBox="0 0 520 270">
          <path className="dg-line dg-ash" d="M60 220H490" />
          <path className="dg-line dg-ash" d="M60 220V18" />
          {[-3, 0, 3, 6, 9].map((v) => (
            <text key={v} className="dg-m" x={X(v)} y="238" textAnchor="middle">
              {v}
            </text>
          ))}
          <text className="dg-m" x="496" y="238" textAnchor="end">w</text>
          <text className="dg-m" x="54" y="14" textAnchor="end">{t("loss", "pérdida")}</text>
          <path className="dg-line dg-thick" d={curve} fill="none" />
          <path className="dg-line dg-thin dg-dash dg-ash" d={`M${X(3)} 220V${Y(0) - 8}`} />
          <path
            className="dg-line dg-thin dg-blue"
            d={ws.map((v, i) => `${i ? "L" : "M"}${X(v)} ${Y(sl(v))}`).join("")}
            fill="none"
            opacity="0.7"
          />
          {ws.map((v, i) => (
            <rect
              key={i}
              className={i === ws.length - 1 ? "dg-solid dg-blue" : "dg-solid"}
              x={X(v) - (i === ws.length - 1 ? 5 : 3)}
              y={Y(sl(v)) - (i === ws.length - 1 ? 5 : 3)}
              width={i === ws.length - 1 ? 10 : 6}
              height={i === ws.length - 1 ? 10 : 6}
            />
          ))}
          <text className={`dg-m fx-blue-m ${off ? "" : "fx-hidden"}`} x="270" y="264" textAnchor="middle">
            {t("off the chart: it's running away", "fuera de la gráfica: se está escapando")}
          </text>
        </svg>
      }
      stats={
        <>
          <Formula>
            w ← {n(w)} − {eta.toFixed(2)} · 2({n(w)} − 3) = {n(next)}
          </Formula>
          <Stats
            items={[
              { k: t("steps", "pasos"), v: String(steps) },
              { k: "w", v: n(w) },
              { k: t("loss", "pérdida"), v: n(sl(w)), hi: true },
            ]}
          />
        </>
      }
      controls={
        <>
          <Slider label={t("learning rate η", "tasa η")} value={eta} min={0.01} max={1.1} step={0.01} onChange={setEta} show={eta.toFixed(2)} />
          <div className="fx-row">
            <Btn onClick={() => step(1)}>{t("1 step", "1 paso")}</Btn>
            <Btn onClick={() => step(10)}>{t("10 steps", "10 pasos")}</Btn>
            <Btn onClick={() => setWs([0])} disabled={!steps}>
              {t("start over", "empezar de nuevo")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "small",
          ask: t("Set η to 0.02 or less and take 10 steps.", "Pon η en 0.02 o menos y da 10 pasos."),
          done: eta <= 0.02 + 1e-9 && steps >= 10,
          found: t(
            "Ten steps and it has covered a fraction of the way. Too small a learning rate never goes wrong, it just costs time: on a real model, hours of computing that end before the bottom.",
            "Diez pasos y ha recorrido una fracción del camino. Una tasa demasiado pequeña nunca se equivoca, solo cuesta tiempo: en un modelo real, horas de cómputo que se acaban antes de llegar al fondo.",
          ),
        },
        {
          id: "one",
          ask: t("Set η to exactly 0.5 and take 1 step.", "Pon η exactamente en 0.5 y da 1 paso."),
          done: Math.abs(eta - 0.5) < 1e-9 && steps >= 1,
          found: t(
            "Straight to 3 in a single step. A parabola has one perfect step size, set by how sharply it curves. Real losses aren't parabolas and their curvature changes as you go, so nobody knows that number ahead of time; you tune it.",
            "Directo a 3 en un solo paso. Una parábola tiene un tamaño de paso perfecto, que depende de qué tan cerrada es su curva. Las pérdidas reales no son parábolas y su curvatura cambia en el camino, así que nadie sabe ese número de antemano; se ajusta probando.",
          ),
        },
        {
          id: "boom",
          ask: t("Set η above 1 and take 10 steps.", "Pon η por encima de 1 y da 10 pasos."),
          done: eta > 1 && steps >= 10,
          found: t(
            "Each step jumps across the valley and lands higher than the last, so the loss grows instead of shrinking. Between 0.5 and 1 it zigzags but settles; past 1 it runs away. When a training run's loss suddenly shoots up, a learning rate that's too high is the first suspect.",
            "Cada paso salta al otro lado del valle y cae más arriba que el anterior, así que la pérdida crece en vez de bajar. Entre 0.5 y 1 va en zigzag pero se asienta; pasado 1 se escapa. Cuando la pérdida de un entrenamiento se dispara de repente, una tasa demasiado alta es el primer sospechoso.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ two valleys

// a deep valley near w = −2.37 and a shallow one near 2.07, with a ridge at 0.31 between them
const vl = (w: number) => 0.05 * w ** 4 - 0.5 * w * w + 0.3 * w + 2;
const vg = (w: number) => 0.2 * w ** 3 - w + 0.3;
const RIDGE = 0.305;
const DEEP = -2.374;

function Valleys({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [w0, setW0Now] = useState(2.8);
  const [eta, setEtaNow] = useState(0.1);
  const [ran, setRan] = useState(false);
  const setW0 = (v: number) => {
    setW0Now(v);
    setRan(false);
  };
  const setEta = (v: number) => {
    setEtaNow(v);
    setRan(false);
  };
  const path = useMemo(() => {
    const out = [w0];
    for (let i = 0; i < 60; i++) {
      const w = out[out.length - 1];
      out.push(clamp(w - eta * vg(w), -6, 6));
    }
    return out;
  }, [w0, eta]);
  const shown = ran ? path : [w0];
  const end = shown[shown.length - 1];
  const inDeep = end < RIDGE;
  const X = (v: number) => r2(40 + ((clamp(v, -4, 4) + 4) / 8) * 450);
  const Y = (v: number) => r2(214 - (Math.min(v, 8) / 8) * 190);
  const curve = Array.from({ length: 161 }, (_, i) => {
    const v = -4 + i / 20;
    return `${i ? "L" : "M"}${X(v)} ${Y(vl(v))}`;
  }).join("");
  const n = (v: number) => fmt(lang, v, 2);
  const startRight = w0 > RIDGE;
  return (
    <Fx
      p={p}
      wide
      label={t(
        `A loss with a deep valley and a shallow one. Starting at w = ${w0.toFixed(1)} with steps of ${eta.toFixed(2)}${ran ? `, it ends at w = ${end.toFixed(2)}, in the ${inDeep ? "deep" : "shallow"} valley` : ""}.`,
        `Una pérdida con un valle profundo y uno menos profundo. Empezando en w = ${w0.toFixed(1)} con pasos de ${eta.toFixed(2)}${ran ? `, termina en w = ${end.toFixed(2)}, en el valle ${inDeep ? "profundo" : "menos profundo"}` : ""}.`,
      )}
      draw={
        <svg viewBox="0 0 520 250">
          <path className="dg-line dg-ash" d="M40 214H496" />
          <path className="dg-line dg-thick" d={curve} fill="none" />
          <path className="dg-line dg-thin dg-dash dg-ash" d={`M${X(RIDGE)} ${Y(vl(RIDGE)) - 6}V214`} />
          <text className="dg-m" x={X(RIDGE)} y={Y(vl(RIDGE)) - 12} textAnchor="middle">{t("ridge", "cresta")}</text>
          <text className="dg-m" x={X(DEEP)} y="232" textAnchor="middle">{t("deep valley", "valle profundo")}</text>
          <text className="dg-m" x={X(2.07)} y="232" textAnchor="middle">{t("shallow valley", "valle poco profundo")}</text>
          {shown.length > 1 && (
            <path className="dg-line dg-thin dg-blue" d={shown.map((v, i) => `${i ? "L" : "M"}${X(v)} ${Y(vl(v))}`).join("")} fill="none" opacity="0.7" />
          )}
          <rect className="dg-solid" x={X(w0) - 4} y={Y(vl(w0)) - 4} width="8" height="8" />
          <text className="dg-m" x={X(w0)} y={Y(vl(w0)) - 10} textAnchor="middle">{t("start", "inicio")}</text>
          {ran && <rect className="dg-solid dg-blue" x={X(end) - 5} y={Y(vl(end)) - 5} width="10" height="10" />}
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("starts at", "empieza en"), v: `w = ${n(w0)}` },
            { k: t("ends at", "termina en"), v: ran ? `w = ${n(end)}` : "—" },
            { k: t("final loss", "pérdida final"), v: ran ? n(vl(end)) : "—", hi: true },
          ]}
        />
      }
      controls={
        <>
          <Slider label={t("start", "inicio")} value={w0} min={-3.8} max={3.8} step={0.1} onChange={setW0} show={w0.toFixed(1)} />
          <Slider label={t("step size η", "tamaño del paso η")} value={eta} min={0.02} max={0.8} step={0.02} onChange={setEta} show={eta.toFixed(2)} />
          <div className="fx-row">
            <Btn onClick={() => setRan(true)} pressed={ran} wide>
              {t("run 60 steps", "correr 60 pasos")}
            </Btn>
          </div>
        </>
      }
      tasks={[
        {
          id: "trap",
          ask: t("Run it as it is.", "Córrelo así como está."),
          done: ran && startRight && !inDeep,
          found: t(
            "It settles in the shallow valley and stays: every direction from there goes up, so the slope gives no reason to leave. Gradient descent only sees the ground under its feet; it can't know a deeper valley exists.",
            "Se asienta en el valle menos profundo y se queda: desde ahí todo sube, así que la pendiente no da razón para salir. El descenso de gradiente solo ve el suelo bajo sus pies; no puede saber que existe un valle más profundo.",
          ),
        },
        {
          id: "deep",
          ask: t("Move the start left of the ridge and run it.", "Mueve el inicio a la izquierda de la cresta y córrelo."),
          done: ran && !startRight && inDeep,
          found: t(
            "Same rule, same step size, and now it finds the best valley. The only change was the random starting weights. This is why people train the same model from several starts, or from weights someone already trained.",
            "La misma regla, el mismo paso, y ahora encuentra el mejor valle. Lo único que cambió fueron los pesos iniciales al azar. Por eso se entrena el mismo modelo desde varios inicios, o desde pesos que alguien ya entrenó.",
          ),
        },
        {
          id: "jump",
          ask: t("Start at the far right with a step size of 0.6 or more.", "Empieza en el extremo derecho con un paso de 0.6 o más."),
          done: ran && startRight && inDeep,
          found: t(
            "The first big step flies over the ridge and lands in the deep valley. Large or noisy steps can escape a trap, which is part of why training uses momentum and small random batches. But it's a gamble: start at the far left with 0.8 and it jumps the wrong way.",
            "El primer paso grande pasa por encima de la cresta y cae en el valle profundo. Los pasos grandes o con ruido pueden escapar de una trampa, y en parte por eso el entrenamiento usa momento y lotes pequeños al azar. Pero es una apuesta: empieza en el extremo izquierdo con 0.8 y salta para el lado equivocado.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ finding PC1 by hand

const PTS = (() => {
  const r = seeded(11);
  const gauss = () => (r() + r() + r() + r() - 2) * 1.2;
  return Array.from({ length: 110 }, () => {
    const a = gauss() * 98;
    const b = gauss() * 17;
    // along (0.8, 0.6) in maths terms (up and to the right on screen), and across it
    return [a * 0.8 - b * 0.6, a * 0.6 + b * 0.8] as const;
  });
})();
const COV = (() => {
  const mx = PTS.reduce((s, q) => s + q[0], 0) / PTS.length;
  const my = PTS.reduce((s, q) => s + q[1], 0) / PTS.length;
  let xx = 0;
  let yy = 0;
  let xy = 0;
  for (const [x, y] of PTS) {
    xx += (x - mx) ** 2;
    yy += (y - my) ** 2;
    xy += (x - mx) * (y - my);
  }
  const best = (0.5 * Math.atan2(2 * xy, xx - yy) * 180) / Math.PI;
  const pc1 = Math.round(((best % 180) + 180) % 180);
  return { mx, my, xx, yy, xy, pc1, kept1: keptAt(pc1, xx, yy, xy) };
})();

/** the share of the spread left when every point is moved onto a line at `deg` degrees */
function keptAt(deg: number, xx: number, yy: number, xy: number) {
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  return (ux * ux * xx + uy * uy * yy + 2 * ux * uy * xy) / (xx + yy);
}

function PcaFit({ p }: { p: P }) {
  const { t } = useFigT();
  const [deg, setDeg] = useState(0);
  const a = (deg * Math.PI) / 180;
  const ux = Math.cos(a);
  const uy = Math.sin(a);
  const kept = keptAt(deg, COV.xx, COV.yy, COV.xy);
  const cx = 270;
  const cy = 140;
  const K = 0.6; // data units to drawing units
  const S = (x: number, y: number) => [r2(cx + (x - COV.mx) * K), r2(cy - (y - COV.my) * K)] as const;
  const len = Math.min(220 / Math.max(Math.abs(ux), 1e-6), 118 / Math.max(Math.abs(uy), 1e-6));
  const near = (d: number) => Math.min(Math.abs(deg - d), 180 - Math.abs(deg - d)) <= 2;
  const pc2 = (COV.pc1 + 90) % 180;
  return (
    <Fx
      p={p}
      wide
      label={t(
        `A cloud of points and a line through its middle at ${deg}°; projected onto it, the points keep ${pct(kept)} of their spread`,
        `Una nube de puntos y una línea por su centro a ${deg}°; proyectados sobre ella, los puntos conservan el ${pct(kept)} de su dispersión`,
      )}
      draw={
        <svg viewBox="0 0 520 280">
          <path className="dg-line dg-ash" d="M40 16V264H500" />
          <text className="dg-m" x="270" y="278" textAnchor="middle">{t("height", "estatura")}</text>
          <text className="dg-m" x="24" y="140" textAnchor="middle" transform="rotate(-90 24 140)">{t("weight", "peso")}</text>
          {PTS.map(([x, y], i) => {
            const dx = x - COV.mx;
            const dy = y - COV.my;
            const along = dx * ux + dy * uy;
            const [px, py] = S(COV.mx + along * ux, COV.my + along * uy);
            const [sx, sy] = S(x, y);
            return (
              <g key={i}>
                <path className="dg-line dg-thin dg-ash" d={`M${sx} ${sy}L${px} ${py}`} opacity="0.35" />
                <rect className="dg-solid dg-ash" x={sx - 2} y={sy - 2} width="4" height="4" />
                <rect className="dg-solid dg-blue" x={px - 1.5} y={py - 1.5} width="3" height="3" />
              </g>
            );
          })}
          {/* as long as fits inside the axes at this angle */}
          <path className="dg-line dg-blue" d={`M${r2(cx - ux * len)} ${r2(cy + uy * len)}L${r2(cx + ux * len)} ${r2(cy - uy * len)}`} />
        </svg>
      }
      stats={
        <Stats
          items={[
            { k: t("angle", "ángulo"), v: `${deg}°` },
            { k: t("spread kept on the line", "dispersión que queda en la línea"), v: pct(kept), hi: true },
            { k: t("lost across it", "lo que se pierde al través"), v: pct(1 - kept) },
          ]}
        />
      }
      controls={<Slider label={t("turn the line", "gira la línea")} value={deg} min={0} max={179} step={1} onChange={setDeg} show={`${deg}°`} />}
      tasks={[
        {
          id: "find",
          ask: t("Turn the line until it keeps the most spread.", "Gira la línea hasta que conserve la mayor dispersión."),
          done: near(COV.pc1),
          found: t(
            `Around ${COV.pc1}°, about ${pct(COV.kept1)} of the spread lands on one line. That line is PC1: one number per person, "how big", instead of two columns, and little lost. PCA finds it with eigenvectors instead of a slider, in any number of dimensions.`,
            `Alrededor de ${COV.pc1}°, cerca del ${pct(COV.kept1)} de la dispersión cae en una sola línea. Esa línea es PC1: un número por persona, "qué tan grande", en vez de dos columnas, y se pierde poco. PCA la encuentra con vectores propios en vez de un control, en cualquier número de dimensiones.`,
          ),
        },
        {
          id: "worst",
          ask: t("Now find the line that keeps the least.", "Ahora encuentra la línea que conserva menos."),
          done: near(pc2),
          found: t(
            `At ${pc2}°, square to PC1, almost everything is lost. That's PC2: the leftover wiggle. Its eigenvalue is small, which is exactly how PCA knows it can drop it.`,
            `A ${pc2}°, en ángulo recto con PC1, casi todo se pierde. Eso es PC2: el temblor que sobra. Su valor propio es pequeño, y así es justo como PCA sabe que lo puede descartar.`,
          ),
        },
      ]}
    />
  );
}


// ------------------------------------------------------------------ unmixing two sources (ICA by hand)

// two sources: a steady hum (a sine) and a drum (sharp hits that fade); two microphones hear both
const UN = 240;
const HUM = Array.from({ length: UN }, (_, i) => Math.sin((2 * Math.PI * i) / 40));
const DRUM = Array.from({ length: UN }, (_, i) => 3 * Math.exp(-(i % 30) / 2.5));
const MIC1 = HUM.map((h, i) => 0.6 * h + 0.4 * DRUM[i]);
const MIC2 = HUM.map((h, i) => 0.3 * h + 0.7 * DRUM[i]);
// mic 1 − w · mic 2 keeps only the hum at w = 0.4 / 0.7, only the drum at w = 0.6 / 0.3
const HUM_W = 0.4 / 0.7;
const DRUM_W = 2;
const variance = (a: number[]) => {
  const m = a.reduce((x, y) => x + y, 0) / a.length;
  return a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length;
};
/** how far from a bell curve: |excess kurtosis|, 0 for a bell */
const unbell = (a: number[]) => {
  const m = a.reduce((x, y) => x + y, 0) / a.length;
  let m2 = 0;
  let m4 = 0;
  for (const x of a) {
    m2 += (x - m) ** 2;
    m4 += (x - m) ** 4;
  }
  m2 /= a.length;
  m4 /= a.length;
  return Math.abs(m4 / (m2 * m2) - 3);
};
const unmix = (w: number) => MIC1.map((x, i) => x - w * MIC2[i]);
const UNBELL = Array.from({ length: 126 }, (_, i) => unbell(unmix(i / 50)));
const UNBELL_TOP = Math.max(...UNBELL);
const V_HUM = variance(HUM);
const V_DRUM = variance(DRUM);

function Unmix({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [w, setW] = useState(0);
  const out = unmix(w);
  const a = 0.6 - 0.3 * w;
  const b = 0.4 - 0.7 * w;
  const hum = (a * a * V_HUM) / (a * a * V_HUM + b * b * V_DRUM || 1);
  const trace = (xs: number[], y: number, h: number) => {
    const top = Math.max(...xs.map(Math.abs)) || 1;
    return xs.map((v, i) => `${i ? "L" : "M"}${r2(110 + (i / (UN - 1)) * 390)} ${r2(y - (v / top) * h)}`).join("");
  };
  const CX = (v: number) => r2(110 + (v / 2.5) * 390);
  const CY = (v: number) => r2(306 - (v / UNBELL_TOP) * 70);
  const chart = UNBELL.map((v, i) => `${i ? "L" : "M"}${CX(i / 50)} ${CY(v)}`).join("");
  return (
    <Fx
      p={p}
      wide
      label={t(
        `Two microphones hear a hum and a drum. Your mix, mic 1 minus ${w.toFixed(2)} times mic 2, is ${pct(hum)} hum and ${pct(1 - hum)} drum.`,
        `Dos micrófonos oyen un zumbido y un tambor. Tu mezcla, mic 1 menos ${w.toFixed(2)} veces mic 2, es ${pct(hum)} zumbido y ${pct(1 - hum)} tambor.`,
      )}
      draw={
        <svg viewBox="0 0 520 330">
          <text className="dg-m" x="14" y="34">{t("mic 1", "mic 1")}</text>
          <path className="dg-line dg-thin dg-ash" d={trace(MIC1, 32, 18)} fill="none" />
          <text className="dg-m" x="14" y="84">{t("mic 2", "mic 2")}</text>
          <path className="dg-line dg-thin dg-ash" d={trace(MIC2, 82, 18)} fill="none" />
          <text className="dg-m fx-blue-m" x="14" y="152">{t("your mix", "tu mezcla")}</text>
          <path className="dg-line dg-blue" d={trace(out, 150, 34)} fill="none" />
          <path className="dg-line dg-ash" d="M110 306H500" />
          <text className="dg-m" x="110" y="218">{t("unlike a bell curve, for each w", "distinta de una campana, para cada w")}</text>
          <path className="dg-line" d={chart} fill="none" />
          <path className="dg-line dg-thin dg-dash dg-blue" d={`M${CX(w)} 228V306`} />
          <rect className="dg-solid dg-blue" x={CX(w) - 4} y={CY(unbell(out)) - 4} width="8" height="8" />
          {[0, 1, 2].map((v) => (
            <text key={v} className="dg-m" x={CX(v)} y="324" textAnchor="middle">
              w = {v}
            </text>
          ))}
        </svg>
      }
      stats={
        <>
          <Formula>
            {t("mix", "mezcla")} = mic 1 − {w.toFixed(2)} · mic 2
          </Formula>
          <Stats
            items={[
              { k: t("hum", "zumbido"), v: pct(hum) },
              { k: t("drum", "tambor"), v: pct(1 - hum) },
              { k: t("unlike a bell", "distinta a campana"), v: fmt(lang, unbell(out), 2), hi: true },
            ]}
          />
        </>
      }
      controls={<Slider label={t("subtract mic 2", "resta mic 2")} value={w} min={0} max={2.5} step={0.01} onChange={setW} show={w.toFixed(2)} />}
      tasks={[
        {
          id: "hum",
          ask: t("Find the w that leaves only the hum.", "Encuentra la w que deja solo el zumbido."),
          done: Math.abs(w - HUM_W) <= 0.02,
          found: t(
            "At w ≈ 0.57 the drum cancels out and the wave is a clean sine. Look at the chart below: it's a small peak. Alone, the hum is less bell-like than the mixes just around it.",
            "Con w ≈ 0.57 el tambor se cancela y la onda es un seno limpio. Mira la gráfica de abajo: es un pico pequeño. Solo, el zumbido se parece menos a una campana que las mezclas que tiene cerca.",
          ),
        },
        {
          id: "drum",
          ask: t("Now find the w that leaves only the drum.", "Ahora encuentra la w que deja solo el tambor."),
          done: Math.abs(w - DRUM_W) <= 0.02,
          found: t(
            "At w = 2 the hum is gone and only the hits remain, at the highest point of the chart. That's ICA's whole trick: it never hears the sources, it searches for the mixes that look least like a bell, and those are the sources. With more microphones the search has more knobs, but it's the same search.",
            "Con w = 2 el zumbido desaparece y quedan solo los golpes, en el punto más alto de la gráfica. Ese es todo el truco de ICA: nunca oye las fuentes, busca las mezclas que menos se parecen a una campana, y esas son las fuentes. Con más micrófonos la búsqueda tiene más perillas, pero es la misma búsqueda.",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------ the slope where you stand

function Tangent({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [kind, setKindNow] = useState<"curve" | "line">("curve");
  const [x, setX] = useState(5);
  // a new shape starts back at x = 5, so "move along the line" needs a move made on the line
  const setKind = (k: "curve" | "line") => {
    setKindNow(k);
    setX(5);
  };
  const f = (v: number) => (kind === "curve" ? (v - 3) ** 2 : 0.5 * v + 1);
  const slope = kind === "curve" ? 2 * (x - 3) : 0.5;
  const X = (v: number) => r2(60 + ((v + 1) / 8) * 420);
  const Y = (v: number) => r2(220 - (clamp(v, 0, 16) / 16) * 196);
  const curve = Array.from({ length: 81 }, (_, i) => {
    const v = -1 + i / 10;
    return `${i ? "L" : "M"}${X(v)} ${Y(f(v))}`;
  }).join("");
  // the tangent is drawn about 110 px each way, whatever its slope (52.5 px per x, 12.25 px per y)
  const half = 110 / 52.5 / Math.sqrt(1 + ((slope * 12.25) / 52.5) ** 2);
  // each end stops at the edges of the chart (x from −1 to 7, y from 0 to 16), so the line
  // keeps its true angle and stays inside
  const reach = (dir: 1 | -1) => {
    const rise = dir * slope;
    const side = dir > 0 ? 7 - x : x + 1;
    const updown = rise > 0 ? (16 - f(x)) / rise : rise < 0 ? f(x) / -rise : Infinity;
    return Math.max(0, Math.min(half, side, updown));
  };
  const [lo, hi] = [x - reach(-1), x + reach(1)];
  const tan = `M${X(lo)} ${Y(f(x) + slope * (lo - x))}L${X(hi)} ${Y(f(x) + slope * (hi - x))}`;
  const down = Math.abs(slope) < 0.05 ? t("right here", "aquí mismo") : slope > 0 ? t("to the left", "a la izquierda") : t("to the right", "a la derecha");
  return (
    <Fx
      p={p}
      wide
      label={t(
        `A ${kind === "curve" ? "parabola" : "straight line"}; at x = ${x.toFixed(1)} its slope is ${slope.toFixed(1)}`,
        `Una ${kind === "curve" ? "parábola" : "recta"}; en x = ${x.toFixed(1)} su pendiente es ${slope.toFixed(1)}`,
      )}
      draw={
        <svg viewBox="0 0 520 250">
          <path className="dg-line dg-ash" d="M60 220H490" />
          <path className="dg-line dg-ash" d="M60 220V20" />
          {[-1, 1, 3, 5, 7].map((v) => (
            <text key={v} className="dg-m" x={X(v)} y="238" textAnchor="middle">
              {v}
            </text>
          ))}
          <text className="dg-m" x="496" y="238" textAnchor="end">x</text>
          <path className="dg-line dg-thick" d={curve} fill="none" />
          <path className="dg-line dg-thick dg-blue" d={tan} />
          <rect className="dg-solid dg-blue" x={X(x) - 5} y={Y(f(x)) - 5} width="10" height="10" />
        </svg>
      }
      stats={
        <>
          <Formula>
            {kind === "curve" ? (
              <>
                {t("slope", "pendiente")} = 2({fmt(lang, x, 1)} − 3) = {fmt(lang, slope, 1)}
              </>
            ) : (
              <>
                {t("slope", "pendiente")} = 0.5, {t("wherever you stand", "estés donde estés")}
              </>
            )}
          </Formula>
          <Stats
            items={[
              { k: "x", v: fmt(lang, x, 1) },
              { k: t("slope here", "pendiente aquí"), v: fmt(lang, slope, 1), hi: true },
              { k: t("downhill is", "abajo queda"), v: kind === "curve" ? down : t("to the left", "a la izquierda") },
            ]}
          />
        </>
      }
      controls={
        <>
          <Choice
            label={t("shape", "forma")}
            value={kind}
            onChange={setKind}
            options={[
              { v: "curve", label: t("parabola", "parábola") },
              { v: "line", label: t("line", "recta") },
            ]}
          />
          <Slider label={t("where you stand", "dónde estás")} value={x} min={-1} max={7} step={0.1} onChange={setX} show={fmt(lang, x, 1)} />
        </>
      }
      tasks={[
        {
          id: "line",
          ask: t("Switch to the line and move along it.", "Cambia a la recta y muévete por ella."),
          done: kind === "line" && Math.abs(x - 5) > 0.05,
          found: t(
            "The slope stays 0.5 wherever you stand. A line has one slope, which is why the formula y = mx + b can just name it m.",
            "La pendiente se queda en 0.5 estés donde estés. Una recta tiene una sola pendiente, y por eso la fórmula y = mx + b la puede llamar simplemente m.",
          ),
        },
        {
          id: "bottom",
          ask: t("On the parabola, find where the slope is 0.", "En la parábola, encuentra dónde la pendiente es 0."),
          done: kind === "curve" && Math.abs(x - 3) < 0.05,
          found: t(
            "At the bottom, x = 3, the slope is 0: no direction goes down. That's how gradient descent knows it has arrived, and why its steps, which are the slope times the learning rate, shrink to nothing there.",
            "En el fondo, x = 3, la pendiente es 0: ninguna dirección baja. Así sabe el descenso de gradiente que llegó, y por eso sus pasos, que son la pendiente por la tasa de aprendizaje, se encogen hasta nada ahí.",
          ),
        },
        {
          id: "steep",
          ask: t("Find a spot where the slope is 6 or steeper, either way.", "Encuentra un punto donde la pendiente sea 6 o más, hacia cualquier lado."),
          done: kind === "curve" && Math.abs(slope) >= 6 - 1e-9,
          found: t(
            "Far from the bottom the slope is big, so a gradient step there is big too. The sign says which way is down: positive means downhill is to the left. The derivative is just this number, worked out for every x at once: 2(x − 3).",
            "Lejos del fondo la pendiente es grande, así que un paso de gradiente ahí también es grande. El signo dice hacia dónde es abajo: positivo significa que abajo queda a la izquierda. La derivada es justo este número, calculado para cada x a la vez: 2(x − 3).",
          ),
        },
      ]}
    />
  );
}

// ------------------------------------------------------------------

export function MathsFigure({ name, props }: { name: string; props: P }): React.ReactNode | undefined {
  const figure =
    name === "minkowski" ? (
      <Minkowski p={props} />
    ) : name === "dice" ? (
      <Dice p={props} />
    ) : name === "stepsize" ? (
      <StepSize p={props} />
    ) : name === "valleys" ? (
      <Valleys p={props} />
    ) : name === "pcafit" ? (
      <PcaFit p={props} />
    ) : name === "unmix" ? (
      <Unmix p={props} />
    ) : name === "tangent" ? (
      <Tangent p={props} />
    ) : undefined;
  return figure && <FigureCtx.Provider value={figureKey(name, props)}>{figure}</FigureCtx.Provider>;
}
