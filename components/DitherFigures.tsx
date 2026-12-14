"use client";

// Interactive figure for "How dither-moon draws the Moon", built on the pieces in FigureKit.tsx.
//
//   ::dither   a lit ball drawn in pure on/off pixels: one threshold, Bayer grids of 2, 4 or 8,
//              or error diffusion; nudge the light and see which pixels flip
//
// Takes an optional caption="…". The canvas is drawn after the page loads, and the counts only
// appear once the light has moved, so the page the server sends matches the first paint.

import { useEffect, useMemo, useRef, useState } from "react";
import { figureKey } from "@/content/experiments";
import { useReader } from "@/lib/reader";
import { Choice, FigureCtx, Fx, Slider, Stats, fmt, useT as useFigT, type P } from "@/components/FigureKit";

const W = 128;
const H = 80;
const R = 36;

type Mode = "one" | "2" | "4" | "8" | "fs";

/** The Bayer matrix of size n (a power of 2), built up from 2 × 2. */
function bayer(n: number) {
  let m = [[0]];
  while (m.length < n) {
    const k = m.length;
    const out = Array.from({ length: 2 * k }, () => Array<number>(2 * k));
    for (let y = 0; y < k; y++)
      for (let x = 0; x < k; x++) {
        const v = 4 * m[y][x];
        out[y][x] = v;
        out[y][x + k] = v + 2;
        out[y + k][x] = v + 3;
        out[y + k][x + k] = v + 1;
      }
    m = out;
  }
  return m;
}

/** A ball lit from `deg` degrees to the side: brightness 0 to 1, with 5% on the night side, as dither-moon keeps. */
function shade(deg: number) {
  const a = (deg * Math.PI) / 180;
  const lx = Math.sin(a);
  const lz = Math.cos(a);
  const img = new Float32Array(W * H);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const dx = (x + 0.5 - W / 2) / R;
      const dy = (y + 0.5 - H / 2) / R;
      const d2 = dx * dx + dy * dy;
      if (d2 > 1) continue;
      img[y * W + x] = Math.max(0.05, dx * lx + Math.sqrt(1 - d2) * lz);
    }
  return img;
}

function dither(img: Float32Array, mode: Mode) {
  const out = new Uint8Array(W * H);
  if (mode === "fs") {
    // Floyd–Steinberg: each pixel's rounding error is handed on to the pixels not yet decided
    const e = Float32Array.from(img);
    for (let y = 0; y < H; y++)
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        const o = e[i] > 0.5 ? 1 : 0;
        out[i] = o;
        const err = e[i] - o;
        if (x + 1 < W) e[i + 1] += (err * 7) / 16;
        if (y + 1 < H) {
          if (x > 0) e[i + W - 1] += (err * 3) / 16;
          e[i + W] += (err * 5) / 16;
          if (x + 1 < W) e[i + W + 1] += err / 16;
        }
      }
    return out;
  }
  const n = mode === "one" ? 1 : Number(mode);
  const m = bayer(n);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const i = y * W + x;
      const th = n === 1 ? 0.5 : (m[y % n][x % n] + 0.5) / (n * n);
      out[i] = img[i] > th ? 1 : 0;
    }
  return out;
}

function Dither({ p }: { p: P }) {
  const { lang, t } = useFigT();
  const [mode, setModeNow] = useState<Mode>("4");
  const [deg, setDegNow] = useState(30);
  const [prev, setPrev] = useState(30);
  // a new way of drawing starts with no move, so "switch, then move the light" needs both
  const setMode = (m: Mode) => {
    setModeNow(m);
    setPrev(deg);
  };
  const setDeg = (v: number) => {
    setPrev(deg);
    setDegNow(v);
  };
  const now = useMemo(() => dither(shade(deg), mode), [deg, mode]);
  const before = useMemo(() => dither(shade(prev), mode), [prev, mode]);
  const moved = prev !== deg;
  const flips = useMemo(() => {
    let n = 0;
    for (let i = 0; i < now.length; i++) n += now[i] !== before[i] ? 1 : 0;
    return n;
  }, [now, before]);
  const ref = useRef<HTMLCanvasElement>(null);
  const { theme } = useReader(); // the ink and blue come from CSS
  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    // ink is the canvas's text color; the flipped pixels use the site's --blue (a #rrggbb)
    const css = getComputedStyle(canvas);
    const ink = (css.color.match(/[\d.]+/g) ?? ["0", "0", "0"]).map(Number);
    const hex = css.getPropertyValue("--blue").trim().match(/^#([0-9a-f]{6})$/i)?.[1];
    const blue = hex ? [0, 2, 4].map((k) => parseInt(hex.slice(k, k + 2), 16)) : ink;
    const img = ctx.createImageData(W, H);
    for (let i = 0; i < now.length; i++) {
      const flipped = moved && now[i] !== before[i];
      if (!now[i] && !flipped) continue;
      const c = flipped ? blue : ink;
      img.data[i * 4] = c[0];
      img.data[i * 4 + 1] = c[1];
      img.data[i * 4 + 2] = c[2];
      img.data[i * 4 + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);
  }, [now, before, moved, theme]);
  const levels = mode === "fs" ? "—" : mode === "one" ? "1" : String(Number(mode) ** 2);
  const names: Record<Mode, string> = {
    one: t("one threshold", "un umbral"),
    "2": "Bayer 2 × 2",
    "4": "Bayer 4 × 4",
    "8": "Bayer 8 × 8",
    fs: t("error diffusion", "difusión de error"),
  };
  return (
    <Fx
      p={p}
      wide
      label={t(
        `A lit ball drawn in on/off pixels with ${names[mode]}${moved ? `; the last move of the light flipped ${flips} pixels, in blue` : ""}`,
        `Una bola iluminada dibujada con píxeles encendidos o apagados, con ${names[mode]}${moved ? `; el último movimiento de la luz cambió ${flips} píxeles, en azul` : ""}`,
      )}
      draw={<canvas ref={ref} className="fx-pixels" width={W} height={H} />}
      stats={
        <Stats
          items={[
            { k: t("thresholds in the grid", "umbrales en la cuadrícula"), v: levels },
            { k: t("pixels flipped by the last move", "píxeles que cambió el último movimiento"), v: moved ? fmt(lang, flips) : "—", hi: true },
          ]}
        />
      }
      controls={
        <>
          <Choice
            label={t("drawn with", "dibujada con")}
            value={mode}
            onChange={setMode}
            options={(["one", "2", "4", "8", "fs"] as Mode[]).map((v) => ({ v, label: v === "one" || v === "fs" ? names[v] : `${v} × ${v}` }))}
          />
          <Slider label={t("the light", "la luz")} value={deg} min={-80} max={80} step={1} onChange={setDeg} show={`${deg}°`} />
        </>
      }
      tasks={[
        {
          id: "one",
          ask: t("Draw it with one threshold.", "Dibújala con un solo umbral."),
          done: mode === "one",
          found: t(
            "A hard-edged blob: every pixel brighter than one half is on, the rest off, and the shading that makes it look round is gone.",
            "Una mancha de borde duro: cada píxel más claro que la mitad se enciende, el resto no, y el sombreado que la hace ver redonda desaparece.",
          ),
        },
        {
          id: "eight",
          ask: t("Try the 8 × 8 grid.", "Prueba la cuadrícula de 8 × 8."),
          done: mode === "8",
          found: t(
            "64 thresholds instead of 16, so the gradient is smoother, but each tile is now 8 pixels wide and its crosshatch shows on a ball this small. More levels of gray against finer detail: a trade-off, not an upgrade.",
            "64 umbrales en vez de 16, así que el degradado es más suave, pero cada baldosa ahora mide 8 píxeles y su trama se nota en una bola tan pequeña. Más niveles de gris contra más detalle: un intercambio, no una mejora.",
          ),
        },
        {
          id: "fs",
          ask: t("Switch to error diffusion and move the light one step.", "Cambia a difusión de error y mueve la luz un paso."),
          done: mode === "fs" && moved,
          found: t(
            "Over a thousand pixels flip, scattered across the whole ball; the same move with a Bayer grid flips a few dozen, all along the shadow line. That's the shimmer the note describes, and why dither-moon, which redraws a few times a second, uses an ordered grid.",
            "Más de mil píxeles cambian, regados por toda la bola; el mismo movimiento con una cuadrícula de Bayer cambia unas pocas docenas, todos sobre la línea de sombra. Ese es el titileo del que habla la nota, y la razón por la que dither-moon, que se redibuja varias veces por segundo, usa una cuadrícula ordenada.",
          ),
        },
      ]}
    />
  );
}

export function DitherFigure({ name, props }: { name: string; props: P }): React.ReactNode | undefined {
  if (name !== "dither") return undefined;
  return (
    <FigureCtx.Provider value={figureKey(name, props)}>
      <Dither p={props} />
    </FigureCtx.Provider>
  );
}
