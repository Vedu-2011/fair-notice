import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Noto_Serif_Display } from "next/font/google";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SampleBanner } from "@/components/site/sample-banner";
import { Motion } from "@/components/motion/motion-provider";
import { getData } from "@/lib/data/load";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import "@/app/globals.css";

// Body: Atkinson Hyperlegible Next, made by the Braille Institute so letters like I, l and 1 never look alike (an accessibility choice).
// Headlines, the name and the big counts: Noto Serif Display, the high-contrast heading face of a printed official notice
// (docs/DESIGN-DIRECTION.md). Variable weight, so 800 display headings sit against 400 body text.
// Spanish letters like ñ and á are in the "latin" files, so only those are preloaded. next/font still writes a rule for every other
// alphabet (latin-ext, Vietnamese, Cyrillic, Greek) and the browser fetches one only on a page that uses its letters. Declaring the
// font a second time to "turn off" preloading made the browser download the same files twice, so there is one declaration.
const sans = Atkinson_Hyperlegible_Next({ variable: "--font-sans", subsets: ["latin"] });
const display = Noto_Serif_Display({ variable: "--font-display", subsets: ["latin"] });

/** The font classes every <html> frame uses (also the parent guides' frame). */
export const FONT_CLASSES = `${sans.variable} ${display.variable} h-full antialiased`;

export function shellMetadata(locale: Locale): Metadata {
  const m = getMessages(locale).common;
  return { title: { default: m.siteName, template: `%s · ${m.siteName}` }, description: m.description };
}

/** Runs before first paint: marks the page as "motion allowed" so headings that will rise can start hidden (no flash).
 *  With reduced motion the class is never added and everything shows in its final state. */
const MOTION_FLAG = `if(!matchMedia("(prefers-reduced-motion: reduce)").matches)document.documentElement.classList.add("motion-ok")`;

/** The <html> frame for one site language: lang attribute, skip link, header, sample banner, main and footer. */
export function PageShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const { manifest } = getData();
  const m = getMessages(locale).common;
  return (
    <html lang={locale} className={FONT_CLASSES} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: MOTION_FLAG }} />
      </head>
      <body className="flex min-h-full flex-col text-lg leading-relaxed">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-lg focus:font-semibold">
          {m.skipLink}
        </a>
        <SiteHeader locale={locale} />
        {manifest.madeUp ? <SampleBanner locale={locale} /> : null}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-6xl flex-1 px-5 pb-12 pt-8 sm:pt-12 focus:outline-none">
          {children}
        </main>
        <SiteFooter manifest={manifest} locale={locale} />
        {/* Warm hallway light around the screen edges (house style). Pure decoration, never over text contrast. */}
        <div aria-hidden="true" className="edge-glow" />
        <Motion locale={locale} />
      </body>
    </html>
  );
}
