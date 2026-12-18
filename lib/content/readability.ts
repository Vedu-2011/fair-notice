// Plain words for a document's reading level. No judgment words: it says what was measured, not who is to blame.
import type { Notice } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

/**
 * One sentence, or null when nothing was measured. Other languages show the page count only.
 * English: Flesch-Kincaid grade. Spanish: the Fernández-Huerta score as a number out of 100 (it is not a grade).
 * The words (and the college-level cut-offs) live in messages/<lang>/district.tsx.
 */
export function readingLine(n: Pick<Notice, "readability">, locale: Locale = "en"): string | null {
  const r = n.readability;
  if (!r) return null;
  const score = r.fkGrade === null && r.fhScore !== null && r.fhScore !== undefined ? Math.round(Math.min(100, Math.max(0, r.fhScore))) : null;
  return getMessages(locale).district.reading({
    pages: r.pages,
    grade: r.fkGrade,
    score,
    longPct: r.longSentencePct !== null ? Math.round(r.longSentencePct) : null,
  });
}
