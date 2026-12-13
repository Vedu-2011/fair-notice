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

export const Notice = z.object({
  id: z.string().min(1),
  districtCds: CdsCode,
  kind: NoticeKind,
  languageClaimed: z.string().min(1).nullable(),
  languageDetected: z.string().min(1).nullable(),
  schoolYear: SchoolYear.nullable(),
  url: Url,
  foundVia: FoundVia,
  checkedAt: IsoDateTime,
  /** null when the notice is a web page, not a PDF, or the PDF could not be opened. */
  pdf: PdfCheck.nullable(),
});
export type Notice = z.infer<typeof Notice>;

/** A screen reader can read a PDF only if it has real text and tags. */
export function screenReaderReady(pdf: PdfCheck): boolean {
  return pdf.tagged && pdf.hasText;
}
