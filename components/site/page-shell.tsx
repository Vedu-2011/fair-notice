import type { Metadata } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site/site-header";
import { SiteFooter } from "@/components/site/site-footer";
import { SampleBanner } from "@/components/site/sample-banner";
import { getData } from "@/lib/data/load";
import type { Locale } from "@/lib/i18n/locale";
import { SITE_URL } from "@/lib/site";
import { getMessages } from "@/messages";
import "@/app/globals.css";

// Body: Atkinson Hyperlegible Next, made by the Braille Institute so letters like I, l and 1 never look alike (an accessibility choice).
// Headlines: Source Serif 4, a plain newspaper serif.
// Privacy: only the two "latin" files are here (Spanish letters like ñ and á are in them), and every page loads both. With the
// other alphabets as separate files, the browser asked for one the moment its letters appeared, so typing in the search box or
// picking a letter's language told the host which alphabet. Other alphabets now use the device's own fonts.
const sans = localFont({
  src: "../../assets/fonts/web/atkinson-hyperlegible-next-latin.woff2",
  weight: "200 800",
  variable: "--font-sans",
  fallback: ["sans-serif"],
  adjustFontFallback: false,
});
const serif = localFont({
  src: "../../assets/fonts/web/source-serif-4-latin.woff2",
  weight: "200 900",
  variable: "--font-serif",
  adjustFontFallback: "Times New Roman",
});

export function shellMetadata(locale: Locale): Metadata {
  const m = getMessages(locale).common;
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: m.siteName, template: `%s · ${m.siteName}` },
    description: m.description,
    // Next fills in each page's own title and description; "./" is the page's own address.
    openGraph: { type: "website", siteName: m.siteName, locale: locale === "es" ? "es_US" : "en_US", url: "./" },
  };
}

/** The <html> frame for one site language: lang attribute, skip link, header, sample banner, main and footer. */
export function PageShell({ locale, children }: { locale: Locale; children: React.ReactNode }) {
  const { manifest } = getData();
  const m = getMessages(locale).common;
  return (
    <html lang={locale} className={`${sans.variable} ${serif.variable} h-full antialiased`}>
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
