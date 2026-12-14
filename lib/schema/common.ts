import { z } from "zod";

/** CDS code: 2-digit county + 5-digit district + 7-digit school. Districts end in 0000000. */
export const CdsCode = z.string().regex(/^\d{14}$/, "CDS code must be 14 digits");

/** School year like "2025-26". */
export const SchoolYear = z
  .string()
  .regex(/^\d{4}-\d{2}$/, 'School year must look like "2025-26"')
  .refine((v) => (Number(v.slice(0, 4)) + 1) % 100 === Number(v.slice(5)), "School year must be two years in a row");

export const IsoDateTime = z.iso.datetime({ offset: true });
export const Url = z.url({ protocol: /^https?$/ });

/** Where a number came from: the file name and the school year it describes. */
export const SourceRef = z.object({
  file: z.string().min(1),
  year: SchoolYear,
});
export type SourceRef = z.infer<typeof SourceRef>;

/**
 * CDE counts spoken languages; notices are written. These spoken languages share one written language.
 * Anything not listed is written under its own name. Add pairs here only with a source.
 */
const WRITTEN_LANGUAGE: Record<string, string> = {
  "Spanish; Castilian": "Spanish",
  Mandarin: "Chinese",
  Cantonese: "Chinese",
  "Mandarin (Putonghua)": "Chinese",
  "Mandarin Chinese (Putonghua, Guoyu)": "Chinese",
  "Yue Chinese (Cantonese)": "Chinese",
  "Chinese (Other Chinese languages)": "Chinese",
  "Chinese (Simplified)": "Chinese",
  "Chinese (Traditional)": "Chinese",
  // CDE counts Filipino; notices are written in Tagalog (same pairs as WRITTEN in pipeline/publish/publish.py).
  Filipino: "Tagalog",
  "Filipino (Pilipino or Tagalog)": "Tagalog",
  Pilipino: "Tagalog",
  "Filipino; Pilipino": "Tagalog",
  "Panjabi; Punjabi": "Punjabi",
  "Persian (Farsi)": "Farsi",
  "Pushto; Pashto": "Pashto",
  "Khmer, Central Khmer": "Khmer",
  "Hmong; Mong": "Hmong",
  "Haitian; Haitian Creole": "Haitian Creole",
  "Otomian languages (Mixteco)": "Mixteco",
};

export function writtenLanguage(language: string): string {
  return WRITTEN_LANGUAGE[language.trim()] ?? language.trim();
}
