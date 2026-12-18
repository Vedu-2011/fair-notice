// Why a language is "Can't tell", in one plain line, worked out from the published notices (no new data).
import { countsAsAnnualNotice, FOUND_SCHOOL_YEARS, type Finding, type Notice } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export type CantTellCause = "blocked" | "no-year" | "old-only" | "handbook-without-notice" | "old-copy" | "language-unclear" | "nothing-found" | "crawl-gap";

const isCurrent = (y: string | null) => !!y && (FOUND_SCHOOL_YEARS as readonly string[]).includes(y);
const isNoticeFile = (n: Notice) => n.kind === "annual-parent-rights" || n.kind === "handbook";

/** Starts of the reasons the pipeline writes (public-data/*\/findings.json). */
const OLD_COPY_REASON = "A copy in this language was found";
const LANGUAGE_UNCLEAR_REASON = "A current notice was found whose language could not be read";
const ARABIC_MIXUP_REASON = "A notice in Arabic, Farsi or Urdu was found";
/** Reasons the "Not found online" gate writes when my crawler did not finish reading the site (pipeline/publish/publish.py). */
const CRAWL_GAP_REASONS = [
  "I have no record of how completely",
  "The district's home page could not be opened",
  "My crawler stopped at its page limit",
  "A page about notices or translations was seen but could not be opened",
  "A notice page had almost no text",
  "A file that may be",
];
const ROBOTS_BLOCKED_FILE = /is blocked by the district's robots\.txt/;

/** The most useful single reason. Order: what the parent can act on first. */
export function cantTellCause(finding: Pick<Finding, "reason">, districtNotices: Notice[]): CantTellCause {
  if (finding.reason.startsWith(OLD_COPY_REASON)) return "old-copy";
  if (finding.reason.startsWith(LANGUAGE_UNCLEAR_REASON) || finding.reason.startsWith(ARABIC_MIXUP_REASON)) return "language-unclear";
  if (ROBOTS_BLOCKED_FILE.test(finding.reason)) return "blocked";
  if (CRAWL_GAP_REASONS.some((r) => finding.reason.startsWith(r))) return "crawl-gap";
  const files = districtNotices.filter(isNoticeFile);
  if (files.some((n) => n.checkSkipped === "robots" && isCurrent(n.schoolYear))) return "blocked";
  const opened = files.filter((n) => !n.checkSkipped);
  if (opened.some((n) => isCurrent(n.schoolYear) && !countsAsAnnualNotice(n))) return "handbook-without-notice";
  if (opened.some((n) => n.schoolYear === null)) return "no-year";
  if (files.some((n) => n.checkSkipped === "robots")) return "blocked";
  if (opened.length > 0) return "old-only";
  return "nothing-found";
}

/** One plain sentence: why I can't say, for this language. */
export function cantTellWhy(cause: CantTellCause, language: string, locale: Locale = "en"): string {
  const t = getMessages(locale).district.cantTell;
  switch (cause) {
    case "blocked":
      return t.blocked;
    case "no-year":
      return t.noYear;
    case "old-only":
      return t.oldOnly;
    case "handbook-without-notice":
      return t.handbookWithoutNotice;
    case "old-copy":
      return t.oldCopy(language);
    case "language-unclear":
      return t.languageUnclear;
    case "nothing-found":
      return t.nothingFound;
    case "crawl-gap":
      return t.crawlGap;
  }
}

/** What a parent can do, for any "Can't tell". */
export function cantTellNext(language: string, locale: Locale = "en"): string {
  return getMessages(locale).district.cantTell.next(language);
}

/** "A Arabic copy" -> "An Arabic copy"; "crawler" -> "search tool". For pipeline text shown as is. */
export function tidyReason(text: string): string {
  return text
    .replace(/\b([Aa]) (?!Urdu\b|Ukrain)([AEIOU])/g, "$1n $2")
    .replace(/\bMy crawler\b/g, "My search tool")
    .replace(/\bthe crawler\b/g, "my search tool");
}
