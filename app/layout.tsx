import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Archivo, Caveat, Jacquard_24, JetBrains_Mono, Source_Serif_4, VT323 } from "next/font/google";
import { config } from "@/content/site";
import { pages, person, siteName, titleSuffix, verification } from "@/content/seo";
import { SITE } from "@/lib/seo";
import { LangProvider } from "@/lib/i18n";
import { Shell } from "@/components/Shell";
import { Analytics } from "@/components/Analytics";
import { SmoothScroll } from "@/components/SmoothScroll";
import { ScrollRail } from "@/components/ScrollRail";
import { ogImage } from "@/lib/og";
import { READER_SCRIPT } from "@/lib/reader-script";
import "./globals.css";

// Archivo carries the text (its width axis makes the heavy, wide headings),
// Jacquard 24 is the pixel blackletter wordmark, VT323 is for live readouts.
const archivo = Archivo({ subsets: ["latin", "latin-ext"], axes: ["wdth"], display: "swap", variable: "--font-archivo" });
const jacquard = Jacquard_24({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-jacquard" });
const vt323 = VT323({ subsets: ["latin"], weight: "400", display: "swap", variable: "--font-vt323" });
// Caveat is the handwriting of the journal's letters.
const caveat = Caveat({ subsets: ["latin", "latin-ext"], display: "swap", variable: "--font-caveat" });
// Source Serif 4 is the serif a reader can pick for a note (lib/reader.ts); not preloaded, so only that reader downloads it.
const serif = Source_Serif_4({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-serif" });
// JetBrains Mono is the monospace one, loaded the same way.
const mono = JetBrains_Mono({ subsets: ["latin", "latin-ext"], display: "swap", preload: false, variable: "--font-mono" });

// Defaults for every page; each page sets its own title, description, canonical address
// and language links through lib/seo.tsx.
export const metadata: Metadata = {
  // SITE_URL comes from the deploy workflow, so it follows a custom domain on its own
  metadataBase: new URL(process.env.SITE_URL || "https://erickdonado.com"),
  // lets search engines show a big preview image (Google Discover, for example)
  robots: { "max-image-preview": "large" },
  title: { default: siteName, template: `%s${titleSuffix}` },
  description: pages.home.description.en,
  applicationName: siteName,
  authors: [{ name: person.name, url: SITE + "/" }],
  creator: person.name,
  // what shows when the link is shared (the image is drawn by scripts/og.mjs)
  openGraph: {
    type: "website",
    siteName,
    title: siteName,
    description: pages.home.description.en,
    images: ogImage("og/site.png", siteName),
  },
  twitter: { card: "summary_large_image" },
  // the codes from Google Search Console and Bing Webmaster Tools, set in content/seo.ts
  verification: {
    ...(verification.google ? { google: verification.google } : {}),
    ...(verification.bing ? { other: { "msvalidate.01": verification.bing } } : {}),
  },
};

export const viewport: Viewport = { themeColor: "#131312", colorScheme: "dark" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    // data-scroll-behavior: Next jumps straight to the top of a new page despite the notes' smooth scrolling;
    // READER_SCRIPT sets data-theme and data-font on <html> before React does, so they differ on purpose
    <html lang="en" className={`${archivo.variable} ${jacquard.variable} ${vt323.variable} ${caveat.variable} ${serif.variable} ${mono.variable}`} data-scroll-behavior="smooth" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: READER_SCRIPT }} />
      </head>
      <body>
        <LangProvider>
          <Shell>{children}</Shell>
        </LangProvider>
        <SmoothScroll />
        <ScrollRail />
        {config.goatcounter && <Analytics />}
        {config.goatcounter && (
          <Script
            data-goatcounter={`https://${config.goatcounter}.goatcounter.com/count`}
            src="https://gc.zgo.at/count.js"
            strategy="afterInteractive"
          />
        )}
      </body>
    </html>
  );
}
