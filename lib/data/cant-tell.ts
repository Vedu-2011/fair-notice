// Why a language is "Can't tell", in one plain line, worked out from the published notices (no new data).
import { countsAsAnnualNotice, FOUND_SCHOOL_YEARS, type Finding, type Notice } from "@/lib/schema";

export type CantTellCause = "blocked" | "no-year" | "old-only" | "handbook-without-notice" | "old-copy" | "language-unclear" | "nothing-found";

const isCurrent = (y: string | null) => !!y && (FOUND_SCHOOL_YEARS as readonly string[]).includes(y);
const isNoticeFile = (n: Notice) => n.kind === "annual-parent-rights" || n.kind === "handbook";

/** Starts of the reasons the pipeline writes (public-data/*\/findings.json). */
const OLD_COPY_REASON = "A copy in this language was found";
const LANGUAGE_UNCLEAR_REASON = "A current notice was found whose language could not be read";

/** The most useful single reason. Order: what the parent can act on first. */
export function cantTellCause(finding: Pick<Finding, "reason">, districtNotices: Notice[]): CantTellCause {
  if (finding.reason.startsWith(OLD_COPY_REASON)) return "old-copy";
  if (finding.reason.startsWith(LANGUAGE_UNCLEAR_REASON)) return "language-unclear";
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
export function cantTellWhy(cause: CantTellCause, language: string): string {
  switch (cause) {
    case "blocked":
      return "The district's website asked automated tools not to download its notice files, so I could not open them to check.";
    case "no-year":
      return "I found notice files on the website, but none shows a school year, so I can't tell if any is this year's.";
    case "old-only":
      return "I only found notices from older school years on the website.";
    case "handbook-without-notice":
      return "I found a handbook for this school year, but it does not include the yearly parent rights notice.";
    case "old-copy":
      return `I found a ${language} copy, but it is from an older school year or shows no year, so it does not count.`;
    case "language-unclear":
      return "I found this year's notice, but could not tell which language it is in.";
    case "nothing-found":
      return "I could not find the yearly notice anywhere on the website. It may be on a page my search tool could not reach.";
  }
}

/** What a parent can do, for any "Can't tell". */
export function cantTellNext(language: string): string {
  return `Ask the school office for this year's notice in ${language}. The request below is ready to copy.`;
}

/** "A Arabic copy" -> "An Arabic copy"; "crawler" -> "search tool". For pipeline text shown as is. */
export function tidyReason(text: string): string {
  return text
    .replace(/\bA (?!Urdu\b|Ukrain)([AEIOU])/g, "An $1")
    .replace(/\bMy crawler\b/g, "My search tool")
    .replace(/\bthe crawler\b/g, "my search tool");
}
