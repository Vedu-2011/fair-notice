// Pure helpers for the district page: one plain status per file, unique link text, grouping, and the answer-first summary.
import { countsAsAnnualNotice, FOUND_SCHOOL_YEARS, PLAIN_CHECKS, plainChecksPassed, screenReaderReady, type Notice, type PdfCheck } from "@/lib/schema";
import { noticeLanguage } from "./derive";
import { getMessages } from "@/messages";
import type { Locale } from "@/lib/i18n/locale";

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

/** The three plain checks in one sentence: which pass, and what is missing. */
function plainSentence(pdf: PdfCheck, locale: Locale): string {
  const t = getMessages(locale).district.files.status;
  const passed = plainChecksPassed(pdf);
  if (passed === PLAIN_CHECKS.length) return t.plainAll;
  if (passed === 0) return t.plainNone;
  return t.plainSome(passed, PLAIN_CHECKS.filter((k) => !pdf[k]).map((k) => t.missing[k]));
}

/** One plain sentence behind the status word. For an opened PDF it leads with the three plain checks. */
export function statusSentence(n: Notice, locale: Locale = "en"): string {
  const t = getMessages(locale).district.files.status;
  if (n.format === "html") return t.webPage;
  if (!n.pdf) return n.checkSkipped === "robots" ? t.robots : t.couldNotOpen;
  const plain = plainSentence(n.pdf, locale);
  return n.pdf.hasText ? plain : `${t.pictures} ${plain}`;
}

/** The full PDF/UA result as a short second line. null for a file that was not opened as a PDF. */
export function fullTestLine(n: Notice, locale: Locale = "en"): string | null {
  if (!n.pdf) return null;
  const t = getMessages(locale).district.files.status;
  return n.pdf.verapdf ? t.fullTest(n.pdf.verapdf.passed, n.pdf.verapdf.failedRules) : t.fullTestNotRun;
}

/** How many of these files are opened PDFs, and how many of those pass all three plain checks. */
export function plainSummary(list: Notice[]): { pdfs: number; all: number } {
  const pdfs = list.flatMap((n) => (n.pdf ? [n.pdf] : []));
  return { pdfs: pdfs.length, all: pdfs.filter((p) => plainChecksPassed(p) === PLAIN_CHECKS.length).length };
}

const isCurrentYear = (year: string | null) => !!year && (FOUND_SCHOOL_YEARS as readonly string[]).includes(year);

/** Link text that tells two files apart: language, kind, year, and size. */
export function linkText(n: Notice, locale: Locale = "en"): string {
  const m = getMessages(locale);
  const name = noticeLanguage(n);
  return m.district.files.linkText({
    language: name ? m.words.languageInSentence(name) : null,
    kind: m.words.kind[n.kind],
    year: n.schoolYear,
    pages: n.pdf ? n.pdf.pages : null,
    format: n.format,
  });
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
