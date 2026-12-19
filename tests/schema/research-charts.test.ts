// The /research chart numbers: each one is recounted from the rows and must equal the manifest.
import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { writtenLanguage } = await import("@/lib/schema");
const { readDataSet } = await import("@/lib/data/load");
const { languageTables } = await import("@/lib/data/languages");
const { languageVerdictChart, studentsNotFoundChart, TOP_LANGUAGES } = await import("@/lib/data/research-charts");

const sample = readDataSet(join(process.cwd(), "public-data", "sample"));
const live = readDataSet(process.env.FN_LIVE_DIR ?? join(process.cwd(), "public-data", "live"));
const full = live.manifest.languageData === "full";
const s = live.manifest.summary ?? {};

describe("language verdict chart (sample data)", () => {
  it("rows add up to the totals, and the totals to the verdict counts of the findings", () => {
    const chart = languageVerdictChart(sample)!;
    expect(chart.rows.reduce((n, r) => n + r.pairs, 0)).toBe(chart.totals.pairs);
    expect(chart.totals.found).toBe(sample.findings.filter((f) => f.verdict === "Found").length);
    expect(chart.totals.notFound).toBe(sample.findings.filter((f) => f.verdict === "Not found online").length);
    expect(chart.totals.cantTell).toBe(sample.findings.filter((f) => f.verdict === "Can't tell").length);
  });

  it("draws every required pair: no pair is left without a verdict", () => {
    for (const data of [sample, ...(full ? [live] : [])]) {
      const all = languageTables(data)!.languages.reduce((n, r) => n + r.counts.Found + r.counts["Not found online"] + r.counts["Can't tell"] + r.counts.notChecked, 0);
      expect(languageVerdictChart(data)!.totals.pairs).toBe(all);
    }
  });

  it("puts every language past the top few into one 'other' row, last", () => {
    const chart = languageVerdictChart(sample, 1)!;
    const other = chart.rows.at(-1)!;
    expect(chart.rows.length).toBeGreaterThan(1);
    expect(other.language).toBeNull();
    expect(other.languageCount).toBeGreaterThanOrEqual(1);
    expect(chart.rows.slice(0, -1).every((r) => r.language !== null)).toBe(true);
    expect(chart.rows.reduce((n, r) => n + r.pairs, 0)).toBe(chart.totals.pairs);
  });

  it("is null while CDE language data is pending", () => {
    const pending = { ...sample, manifest: { ...sample.manifest, languageData: "pending" as const } };
    expect(languageVerdictChart(pending)).toBeNull();
    expect(studentsNotFoundChart(pending)).toBeNull();
  });

  it("students rows only hold languages with a Not found online pair", () => {
    const chart = studentsNotFoundChart(sample)!;
    const notFound = sample.findings.filter((f) => f.verdict === "Not found online");
    const languages = new Set(notFound.map((f) => writtenLanguage(f.language)));
    expect(chart.totalPairs).toBe(notFound.length);
    expect(new Set(chart.rows.map((r) => r.language))).toEqual(languages);
  });
});

describe.skipIf(!full)("live data: chart numbers equal the manifest", () => {
  it("verdict totals", () => {
    const chart = languageVerdictChart(live)!;
    expect(chart.totals.pairs).toBe(s.pairsRequired);
    expect(chart.totals.found).toBe(s.found);
    expect(chart.totals.notFound).toBe(s.notFoundOnline);
    expect(chart.totals.cantTell).toBe(s.cantTell);
  });

  it("each named row equals the manifest byLanguage counts, and the rows keep the top-N shape", () => {
    const chart = languageVerdictChart(live)!;
    const named = chart.rows.filter((r) => r.language !== null);
    expect(named).toHaveLength(TOP_LANGUAGES);
    for (const r of named) {
      expect(r.found, `${r.language} Found`).toBe(s[`byLanguage.${r.language}.Found`] ?? 0);
      expect(r.notFound, `${r.language} Not found online`).toBe(s[`byLanguage.${r.language}.Not found online`] ?? 0);
      expect(r.cantTell, `${r.language} Can't tell`).toBe(s[`byLanguage.${r.language}.Can't tell`] ?? 0);
    }
    const other = chart.rows.at(-1)!;
    expect(other.language).toBeNull();
    const listed = new Set(named.map((r) => r.language));
    const languagesInManifest = new Set(Object.keys(s).filter((k) => k.startsWith("byLanguage.")).map((k) => k.split(".")[1]));
    expect(other.languageCount).toBe([...languagesInManifest].filter((l) => !listed.has(l)).length);
    const sorted = named.map((r) => r.pairs);
    expect(sorted).toEqual([...sorted].sort((a, b) => b - a));
  });

  it("students in Not found online pairs equal the manifest, in total and in pairs", () => {
    const chart = studentsNotFoundChart(live)!;
    expect(chart.totalStudents).toBe(s.studentsInNotFoundPairs);
    expect(chart.totalPairs).toBe(s.notFoundOnline);
    for (const r of chart.rows) expect(r.pairs, r.language).toBe(s[`byLanguage.${r.language}.Not found online`]);
  });
});
