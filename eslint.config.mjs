import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

// Next.js's recommended rules (React, hooks, accessibility, Core Web Vitals) plus its TypeScript ones.
export default defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // The pages are static HTML: anything only the browser knows (saved progress, the time,
      // what's on the page) is read in an effect after hydration, so the first render matches
      // the HTML that was sent.
      "react-hooks/set-state-in-effect": "off",
      // A static export with images.unoptimized: next/image would add nothing.
      "@next/next/no-img-element": "off",
    },
  },
  globalIgnores([".next/**", "out/**", "public/**", "next-env.d.ts"]),
]);
