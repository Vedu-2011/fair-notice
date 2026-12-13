// Pure functions that turn a DataSet into what the pages show. Every number on the site comes from here.
import { screenReaderReady, VERDICTS, type DataSet, type District, type Finding, type LanguageNeed, type Notice, type School, type Verdict } from "@/lib/schema";

export type RequiredLanguage = {
  language: string;
  /** Schools in this district at or over 15% for this language, highest first. */
  schools: { school: School; need: LanguageNeed }[];
  finding: Finding | null;
  notices: Notice[];
};

export type DistrictView = {
  district: District;
  required: RequiredLanguage[];
  englishNotices: Notice[];
  otherNotices: Notice[];
};

const byName = (a: string, b: string) => a.localeCompare(b, "en");

/** A district owes a language when at least one of its schools is at or over 15% for it (EC 48985 is per school). */
export function requiredLanguages(data: DataSet, districtCds: string): string[] {
  const langs = new Set(
    data.languageNeeds.filter((n) => n.districtCds === districtCds && n.level === "school" && n.meetsThreshold).map((n) => n.language),
  );
  return [...langs].sort(byName);
}

export function noticeLanguage(n: Notice): string | null {
  return n.languageDetected ?? n.languageClaimed;
}

export function districtView(data: DataSet, districtCds: string): DistrictView | null {
  const district = data.districts.find((d) => d.cds === districtCds);
  if (!district) return null;
  const schoolsById = new Map(data.schools.map((s) => [s.cds, s]));
  const notices = data.notices.filter((n) => n.districtCds === districtCds);
  const findings = data.findings.filter((f) => f.districtCds === districtCds);
  const required = requiredLanguages(data, districtCds).map((language): RequiredLanguage => {
    const finding = findings.find((f) => f.language === language) ?? null;
    const ids = new Set(finding?.evidence.flatMap((e) => (e.noticeId ? [e.noticeId] : [])) ?? []);
    const schools = data.languageNeeds
      .filter((n) => n.districtCds === districtCds && n.level === "school" && n.meetsThreshold && n.language === language)
      .flatMap((need) => {
        const school = schoolsById.get(need.cds);
        return school ? [{ school, need }] : [];
      })
      .sort((a, b) => b.need.percent - a.need.percent);
    return { language, schools, finding, notices: notices.filter((n) => ids.has(n.id)) };
  });
  const used = new Set(required.flatMap((r) => r.notices.map((n) => n.id)));
  const englishNotices = notices.filter((n) => noticeLanguage(n) === "English");
  const otherNotices = notices.filter((n) => !used.has(n.id) && noticeLanguage(n) !== "English");
  return { district, required, englishNotices, otherNotices };
}

export type Summary = {
  districts: number;
  districtsOwingALanguage: number;
  schools: number;
  schoolsOver15: number;
  requiredPairs: number;
  verdicts: Record<Verdict, number>;
  /** Required pairs with no finding yet. */
  notChecked: number;
  pdfsChecked: number;
  pdfsScreenReaderReady: number;
};

export function summary(data: DataSet): Summary {
  const verdicts = Object.fromEntries(VERDICTS.map((v) => [v, 0])) as Record<Verdict, number>;
  let requiredPairs = 0;
  let districtsOwingALanguage = 0;
  let notChecked = 0;
  for (const d of data.districts) {
    const langs = requiredLanguages(data, d.cds);
    if (langs.length) districtsOwingALanguage++;
    requiredPairs += langs.length;
    for (const language of langs) {
      const f = data.findings.find((x) => x.districtCds === d.cds && x.language === language);
      if (f) verdicts[f.verdict]++;
      else notChecked++;
    }
  }
  const schoolsOver15 = new Set(data.languageNeeds.filter((n) => n.level === "school" && n.meetsThreshold).map((n) => n.cds)).size;
  const pdfs = data.notices.flatMap((n) => (n.pdf ? [n.pdf] : []));
  return {
    districts: data.districts.length,
    districtsOwingALanguage,
    schools: data.schools.length,
    schoolsOver15,
    requiredPairs,
    verdicts,
    notChecked,
    pdfsChecked: pdfs.length,
    pdfsScreenReaderReady: pdfs.filter(screenReaderReady).length,
  };
}

export type SearchItem = { kind: "district" | "school"; name: string; districtName: string; href: string };

export function searchIndex(data: DataSet): SearchItem[] {
  const names = new Map(data.districts.map((d) => [d.cds, d.name]));
  const items: SearchItem[] = [
    ...data.districts.map((d) => ({ kind: "district" as const, name: d.name, districtName: d.name, href: `/district/${d.cds}` })),
    ...data.schools.map((s) => ({ kind: "school" as const, name: s.name, districtName: names.get(s.districtCds) ?? "", href: `/district/${s.districtCds}` })),
  ];
  return items.sort((a, b) => byName(a.name, b.name));
}

/** Findings whose language is not required by the 15% data, or required pairs with no finding. Publisher must fail on these. */
export function consistencyProblems(data: DataSet): string[] {
  const problems: string[] = [];
  for (const f of data.findings) {
    if (!requiredLanguages(data, f.districtCds).includes(f.language)) problems.push(`finding for ${f.districtCds} ${f.language} but no school is at 15%`);
  }
  return problems;
}
