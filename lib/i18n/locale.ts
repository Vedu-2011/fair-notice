// The site's two languages. English lives at /, Spanish at /es. Pure helpers: safe on the server and in the browser.
import type { Metadata } from "next";

export const LOCALES = ["en", "es"] as const;
export type Locale = (typeof LOCALES)[number];

const PREFIX: Record<Locale, string> = { en: "", es: "/es" };

/** A site path in one language: ("es", "/method") -> "/es/method"; ("es", "/") -> "/es". Hash and query are kept. */
export function localePath(locale: Locale, path: string): string {
  const prefix = PREFIX[locale];
  if (!prefix) return path;
  if (path === "/") return prefix;
  if (path.startsWith("/#") || path.startsWith("/?")) return `${prefix}${path.slice(1)}`;
  return `${prefix}${path}`;
}

/** Which language a pathname is in. */
export function localeOf(pathname: string): Locale {
  return pathname === "/es" || pathname.startsWith("/es/") ? "es" : "en";
}

/** The English path behind any pathname: "/es/method" -> "/method", "/es" -> "/". */
export function basePath(pathname: string): string {
  if (localeOf(pathname) === "en") return pathname || "/";
  const rest = pathname.slice(PREFIX.es.length);
  return rest === "" ? "/" : rest;
}

/** The same page in the other language. */
export function switchPath(pathname: string, to: Locale): string {
  return localePath(to, basePath(pathname));
}

/** <link rel="canonical"> and hreflang alternates for one page, given its English path. */
export function alternatesFor(locale: Locale, path: string): NonNullable<Metadata["alternates"]> {
  return {
    canonical: localePath(locale, path),
    languages: { en: localePath("en", path), es: localePath("es", path), "x-default": localePath("en", path) },
  };
}
