// Pure functions that turn a DataSet into what the pages show. Every number on the site comes from here.
import { screenReaderReady, VERDICTS, writtenLanguage, type DataSet, type District, type Finding, type LanguageNeed, type Notice, type School, type Verdict } from "@/lib/schema";

export type RequiredLanguage = {
  /** Written language (CDE counts spoken languages; Mandarin and Cantonese both need Chinese notices). */
  language: string;
  /** CDE language names behind it, as counted (usually just one). */
  spoken: string[];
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

const isRequiredRow = (n: LanguageNeed, districtCds: string) => n.districtCds === districtCds && n.level === "school" && n.meetsThreshold;

/**
 * A district owes a language when at least one of its schools is at or over 15% for it (EC 48985 is per school).
 * Returned as written languages: one notice in Chinese serves both Mandarin and Cantonese speakers.
 */
export function requiredLanguages(data: DataSet, districtCds: string): string[] {
  const langs = new Set(data.languageNeeds.filter((n) => isRequiredRow(n, districtCds)).map((n) => writtenLanguage(n.language)));
  return [...langs].sort(byName);
}

/** The finding for a (district, written language). The publish step labels it with one CDE name, so match by written language. */
export function findingFor(findings: Finding[], districtCds: string, language: string): Finding | null {
  const written = writtenLanguage(language);
  return findings.find((f) => f.districtCds === districtCds && writtenLanguage(f.language) === written) ?? null;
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
  const rows = data.languageNeeds.filter((n) => isRequiredRow(n, districtCds));
  const required = requiredLanguages(data, districtCds).map((language): RequiredLanguage => {
    const finding = findingFor(findings, districtCds, language);
    const ids = new Set(finding?.evidence.flatMap((e) => (e.noticeId ? [e.noticeId] : [])) ?? []);
    const mine = rows.filter((n) => writtenLanguage(n.language) === language);
    // One row per school: a school at 15% for both Mandarin and Cantonese is still one school (keep its highest row).
    const best = new Map<string, LanguageNeed>();
    for (const need of mine) {
      const prev = best.get(need.cds);
      if (!prev || need.percent > prev.percent) best.set(need.cds, need);
    }
    const schools = [...best.values()]
      .flatMap((need) => {
        const school = schoolsById.get(need.cds);
        return school ? [{ school, need }] : [];
      })
      .sort((a, b) => b.need.percent - a.need.percent);
    const spoken = [...new Set(mine.map((n) => n.language))].sort(byName);
    return { language, spoken, schools, finding, notices: notices.filter((n) => ids.has(n.id)) };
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
      const f = findingFor(data.findings, d.cds, language);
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

export type SearchItem = { kind: "district" | "school"; name: string; districtName: string; place: string; href: string };

const place = (city: string | undefined, county: string) => (city ? `${city}, ${county} County` : `${county} County`);

export function searchIndex(data: DataSet): SearchItem[] {
  const byCds = new Map(data.districts.map((d) => [d.cds, d]));
  const items: SearchItem[] = [
    ...data.districts.map((d) => ({ kind: "district" as const, name: d.name, districtName: d.name, place: place(d.city, d.county), href: `/district/${d.cds}` })),
    ...data.schools.map((s) => {
      const d = byCds.get(s.districtCds);
      return { kind: "school" as const, name: s.name, districtName: d?.name ?? "", place: d ? place(s.city ?? d.city, d.county) : "", href: `/district/${s.districtCds}` };
    }),
  ];
  return items.sort((a, b) => byName(a.name, b.name));
}
