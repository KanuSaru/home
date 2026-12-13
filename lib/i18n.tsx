"use client";

import { createContext, useCallback, useContext, useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import type { L } from "@/content/site";

export type Lang = "en" | "es";

/** The language a path is in: English at the root, Spanish under /es/. */
export function langOf(path: string): Lang {
  return /^\/es(\/|$)/.test(path) ? "es" : "en";
}

/** The same page in the other language: /work/ ↔ /es/work/. */
export function swapLang(path: string, to: Lang) {
  const bare = path.replace(/^\/es(?=\/|$)/, "") || "/";
  const withSlash = bare.endsWith("/") ? bare : `${bare}/`;
  return to === "es" ? `/es${withSlash}` : withSlash;
}

/** The browser's first language that is Spanish or English; English when it lists neither. */
function browserLang(): Lang {
  const codes = (navigator.languages?.length ? navigator.languages : [navigator.language || ""]).map((c) => c.slice(0, 2).toLowerCase());
  return codes.find((c): c is Lang => c === "es" || c === "en") ?? "en";
}

const LangContext = createContext<{ lang: Lang; setLang: (l: Lang) => void }>({
  lang: "en",
  setLang: () => {},
});

// The address decides the language, so search engines see each page in both:
// /work/ is English, /es/work/ is Spanish. On arrival a visitor goes to theirs: the one
// they chose before (remembered in their browser), else their browser's.
export function LangProvider({ children }: { children: React.ReactNode }) {
  const path = usePathname() ?? "/";
  const router = useRouter();
  const lang = langOf(path);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    let saved: string | null = null;
    try {
      saved = localStorage.getItem("lang");
    } catch {}
    // Crawlers keep the address: Google renders pages with an English browser.
    const wanted = saved === "en" || saved === "es" ? saved : /bot|crawl|spider|slurp|google|bing|yandex|baidu|lighthouse|facebookexternalhit/i.test(navigator.userAgent) ? lang : browserLang();
    if (wanted !== lang) router.replace(swapLang(path, wanted) + window.location.search + window.location.hash);
    // only on arrival; after that the switch is the only thing that changes it
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLang = useCallback(
    (l: Lang) => {
      try {
        localStorage.setItem("lang", l);
      } catch {}
      if (l !== lang) router.push(swapLang(path, l) + window.location.search + window.location.hash, { scroll: false });
    },
    [lang, path, router],
  );

  return <LangContext.Provider value={{ lang, setLang }}>{children}</LangContext.Provider>;
}

export const useLang = () => useContext(LangContext);

/** Returns a translator: t(text) or t(text, { n: 3 }) fills {n}. */
export function useT() {
  const { lang } = useLang();
  return useCallback(
    (text: L, vars?: Record<string, string | number>) => {
      let out = text[lang];
      if (vars) for (const [k, v] of Object.entries(vars)) out = out.replace(`{${k}}`, String(v));
      return out;
    },
    [lang],
  );
}
