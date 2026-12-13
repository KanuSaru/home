// Checks every note page in a real browser: npm run check:figures
//
// For each note, in English and Spanish, on a phone and a desktop width:
//   - no errors in the console (hydration mismatches included)
//   - every interactive figure the markdown places is on the page, with its question
//   - no "Try this" experiment is already done when the page loads
//   - moving every slider, pressing every button and typing in every box never moves the
//     controls (nothing above them changes size)
//
// It starts `next dev` on port 3123 (PORT=… for another), which shows unpublished notes too,
// unless BASE_URL points at a running dev server. It needs a Chromium: the one
// `npx playwright-core install chromium` downloads, or any other given as CHROME=/path/to/chrome.

import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { chromium } from "playwright-core";

const root = path.resolve(import.meta.dirname, "..");
const { EXPERIMENTS } = await import("../content/experiments.ts");
const interactive = new Set(Object.keys(EXPERIMENTS).map((k) => k.split(":")[0]));
const WIDTHS = [390, 900];

// every note version, and how many interactive figures its markdown places
const notesDir = path.join(root, "content/notes");
const pages = fs
  .readdirSync(notesDir)
  .map((f) => f.match(/^(.+)\.(en|es)\.md$/))
  .filter(Boolean)
  .map(([f, slug, lang]) => {
    const md = fs.readFileSync(path.join(notesDir, f), "utf8");
    const figures = [...md.matchAll(/^::([a-z]+)/gm)].map((m) => m[1]).filter((n) => interactive.has(n));
    return { url: `${lang === "es" ? "/es" : ""}/notes/${slug}/`, figures };
  });

// CHROME if given, else the Chromium playwright-core expects, else the newest one downloaded
async function launchBrowser() {
  if (process.env.CHROME) return chromium.launch({ executablePath: process.env.CHROME });
  try {
    return await chromium.launch();
  } catch {
    const cache = process.env.PLAYWRIGHT_BROWSERS_PATH || path.join(os.homedir(), ".cache/ms-playwright");
    const dirs = fs.existsSync(cache) ? fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)) : [];
    dirs.sort((a, b) => Number(b.split("-")[1]) - Number(a.split("-")[1]));
    for (const d of dirs) {
      for (const sub of ["chrome-linux64/chrome", "chrome-linux/chrome"]) {
        const exe = path.join(cache, d, sub);
        if (fs.existsSync(exe)) return chromium.launch({ executablePath: exe });
      }
    }
    console.error("No Chromium found. Run `npx playwright-core install chromium`, or set CHROME=/path/to/chrome.");
    process.exit(2);
  }
}

function startDev() {
  const port = process.env.PORT || "3123";
  // its own process group, so stopping it stops the server npx starts as well
  const dev = spawn("npx", ["next", "dev", "-p", port], { cwd: root, stdio: ["ignore", "pipe", "inherit"], detached: true });
  const stop = () => {
    try {
      process.kill(-dev.pid);
    } catch {
      // already gone
    }
  };
  const ready = new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("next dev did not start in 90 s")), 90_000);
    dev.stdout.on("data", (b) => {
      if (/Ready in|ready started/i.test(String(b))) {
        clearTimeout(timer);
        resolve();
      }
    });
    dev.on("exit", (code) => {
      clearTimeout(timer);
      reject(new Error(`next dev exited with ${code}`));
    });
  });
  // keep reading its output, or a full pipe could stall it
  ready.then(() => dev.stdout.resume(), () => {});
  return { base: `http://localhost:${port}`, stop, ready };
}

const browser = await launchBrowser();
const server = process.env.BASE_URL ? { base: process.env.BASE_URL.replace(/\/$/, ""), stop: () => {}, ready: Promise.resolve() } : startDev();
process.on("SIGINT", () => {
  server.stop();
  process.exit(130);
});
const failures = [];
const fail = (where, what) => failures.push(`${where}: ${what}`);

try {
  await server.ready;
  for (const width of WIDTHS) {
    const context = await browser.newContext({ viewport: { width, height: 900 } });
    // every page starts with no saved progress, and with its own language saved,
    // so a Spanish page isn't moved to English for following the browser's language
    await context.addInitScript(() => {
      localStorage.clear();
      localStorage.setItem("lang", /\/es(\/|$)/.test(location.pathname) ? "es" : "en");
    });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => m.type() === "error" && errors.push(m.text()));

    for (const { url, figures } of pages) {
      const where = `${url} @${width}`;
      errors.length = 0;
      const res = await page.goto(server.base + url, { waitUntil: "load", timeout: 120_000 });
      if (!res || !res.ok()) {
        fail(where, `HTTP ${res?.status()}`);
        continue;
      }
      await page.evaluate(() => document.fonts.ready);
      // the figure files load on their own; wait until every figure's code is running
      try {
        await page.waitForFunction((n) => document.querySelectorAll("figure.fx .fx-tasks[data-live]").length >= n, figures.length, { timeout: 60_000 });
      } catch {
        // counted below
      }
      await page.waitForTimeout(500);

      const found = await page.$$eval("figure.fx", (figs) =>
        figs.map((f) => ({ q: f.querySelector(".fx-q")?.textContent?.trim() ?? "", count: f.querySelector(".fx-tasks-count")?.textContent?.trim() ?? "" })),
      );
      if (found.length !== figures.length) fail(where, `${found.length} interactive figures on the page, the markdown places ${figures.length} (${figures.join(", ")})`);
      found.forEach((f, i) => {
        if (!f.q) fail(where, `figure ${i + 1} (${figures[i]}) has no question`);
        if (f.count && !f.count.startsWith("0/")) fail(where, `figure ${i + 1} (${figures[i]}) shows ${f.count} experiments done on load`);
      });

      for (let i = 0; i < found.length; i++) {
        const moves = await page.evaluate(async (i) => {
          const fig = document.querySelectorAll("figure.fx")[i];
          const ctl = fig.querySelector(".fx-controls:not(.is-first)") || fig.querySelector(".fx-controls");
          if (!ctl) return [];
          const pos = () => Math.round(ctl.getBoundingClientRect().top - fig.getBoundingClientRect().top);
          const start = pos();
          const out = [];
          const settle = () => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(r, 20))));
          const setValue = Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value").set;
          for (const el of fig.querySelectorAll("input[type=range]")) {
            for (const v of [el.min, el.max, String((Number(el.min) + Number(el.max)) / 2)]) {
              setValue.call(el, v);
              el.dispatchEvent(new Event("input", { bubbles: true }));
              await settle();
              if (pos() !== start) out.push(`slider set to ${v}: ${pos() - start}px`);
            }
          }
          for (const el of fig.querySelectorAll(".diagram button, .fx-controls button, .diagram [role=button]")) {
            el.dispatchEvent(new MouseEvent("click", { bubbles: true }));
            await settle();
            if (pos() !== start) out.push(`pressing "${el.textContent.trim().slice(0, 24)}": ${pos() - start}px`);
          }
          for (const el of fig.querySelectorAll("input[type=text], textarea")) {
            for (const v of ["a", "x".repeat(150), "Hello there"]) {
              setValue.call(el, v);
              el.dispatchEvent(new Event("input", { bubbles: true }));
              await settle();
              if (pos() !== start) out.push(`typing ${v.length} characters: ${pos() - start}px`);
            }
          }
          return out;
        }, i);
        for (const m of moves.slice(0, 4)) fail(where, `figure ${i + 1} (${figures[i]}) controls moved, ${m}`);
      }

      for (const e of errors) fail(where, `console: ${e.slice(0, 300)}`);
      console.log(`${failures.some((f) => f.startsWith(where + ":")) ? "FAIL" : "ok  "} ${where} (${found.length} figures)`);
    }
    await context.close();
  }
} finally {
  await browser.close();
  server.stop();
}

if (failures.length) {
  console.error(`\n${failures.length} problem(s):\n  ${failures.join("\n  ")}`);
  process.exit(1);
}
console.log("\nAll note pages pass.");
