"use client";

import { usePathname } from "next/navigation";
import { switchPath, type Locale } from "@/lib/i18n/locale";

const CHOICES: { locale: Locale; label: string }[] = [
  { locale: "en", label: "English" },
  { locale: "es", label: "Español" },
];

/**
 * "English / Español": plain links to the same page in the other language. Each name is written in its own language and
 * carries its own lang, so a screen reader says it right. The current one is marked, not linked. Hash and query are kept.
 * `current` is the language the page is written in, not a guess from the address (the 404 page is the same at any address).
 */
export function LanguageSwitch({ label, current }: { label: string; current: Locale }) {
  const pathname = usePathname() ?? "/";
  return (
    <nav aria-label={label} className="text-lg">
      <ul className="flex items-center gap-x-1">
        {CHOICES.map((c, i) => (
          <li key={c.locale} className="flex items-center gap-x-1">
            {i > 0 ? <span aria-hidden="true" className="px-1 text-muted-foreground">/</span> : null}
            {c.locale === current ? (
              <span lang={c.locale} aria-current="page" className="rounded-sm bg-muted px-2 py-0.5 font-semibold">{c.label}</span>
            ) : (
              <a
                href={switchPath(pathname, c.locale)}
                hrefLang={c.locale}
                lang={c.locale}
                onClick={(e) => {
                  // Leave new-tab and new-window clicks to the browser.
                  if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                  // Keep the reader's place (#section) and search when switching.
                  const extra = `${window.location.search}${window.location.hash}`;
                  if (extra) {
                    e.preventDefault();
                    window.location.assign(new URL(`${switchPath(pathname, c.locale)}${extra}`, window.location.origin).href);
                  }
                }}
                className="rounded-sm px-2 py-0.5 font-semibold underline decoration-2 underline-offset-4 hover:text-primary"
              >
                {c.label}
              </a>
            )}
          </li>
        ))}
      </ul>
    </nav>
  );
}
