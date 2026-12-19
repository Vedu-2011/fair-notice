// What the /research charts draw. Counted from the published rows (findings + CDE language rows), never typed.
// The tests tie every total to the manifest, so a chart can never drift from the published numbers.
import { writtenLanguage, type DataSet, type Verdict } from "@/lib/schema";
import { languageTables } from "@/lib/data/languages";

/** Languages drawn one by one in the verdicts chart; every other language is added up in one row. */
export const TOP_LANGUAGES = 8;

export type VerdictSplit = { found: number; notFound: number; cantTell: number };

export type LanguageVerdictRow = VerdictSplit & {
  /** Written language, or null for the "all other languages" row. */
  language: string | null;
  /** District-and-language pairs (the sum of the three verdicts). */
  pairs: number;
  /** How many languages the row adds up (1 for a named language). */
  languageCount: number;
};

export type LanguageVerdictChart = {
  rows: LanguageVerdictRow[];
  totals: VerdictSplit & { pairs: number };
};

const split = (c: Record<Verdict, number>): VerdictSplit => ({ found: c.Found, notFound: c["Not found online"], cantTell: c["Can't tell"] });
const sum = (a: VerdictSplit, b: VerdictSplit): VerdictSplit => ({ found: a.found + b.found, notFound: a.notFound + b.notFound, cantTell: a.cantTell + b.cantTell });
const count = (s: VerdictSplit) => s.found + s.notFound + s.cantTell;

/** Verdicts for the most common languages, then one row for the rest. null while CDE language data is pending. */
export function languageVerdictChart(data: DataSet, top: number = TOP_LANGUAGES): LanguageVerdictChart | null {
  const tables = languageTables(data);
  if (!tables) return null;
  const all = tables.languages.map((r) => ({ language: r.language as string | null, ...split(r.counts), languageCount: 1 }));
  const ranked = [...all].sort((a, b) => count(b) - count(a) || (a.language ?? "").localeCompare(b.language ?? "", "en"));
  const named = ranked.slice(0, top);
  const rest = ranked.slice(top);
  const otherSplit = rest.reduce<VerdictSplit>((s, r) => sum(s, r), { found: 0, notFound: 0, cantTell: 0 });
  const rows = [...named, ...(rest.length ? [{ language: null, ...otherSplit, languageCount: rest.length }] : [])].map((r) => ({ ...r, pairs: count(r) }));
  const totals = all.reduce<VerdictSplit>((s, r) => sum(s, r), { found: 0, notFound: 0, cantTell: 0 });
  return { rows, totals: { ...totals, pairs: count(totals) } };
}

export type StudentsRow = {
  /** Written language. */
  language: string;
  /** District-and-language pairs with the verdict "Not found online". */
  pairs: number;
  /** Students who speak it (English learners + fluent former learners) at the schools at or over 15% in those pairs. */
  students: number;
};

export type StudentsChart = { rows: StudentsRow[]; totalStudents: number; totalPairs: number };

/**
 * Students at schools where the yearly notice was "Not found online", by language, most students first.
 * The same pair rule as the /languages page: a district-and-language pair counts every school of the district at or over 15%.
 */
export function studentsNotFoundChart(data: DataSet): StudentsChart | null {
  if (data.manifest.languageData === "pending") return null;
  const districts = new Set(data.districts.map((d) => d.cds));
  const notFound = new Set(data.findings.filter((f) => f.verdict === "Not found online").map((f) => `${f.districtCds}|${writtenLanguage(f.language)}`));
  const byLanguage = new Map<string, { pairs: Set<string>; students: number }>();
  for (const n of data.languageNeeds) {
    if (n.level !== "school" || !n.meetsThreshold || !districts.has(n.districtCds)) continue;
    const language = writtenLanguage(n.language);
    const pair = `${n.districtCds}|${language}`;
    if (!notFound.has(pair)) continue;
    const row = byLanguage.get(language) ?? { pairs: new Set<string>(), students: 0 };
    byLanguage.set(language, { pairs: new Set([...row.pairs, pair]), students: row.students + n.el + n.fep });
  }
  const rows = [...byLanguage.entries()]
    .map(([language, r]) => ({ language, pairs: r.pairs.size, students: r.students }))
    .sort((a, b) => b.students - a.students || a.language.localeCompare(b.language, "en"));
  return { rows, totalStudents: rows.reduce((n, r) => n + r.students, 0), totalPairs: rows.reduce((n, r) => n + r.pairs, 0) };
}
