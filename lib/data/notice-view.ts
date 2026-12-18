// Pure helpers for the district page: one plain status per file, unique link text, grouping, and the answer-first summary.
import { countsAsAnnualNotice, FOUND_SCHOOL_YEARS, screenReaderReady, type Notice } from "@/lib/schema";
import { KIND_LABEL } from "@/lib/content/notice-labels";
import { noticeLanguage } from "./derive";
import { getMessages } from "@/messages";

export type AccessStatus = "readable" | "partly" | "not-readable" | "not-checked" | "web-page";

export const NO_LANGUAGE = "Language not identified";

/** One word for how a screen reader copes with a file. */
export function accessStatus(n: Notice): AccessStatus {
  if (n.format === "html") return "web-page";
  if (!n.pdf) return "not-checked";
  if (n.pdf.verapdf?.passed) return "readable";
  return screenReaderReady(n.pdf) ? "partly" : "not-readable";
}

/** English status words. Both languages live in messages/<lang>/words.ts. */
export const STATUS_WORD: Record<AccessStatus, string> = getMessages("en").words.access;

/** One plain sentence behind the status word. */
export function statusSentence(n: Notice): string {
  switch (accessStatus(n)) {
    case "readable":
      return "A screen reader can read it in order, and it passes the full accessibility test (PDF/UA).";
    case "partly": {
      if (!n.pdf?.verapdf) return "A screen reader can read it in order. I did not run the full accessibility test (PDF/UA) on this file.";
      const failed = n.pdf?.verapdf?.failedRules;
      return `A screen reader can read it in order, but it does not pass the full accessibility test (PDF/UA)${failed ? `: ${failed} ${failed === 1 ? "rule" : "rules"} broken` : ""}.`;
    }
    case "not-readable":
      return n.pdf && !n.pdf.hasText
        ? "The pages are pictures, so a screen reader has no words to read."
        : "It has no tags, so a screen reader has to guess the reading order.";
    case "not-checked":
      return n.checkSkipped === "robots"
        ? "Not opened: the website asked automated tools not to download this file, so I did not."
        : "This PDF could not be opened, so I could not check it.";
    case "web-page":
      return "This is a web page, so the PDF checks do not apply.";
  }
}

const isCurrentYear = (year: string | null) => !!year && (FOUND_SCHOOL_YEARS as readonly string[]).includes(year);

/** Link text that tells two files apart: language, kind, year, and size. */
export function linkText(n: Notice): string {
  const kind = KIND_LABEL[n.kind];
  const language = noticeLanguage(n) ?? NO_LANGUAGE;
  const year = n.schoolYear ?? "year not shown";
  const size = n.pdf ? `PDF, ${n.pdf.pages} ${n.pdf.pages === 1 ? "page" : "pages"}` : n.format === "pdf" ? "PDF" : "web page";
  return `${language} ${kind}, ${year} (${size})`;
}

/** The same URL listed twice is one file: keep the row that has PDF checks. */
export function dedupeByUrl(list: Notice[]): Notice[] {
  const best = new Map<string, Notice>();
  for (const n of list) {
    const prev = best.get(n.url);
    if (!prev || (!prev.pdf && n.pdf) || (!!prev.pdf === !!n.pdf && n.id < prev.id)) best.set(n.url, n);
  }
  return [...best.values()];
}

const KIND_RANK: Record<Notice["kind"], number> = { "annual-parent-rights": 0, handbook: 1, "uniform-complaint": 2, other: 3 };

/** Newest year first, undated last; then kind, language, id. */
function compareFiles(a: Notice, b: Notice): number {
  return (
    (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "") ||
    KIND_RANK[a.kind] - KIND_RANK[b.kind] ||
    (noticeLanguage(a) ?? NO_LANGUAGE).localeCompare(noticeLanguage(b) ?? NO_LANGUAGE) ||
    a.id.localeCompare(b.id)
  );
}

export type NoticeGroups = {
  /** The yearly parent rights notice for a counted school year: what a parent needs first. */
  current: Notice[];
  /** Handbooks, complaint procedures, other documents and older or undated files. */
  more: Notice[];
};

export function groupNotices(list: Notice[]): NoticeGroups {
  const files = dedupeByUrl(list).sort(compareFiles);
  const isCurrent = (n: Notice) => n.kind === "annual-parent-rights" && isCurrentYear(n.schoolYear);
  return { current: files.filter(isCurrent), more: files.filter((n) => !isCurrent(n)) };
}

export type AnswerRow = { language: string; notice: Notice; status: AccessStatus };

export type DistrictAnswer = {
  /** Newest counted notice per language. */
  rows: AnswerRow[];
  /** Counted-year parent rights files that were never opened because of robots.txt. */
  notOpened: number;
};

const STATUS_RANK: Record<AccessStatus, number> = { readable: 0, partly: 1, "web-page": 2, "not-readable": 3, "not-checked": 4 };

/** What a parent most wants to know first, from the same rule the home page counts with (countsAsAnnualNotice). */
export function districtAnswer(list: Notice[]): DistrictAnswer {
  const files = dedupeByUrl(list);
  const byLanguage = new Map<string, Notice>();
  for (const n of files.filter(countsAsAnnualNotice).sort(compareFiles)) {
    const language = noticeLanguage(n) ?? NO_LANGUAGE;
    const prev = byLanguage.get(language);
    const better =
      !prev ||
      (n.schoolYear === prev.schoolYear && KIND_RANK[n.kind] === KIND_RANK[prev.kind] && STATUS_RANK[accessStatus(n)] < STATUS_RANK[accessStatus(prev)]);
    if (better) byLanguage.set(language, n);
  }
  const rows = [...byLanguage.entries()]
    .map(([language, notice]): AnswerRow => ({ language, notice, status: accessStatus(notice) }))
    .sort((a, b) => (a.language === "English" ? -1 : b.language === "English" ? 1 : a.language.localeCompare(b.language)));
  const notOpened = files.filter((n) => n.checkSkipped === "robots" && (n.kind === "annual-parent-rights" || n.kind === "handbook") && isCurrentYear(n.schoolYear)).length;
  return { rows, notOpened };
}
