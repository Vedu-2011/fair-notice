import Link from "next/link";
import { FONT_CLASSES } from "@/components/site/page-shell";
import { GUIDES, GUIDE_CODES, GUIDE_EN, type GuideCode } from "@/lib/content/parent-guides";
import "@/app/globals.css";

const CHOICES: { href: string; lang: string; label: string }[] = [
  { href: "/parents", lang: "en", label: "English" },
  { href: "/es", lang: "es", label: "Español" },
  ...GUIDE_CODES.map((c) => ({ href: `/${c}`, lang: GUIDES[c].htmlLang, label: GUIDES[c].nameNative })),
];

/** The <html> frame for a translated parent guide (/zh, /vi, /hy): own lang attribute, skip link, small header, one footer line. */
export function GuideShell({ code, children }: { code: GuideCode; children: React.ReactNode }) {
  const g = GUIDES[code];
  return (
    <html lang={g.htmlLang} className={FONT_CLASSES}>
      <body className="flex min-h-full flex-col text-lg leading-relaxed">
        <a href="#main" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-card focus:px-4 focus:py-2 focus:text-lg focus:font-semibold">
          {g.text.skipLink}
        </a>
        <header className="bg-background">
          <div className="mx-auto flex max-w-5xl flex-wrap items-end gap-x-8 gap-y-3 px-5 pb-4 pt-5">
            <Link href="/" lang="en" className="block font-serif text-[1.625rem] font-bold leading-none tracking-tight no-underline hover:underline sm:text-3xl">
              Fair Notice
            </Link>
            <nav aria-label="Languages" className="sm:ml-auto">
              <ul className="flex flex-wrap items-center gap-x-4 gap-y-1">
                {CHOICES.map((c) =>
                  c.lang === g.htmlLang ? (
                    <li key={c.href}><span lang={c.lang} aria-current="page" className="rounded-sm bg-muted px-2 py-0.5 font-semibold">{c.label}</span></li>
                  ) : (
                    <li key={c.href}><a href={c.href} hrefLang={c.lang} lang={c.lang} className="underline decoration-2 underline-offset-4 hover:text-primary">{c.label}</a></li>
                  ),
                )}
              </ul>
            </nav>
          </div>
          <div aria-hidden="true" className="mx-auto h-1 max-w-5xl bg-foreground/85 px-5 [background-clip:content-box]" />
        </header>
        <main id="main" tabIndex={-1} className="mx-auto w-full max-w-5xl flex-1 px-5 pb-12 pt-8 sm:pt-12 focus:outline-none">
          {children}
        </main>
        <footer className="mt-20 bg-secondary">
          <div className="mx-auto max-w-5xl px-5 py-8 text-lg">
            <p className="max-w-[65ch] font-serif text-xl font-semibold">{g.text.notTheWholeStory}</p>
            <p className="mt-3"><a href="/parents" lang="en" className="text-primary underline">{GUIDE_EN.englishGuide}</a></p>
          </div>
        </footer>
      </body>
    </html>
  );
}
