import type { Locale } from "@/lib/i18n/locale";

const TZ = "America/Los_Angeles";
/** Intl locale per site language. es-US keeps US-style digits (1,234.5), which is what Spanish-speaking families in California see on school mail. */
const INTL: Record<Locale, string> = { en: "en-US", es: "es-US" };

export function formatDate(iso: string, locale: Locale = "en"): string {
  return new Intl.DateTimeFormat(INTL[locale], { timeZone: TZ, month: "long", day: "numeric", year: "numeric" }).format(new Date(iso));
}

export function formatNumber(n: number, locale: Locale = "en"): string {
  return new Intl.NumberFormat(INTL[locale]).format(n);
}

export function formatPercent(n: number): string {
  return `${n.toFixed(1)}%`;
}

export function plural(n: number, one: string, many: string, locale: Locale = "en"): string {
  return `${formatNumber(n, locale)} ${n === 1 ? one : many}`;
}

/** A number with a fixed count of decimals in the site language (0.614 → "0.61"). */
export function formatDecimal(n: number, digits: number, locale: Locale = "en"): string {
  return new Intl.NumberFormat(INTL[locale], { minimumFractionDigits: digits, maximumFractionDigits: digits }).format(n);
}
