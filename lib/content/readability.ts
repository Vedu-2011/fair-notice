// Plain words for a document's reading level. No judgment words: it says what was measured, not who is to blame.
import type { Notice } from "@/lib/schema";
import { plural } from "./format";

/** Above US grade 12 is college-level text by definition of the grade scale. */
const COLLEGE_AFTER_GRADE = 12;
/** Past this the formula is measuring forms and tables with no sentence breaks, not prose: the number means nothing, so it is not shown. */
const NO_NUMBER_AFTER_GRADE = 20;

function gradeWords(grade: number): string {
  const g = Math.round(grade);
  if (g > NO_NUMBER_AFTER_GRADE) return "reads at college level";
  if (g > COLLEGE_AFTER_GRADE) return `reads at college level (about grade ${g})`;
  if (g < 1) return "reads at about grade 1";
  return `reads at about grade ${g}`;
}

/**
 * One sentence, or null when nothing was measured. Other languages show the page count only.
 * English: Flesch-Kincaid grade. Spanish: the Fernández-Huerta score as a number out of 100 (it is not a grade).
 */
export function readingLine(n: Pick<Notice, "readability">): string | null {
  const r = n.readability;
  if (!r) return null;
  const pages = r.pages > 0 ? plural(r.pages, "page", "pages") : null;
  const parts: string[] = [];
  if (r.fkGrade !== null) parts.push(gradeWords(r.fkGrade));
  else if (r.fhScore !== null && r.fhScore !== undefined) {
    parts.push(`has a Spanish reading ease score of ${Math.round(Math.min(100, Math.max(0, r.fhScore)))} out of 100 (higher is easier)`);
  }
  if (parts.length === 0) return pages ? `${pages.charAt(0).toUpperCase()}${pages.slice(1)}.` : null;
  const sentence = `${pages ? `${pages}, ` : "It "}${parts.join(", ")}.`;
  const long = r.longSentencePct !== null ? ` ${Math.round(r.longSentencePct)}% of its sentences are longer than 25 words.` : "";
  return sentence.charAt(0).toUpperCase() + sentence.slice(1) + long;
}
