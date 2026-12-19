// All UI words for both site languages. English is the original; Spanish was written with AI help and checked by code
// (same keys, no English left on /es pages). Pages get their words with getMessages(locale).
import type { Locale } from "@/lib/i18n/locale";
import { en } from "./en";
import { es } from "./es";
import type { Messages } from "./types";

export type { Messages } from "./types";

const ALL: Record<Locale, Messages> = { en, es };

export function getMessages(locale: Locale): Messages {
  return ALL[locale];
}
