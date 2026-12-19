import { z } from "zod";
import { CdsCode, IsoDateTime, SchoolYear, Url } from "./common";

export const NoticeKind = z.enum(["annual-parent-rights", "handbook", "uniform-complaint", "other"]);
export const FoundVia = z.enum(["district-page", "school-page", "site-search", "sitemap", "web-search", "hand-check"]);

export const VeraPdfResult = z.object({
  profile: z.string().min(1),
  passed: z.boolean(),
  failedRules: z.number().int().nonnegative(),
});

/**
 * How the pictures in a PDF are described for a screen reader. Only the tag tree can hold alt text.
 * no-pictures: no Figure tags and no images on the pages · all / some / none: share of Figure tags that have alt text ·
 * pictures-untagged: images on the pages but no Figure tag for them (no tag tree, or the images are marked decorative).
 */
export const ALT_STATUSES = ["no-pictures", "all", "some", "none", "pictures-untagged"] as const;
export const AltStatus = z.enum(ALT_STATUSES);
export type AltStatus = z.infer<typeof AltStatus>;

/** Key PDF features read from the file (expert advice, Dec 17-18). Counts come from the tag tree; see docs/PDF-FEATURES.md. */
export const PdfFeatures = z.object({
  /** Language code the file declares (for example "en"). null = none set. */
  lang: z.string().min(1).nullable(),
  /** Share of sampled pages (up to 8) that hold real text. null = could not be measured. */
  textPagesPct: z.number().int().min(0).max(100).nullable(),
  alt: z.object({
    status: AltStatus,
    figures: z.number().int().nonnegative(),
    figuresWithAlt: z.number().int().nonnegative(),
    /** Images drawn on the first 60 pages. null = could not be counted. */
    images: z.number().int().nonnegative().nullable(),
  }),
  structure: z.object({
    elements: z.number().int().nonnegative(),
    headings: z.number().int().nonnegative(),
    paragraphs: z.number().int().nonnegative(),
    lists: z.number().int().nonnegative(),
    tables: z.number().int().nonnegative(),
    tableHeaders: z.number().int().nonnegative(),
    links: z.number().int().nonnegative(),
    /** true = the tag tree was cut off at 200,000 tags, so counts are a minimum. */
    truncated: z.boolean().optional(),
  }),
});
export type PdfFeatures = z.infer<typeof PdfFeatures>;

/** Simple screen-reader checks on one PDF. */
export const PdfCheck = z.object({
  tagged: z.boolean(),
  hasText: z.boolean(),
  langSet: z.boolean(),
  titleSet: z.boolean(),
  pages: z.number().int().positive(),
  verapdf: VeraPdfResult.optional(),
  /** Key features (alt text, tag counts). Missing = not read for this file. */
  features: PdfFeatures.optional(),
});
export type PdfCheck = z.infer<typeof PdfCheck>;

/** Why a document's PDF checks were not run. "robots": the site's robots.txt asked robots not to download it. */
export const CheckSkipped = z.enum(["robots"]);
export type CheckSkipped = z.infer<typeof CheckSkipped>;

/**
 * How hard the document is to read, measured from the PDF text (no new fetches).
 * fkGrade: English only (Flesch-Kincaid US grade). fhScore: Spanish only (Fernandez-Huerta, higher = easier).
 * longSentencePct: share of sentences over 25 words (English, Spanish). null = not measurable; `method` says why.
 */
export const Readability = z.object({
  pages: z.number().int().nonnegative(),
  words: z.number().int().nonnegative(),
  fkGrade: z.number().nullable(),
  longSentencePct: z.number().min(0).max(100).nullable(),
  fhScore: z.number().nullable().optional(),
  method: z.string().min(1),
});
export type Readability = z.infer<typeof Readability>;

/** Which labels on a notice came from an AI model (code applies the rules; see aiDependent on findings). */
export const AI_FIELDS = ["kind", "language", "schoolYear", "containsNotice"] as const;
export const AiUsed = z.object({
  model: z.string().min(1),
  fields: z.array(z.enum(AI_FIELDS)).min(1),
});
export type AiUsed = z.infer<typeof AiUsed>;

/** School years whose annual notice counts as "Found" (planner, Dec 13, 2026). */
export const FOUND_SCHOOL_YEARS = ["2026-27", "2025-26"] as const;

export const Notice = z.object({
  id: z.string().min(1),
  districtCds: CdsCode,
  kind: NoticeKind,
  languageClaimed: z.string().min(1).nullable(),
  languageDetected: z.string().min(1).nullable(),
  schoolYear: SchoolYear.nullable(),
  url: Url,
  /** "pdf" or a web page ("html"). */
  format: z.enum(["pdf", "html"]),
  foundVia: FoundVia,
  checkedAt: IsoDateTime,
  /** PDF checks. null for a web page, or for a PDF that could not be opened. */
  pdf: PdfCheck.nullable(),
  /** Set when the PDF was deliberately not downloaded (pdf is then null). */
  checkSkipped: CheckSkipped.nullable().optional(),
  /** For a handbook: does it contain the annual parent rights notice? null = not known. */
  containsNotice: z.boolean().nullable().optional(),
  /** null or missing = no AI label used. */
  aiUsed: AiUsed.nullable().optional(),
  /** Reading difficulty. Missing = not measured (web page, or a file we did not open). */
  readability: Readability.nullable().optional(),
})
  .refine((n) => n.format === "pdf" || n.pdf === null, { path: ["pdf"], message: "a web page has no PDF checks" })
  .refine((n) => !n.checkSkipped || n.pdf === null, { path: ["pdf"], message: "a skipped document has no PDF checks" });
export type Notice = z.infer<typeof Notice>;

/**
 * Can this notice stand for "the annual notice is posted"? Annual notice, or a handbook not known to lack it,
 * for a counted year. A document skipped for robots.txt was never opened, so it never counts.
 */
export function countsAsAnnualNotice(n: Pick<Notice, "kind" | "schoolYear" | "containsNotice" | "checkSkipped">): boolean {
  if (n.checkSkipped) return false;
  const kindOk = n.kind === "annual-parent-rights" || (n.kind === "handbook" && n.containsNotice !== false);
  return kindOk && !!n.schoolYear && (FOUND_SCHOOL_YEARS as readonly string[]).includes(n.schoolYear);
}

/** A screen reader can read a PDF only if it has real text and tags. */
export function screenReaderReady(pdf: PdfCheck): boolean {
  return pdf.tagged && pdf.hasText;
}

/** The three plain checks a parent can follow, in the order the site shows them. */
export const PLAIN_CHECKS = ["tagged", "titleSet", "langSet"] as const;
export type PlainCheck = (typeof PLAIN_CHECKS)[number];

/** How many of the three plain checks (tags for reading order, a title, a language set) a PDF passes. */
export function plainChecksPassed(pdf: Pick<PdfCheck, PlainCheck>): number {
  return PLAIN_CHECKS.filter((k) => pdf[k]).length;
}

/** Passed the full PDF/UA-1 check (veraPDF). undefined = that check was not run. */
export function passesPdfUa(pdf: PdfCheck): boolean | undefined {
  return pdf.verapdf ? pdf.verapdf.passed : undefined;
}

/**
 * Can this notice stand for "Found (link only)"? A link on the district's own page names the language and a counted
 * year, but the file itself was not read: skipped for robots.txt, or a web page. An opened file with a language I
 * detected never lands here (it counts through countsAsAnnualNotice instead).
 */
export function countsAsLinkOnlyNotice(
  n: Pick<Notice, "kind" | "schoolYear" | "checkSkipped" | "format" | "foundVia" | "languageClaimed" | "languageDetected">,
): boolean {
  const kindOk = n.kind === "annual-parent-rights" || n.kind === "handbook";
  const yearOk = !!n.schoolYear && (FOUND_SCHOOL_YEARS as readonly string[]).includes(n.schoolYear);
  const unread = !!n.checkSkipped || n.format === "html";
  return kindOk && yearOk && unread && n.foundVia === "district-page" && !!n.languageClaimed && !n.languageDetected;
}
