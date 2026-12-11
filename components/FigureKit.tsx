"use client";

// The pieces every interactive figure is built from (LlmFigures.tsx, MathsFigures.tsx,
// DitherFigures.tsx): the frame with its question, live numbers, formula, controls and
// "Try this" experiments, plus small number helpers. Kept apart so a note loads only the
// figure files it uses, and each of those shares this one.

import { createContext, useContext, useEffect, useId, useState } from "react";
import { useLang } from "@/lib/i18n";
import { tr } from "@/components/LearnFigures";
import { QUESTIONS, experimentId } from "@/content/experiments";
import { markDone, readProgress } from "@/lib/progress";

type P = Record<string, string>;
type Lang = "en" | "es";

function useT() {
  const { lang } = useLang();
  const l = lang as Lang;
  return { lang: l, t: (en: string, es: string) => tr(l, en, es) };
}

/** Thousands with "," in English and "." in Spanish; decimals with "." in both, as the notes write them. */
const fmt = (lang: Lang, x: number, d = 0) => {
  const [i, f] = x.toFixed(d).split(".");
  const int = i.replace(/\B(?=(\d{3})+(?!\d))/g, lang === "es" ? "." : ",");
  return f ? `${int}.${f}` : int;
};
/** 31%, 9%, 2.4%: a decimal only where it says something */
const pct = (x: number) => {
  const v = 100 * x;
  return `${v >= 10 || Math.abs(v - Math.round(v)) < 0.05 ? Math.round(v) : v.toFixed(1)}%`;
};
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);
const clamp = (x: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, x));
// exp, log and pow can differ in the last digit between the server and a browser, so coordinates
// that come from them are rounded, or React would see the drawing change when the page wakes up
const r2 = (x: number) => Math.round(x * 100) / 100;
const NB = " ";

// ------------------------------------------------------------------ shared pieces

type Task = { id: string; ask: React.ReactNode; found: React.ReactNode; done: boolean };

function Fx({
  p,
  q,
  label,
  wide,
  mode = "img",
  draw,
  stats,
  controls,
  controlsFirst,
  tasks,
}: {
  p: P;
  /** the question the figure answers; by default its entry in QUESTIONS (content/experiments.ts) */
  q?: string;
  label?: string;
  wide?: boolean;
  /** img: a picture with a description; group: a drawing with buttons in it; text: text to read */
  mode?: "img" | "group" | "text";
  draw: React.ReactNode;
  stats?: React.ReactNode;
  controls?: React.ReactNode;
  /** for figures you type into: the input goes above what it changes */
  controlsFirst?: boolean;
  tasks?: Task[];
}) {
  const { lang } = useT();
  const figure = useContext(FigureCtx);
  const question = q ?? QUESTIONS[figure]?.[lang] ?? "";
  const ctl = controls ? <div className={`fx-controls ${controlsFirst ? "is-first" : ""}`}>{controls}</div> : null;
  return (
    <figure className={`note-figure note-diagram fx ${wide ? "is-wide" : ""}`}>
      <p className="fx-q">{question}</p>
      {controlsFirst && ctl}
      {mode === "text" ? (
        <div className="diagram">{draw}</div>
      ) : (
        <div className="diagram" role={mode} aria-label={label}>
          {draw}
        </div>
      )}
      {stats}
      {!controlsFirst && ctl}
      {tasks && <Tasks items={tasks} />}
      {p.caption ? <figcaption>{p.caption}</figcaption> : null}
    </figure>
  );
}

/** The live numbers: fixed columns, one line each, so they change in place. */
function Stats({ items }: { items: { k: string; v: React.ReactNode; hi?: boolean }[] }) {
  return (
    <dl className="fx-stats" style={{ ["--cols" as string]: items.length }}>
      {items.map((it) => (
        <div key={it.k} className={it.hi ? "is-hi" : ""}>
          <dt>{it.k}</dt>
          <dd>{it.v}</dd>
        </div>
      ))}
    </dl>
  );
}

/** A formula with its numbers filled in: one line, scrolls sideways if it must, never wraps. */
function Formula({ children }: { children: React.ReactNode }) {
  // one wrapper, so on a phone (where the box is a grid, to center it) the formula stays one piece of text
  return (
    <p className="fx-formula">
      <span>{children}</span>
    </p>
  );
}

// which figure this is, as content/experiments.ts names it; LlmFigure sets it
const FigureCtx = createContext("");

/** Experiments. Once one is done it stays done, here and in Learn ML's progress; "show me" reveals the finding without doing it. */
function Tasks({ items }: { items: Task[] }) {
  const { t } = useT();
  const figure = useContext(FigureCtx);
  const [done, setDone] = useState<Record<string, boolean>>({});
  const [peek, setPeek] = useState<Record<string, boolean>>({});
  // set once the figure's code has run in the browser (scripts/check-figures.mjs waits for it)
  const [live, setLive] = useState(false);
  const saved = (id: string) => experimentId(figure, id);
  // experiments finished on an earlier visit come back ticked (read after the first paint,
  // so the page the server sent still matches)
  useEffect(() => {
    setLive(true);
    const got = readProgress();
    const was = items.filter((it) => got[saved(it.id)]);
    if (was.length) setDone((d) => ({ ...d, ...Object.fromEntries(was.map((it) => [it.id, true])) }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [figure]);
  // eslint-disable-next-line react-hooks/exhaustive-deps -- checks after every render on purpose; it only sets state when an experiment was newly done
  useEffect(() => {
    const now = items.filter((it) => it.done && !done[it.id]);
    if (!now.length) return;
    setDone((d) => ({ ...d, ...Object.fromEntries(now.map((it) => [it.id, true])) }));
    // "show me" doesn't count: only doing it does
    if (figure) markDone(now.map((it) => saved(it.id)));
  });
  const n = items.filter((it) => done[it.id]).length;
  return (
    <div className="fx-tasks" data-live={live || undefined}>
      <p className="fx-tasks-title">
        {t("Try this", "Prueba esto")}
        <span className="fx-tasks-count">
          {n}/{items.length}
        </span>
      </p>
      <ol>
        {items.map((it, n) => {
          const ok = done[it.id];
          const open = ok || peek[it.id];
          return (
            <li key={it.id} className={ok ? "is-done" : ""}>
              <span className="fx-mark" aria-hidden="true">
                {ok ? "✓" : n + 1}
              </span>
              <div>
                <p className="fx-ask">
                  {it.ask}
                  {!open && (
                    <>
                      {" "}
                      <button type="button" className="fx-peek" onClick={() => setPeek((s) => ({ ...s, [it.id]: true }))}>
                        {t("show me", "muéstrame")}
                      </button>
                    </>
                  )}
                </p>
                {open && <p className="fx-found">{it.found}</p>}
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function Slider({
  label,
  value,
  min,
  max,
  step,
  onChange,
  show,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  show?: string;
}) {
  return (
    <label className="fx-slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
      <output>{show ?? value}</output>
    </label>
  );
}

function Choice<T extends string | number>({
  label,
  options,
  value,
  onChange,
}: {
  label?: string;
  options: { v: T; label: string }[];
  value: T;
  onChange: (v: T) => void;
}) {
  return (
    <div className="fx-choice" role="group" aria-label={label}>
      {label && <span className="fx-label">{label}</span>}
      {options.map((o) => (
        <button key={String(o.v)} type="button" aria-pressed={o.v === value} onClick={() => onChange(o.v)}>
          {o.label}
        </button>
      ))}
    </div>
  );
}

function Btn({
  onClick,
  disabled,
  children,
  label,
  pressed,
  wide,
}: {
  onClick: () => void;
  disabled?: boolean;
  children: React.ReactNode;
  label?: string;
  pressed?: boolean;
  /** a fixed width, for a button whose label changes */
  wide?: boolean;
}) {
  return (
    <button
      type="button"
      className={`fx-btn ${wide ? "is-wide" : ""}`}
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      aria-pressed={pressed}
    >
      {children}
    </button>
  );
}

/** an id that works inside url(#…) */
function useSvgId() {
  return useId().replace(/[^a-zA-Z0-9_-]/g, "");
}

export { Fx, Stats, Formula, Slider, Choice, Btn, Tasks, FigureCtx, fmt, pct, sum, clamp, r2, NB, useT, useSvgId };
export type { P, Lang, Task };
