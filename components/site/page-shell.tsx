import type { Metadata } from "next";
import { Atkinson_Hyperlegible_Next, Source_Serif_4 } from "next/font/google";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SampleBanner } from "@/components/site/sample-banner";
import { getData } from "@/lib/data/load";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import "@/app/globals.css";

// Body: Atkinson Hyperlegible Next, made by the Braille Institute so letters like I, l and 1 never look alike (an accessibility choice).
// Headlines: Source Serif 4, a plain newspaper serif.
// Spanish letters like ñ and á are in the "latin" files. The "latin-ext" files (about 117 KB) only matter for letters such as the
// Vietnamese ones in the request letters, so they are declared a second time with preload off: the browser fetches them only on a page
// that uses one of those letters, instead of downloading them first on every page. Both declarations use the same font name, so the
// browser treats them as one font made of several files.
const sans = Atkinson_Hyperlegible_Next({ variable: "--font-sans", subsets: ["latin"] });
const serif = Source_Serif_4({ variable: "--font-serif", subsets: ["latin"], axes: ["opsz"] });
const sansExtra = Atkinson_Hyperlegible_Next({ variable: "--font-sans-extra", subsets: ["latin-ext"], preload: false, adjustFontFallback: false });
const serifExtra = Source_Serif_4({ variable: "--font-serif-extra", subsets: ["latin-ext"], axes: ["opsz"], preload: false, adjustFontFallback: false });

export function shellMetadata(locale: Locale): Metadata {
  const m = getMessages(locale).common;
  return { title: { default: m.siteName, template: `%s · ${m.siteName}` }, description: m.description };
}

/** The <html> frame for one site language: lang attribute, skip link, header, sample banner, main and footer. */
export function PageShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const { manifest } = getData();
  const m = getMessages(locale).common;
  return (
    <html lang={locale} className={`${sans.variable} ${serif.variable} ${sansExtra.variable} ${serifExtra.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col text-lg leading-relaxed">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-lg focus:font-semibold">
          {m.skipLink}
        </a>
        <SiteHeader locale={locale} />
        {manifest.madeUp ? <SampleBanner locale={locale} /> : null}
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-5 pb-12 pt-8 sm:pt-12 focus:outline-none">
          {children}
        </main>
        <SiteFooter manifest={manifest} locale={locale} />
      </body>
    </html>
  );
}
