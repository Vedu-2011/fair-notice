import { z } from "zod";
import { CdsCode, IsoDateTime, SchoolYear, Url } from "./common";

export const NoticeKind = z.enum(["annual-parent-rights", "handbook", "uniform-complaint", "other"]);
export const FoundVia = z.enum(["district-page", "school-page", "site-search", "sitemap", "web-search", "hand-check"]);

export const VeraPdfResult = z.object({
  profile: z.string().min(1),
  passed: z.boolean(),
  failedRules: z.number().int().nonnegative(),
});

/** Simple screen-reader checks on one PDF. */
export const PdfCheck = z.object({
  tagged: z.boolean(),
  hasText: z.boolean(),
  langSet: z.boolean(),
  titleSet: z.boolean(),
  pages: z.number().int().positive(),
  verapdf: VeraPdfResult.optional(),
});
export type PdfCheck = z.infer<typeof PdfCheck>;

/** Why a document's PDF checks were not run. "robots": the site's robots.txt asked robots not to download it. */
export const CheckSkipped = z.enum(["robots"]);
export type CheckSkipped = z.infer<typeof CheckSkipped>;

/** Which labels on a notice came from an AI model (code still decides every verdict). */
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

/** Passed the full PDF/UA-1 check (veraPDF). undefined = that check was not run. */
export function passesPdfUa(pdf: PdfCheck): boolean | undefined {
  return pdf.verapdf ? pdf.verapdf.passed : undefined;
}
