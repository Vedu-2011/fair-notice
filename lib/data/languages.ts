// Statewide "by language" and "by county" counts for /languages. Counted from the published rows in one pass.
import { VERDICTS, writtenLanguage, type DataSet, type District, type EvidenceBasis, type Verdict } from "@/lib/schema";

export type VerdictCounts = Record<Verdict, number> & { notChecked: number };

export type LanguageDistrict = { district: District; verdict: Verdict | null; basis?: EvidenceBasis };

export type LanguageRow = {
  /** Written language. */
  language: string;
  /** Districts with at least one school at 15% or more for it. */
  districts: number;
  /** Schools at 15% or more for it. */
  schools: number;
  /** Students who speak it (English learners + those who became fluent) at those schools. */
  students: number;
  counts: VerdictCounts;
  /** Every district that owes it, by name. */
  list: LanguageDistrict[];
};

export type CountyRow = {
  county: string;
  districts: number;
  /** Districts that owe at least one language besides English. */
  districtsOwing: number;
  /** (district, language) pairs. */
  pairs: number;
  counts: VerdictCounts;
};

export type LanguageTables = { languages: LanguageRow[]; counties: CountyRow[] };

const emptyCounts = (): VerdictCounts => ({ ...(Object.fromEntries(VERDICTS.map((v) => [v, 0])) as Record<Verdict, number>), notChecked: 0 });

function add(counts: VerdictCounts, verdict: Verdict | null): VerdictCounts {
  return verdict ? { ...counts, [verdict]: counts[verdict] + 1 } : { ...counts, notChecked: counts.notChecked + 1 };
}

/** null while CDE language data is pending: no language number may be shown then. */
export function languageTables(data: DataSet): LanguageTables | null {
  if (data.manifest.languageData === "pending") return null;
  const districts = new Map(data.districts.map((d) => [d.cds, d]));
  const verdictOf = new Map(data.findings.map((f) => [`${f.districtCds}|${writtenLanguage(f.language)}`, f.verdict]));
  const basisOf = new Map(data.findings.map((f) => [`${f.districtCds}|${writtenLanguage(f.language)}`, f.evidenceBasis]));

  // (district|written language) -> schools and students at 15% or more
  const pairs = new Map<string, { districtCds: string; language: string; schools: Set<string>; students: number }>();
  for (const n of data.languageNeeds) {
    if (n.level !== "school" || !n.meetsThreshold || !districts.has(n.districtCds)) continue;
    const language = writtenLanguage(n.language);
    const key = `${n.districtCds}|${language}`;
    const p = pairs.get(key) ?? { districtCds: n.districtCds, language, schools: new Set<string>(), students: 0 };
    pairs.set(key, { ...p, schools: new Set([...p.schools, n.cds]), students: p.students + n.el + n.fep });
  }

  const byLanguage = new Map<string, LanguageRow>();
  const byCounty = new Map<string, CountyRow>();
  for (const d of data.districts) {
    const c = byCounty.get(d.county) ?? { county: d.county, districts: 0, districtsOwing: 0, pairs: 0, counts: emptyCounts() };
    byCounty.set(d.county, { ...c, districts: c.districts + 1 });
  }
  const owing = new Set<string>();
  for (const [key, p] of pairs) {
    const district = districts.get(p.districtCds)!;
    const verdict = verdictOf.get(key) ?? null;
    const row = byLanguage.get(p.language) ?? { language: p.language, districts: 0, schools: 0, students: 0, counts: emptyCounts(), list: [] };
    byLanguage.set(p.language, {
      ...row,
      districts: row.districts + 1,
      schools: row.schools + p.schools.size,
      students: row.students + p.students,
      counts: add(row.counts, verdict),
      list: [...row.list, { district, verdict, basis: basisOf.get(key) }],
    });
    const c = byCounty.get(district.county)!;
    const firstForDistrict = !owing.has(district.cds);
    owing.add(district.cds);
    byCounty.set(district.county, { ...c, districtsOwing: c.districtsOwing + (firstForDistrict ? 1 : 0), pairs: c.pairs + 1, counts: add(c.counts, verdict) });
  }

  const languages = [...byLanguage.values()]
    .map((r) => ({ ...r, list: [...r.list].sort((a, b) => a.district.name.localeCompare(b.district.name, "en")) }))
    .sort((a, b) => b.districts - a.districts || a.language.localeCompare(b.language, "en"));
  const counties = [...byCounty.values()].sort((a, b) => a.county.localeCompare(b.county, "en"));
  return { languages, counties };
}

/** Whole percent that never rounds to 0% when some were found or to 100% when some were not. */
export function sharePercent(part: number, total: number): number {
  const p = Math.round((part / total) * 100);
  if (part > 0 && p === 0) return 1;
  if (part < total && p === 100) return 99;
  return p;
}

/** Share found, as a whole percent. null when nothing is required. */
export function foundPercent(counts: VerdictCounts): number | null {
  const total = counts.Found + counts["Not found online"] + counts["Can't tell"] + counts.notChecked;
  return total ? sharePercent(counts.Found, total) : null;
}
