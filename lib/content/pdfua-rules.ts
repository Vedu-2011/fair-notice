// Plain words for the PDF/UA rules veraPDF reports most often. Each line restates veraPDF's own rule text
// (public-data/<set>/pdfua-rules.json, "description"); rules not listed here show veraPDF's text as is.
import { z } from "zod";

export const PdfUaRules = z.object({
  tested: z.number().int().nonnegative(),
  mismatchedWithCrawl: z.number().int().nonnegative().optional(),
  rules: z.array(
    z.object({
      rank: z.number().int().positive(),
      rule: z.string().min(1),
      description: z.string().min(1),
      pdfsFailing: z.number().int().nonnegative(),
    }),
  ),
});
export type PdfUaRules = z.infer<typeof PdfUaRules>;

export const PLAIN_RULE: Record<string, string> = {
  "5-1": "The file does not say it follows the PDF/UA standard.",
  "7.1-3": "Some text or pictures are neither tagged nor marked as decoration, so a screen reader may skip them or read them out of order.",
  "7.18.5-2": "Links have no description, so a screen reader cannot say where a link goes.",
  "7.18.1-2": "Links and other clickable parts have no description.",
  "7.1-10": "The file does not ask to show its title, so the file name shows instead.",
  "6.2-1": "The file is not marked as tagged.",
  "7.3-1": "Pictures have no alt text, so a screen reader cannot say what they show.",
  "7.2-34": "The language of the text is not set, so a screen reader may use the wrong voice.",
  "7.21.4.2-2": "A font's list of characters is incomplete (a technical font problem).",
  "7.1-9": "The title is missing from the file's built-in information.",
};

export function plainRule(rule: string, description: string): string {
  return PLAIN_RULE[rule] ?? description;
}
