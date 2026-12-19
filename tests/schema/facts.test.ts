import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { accessFacts, accessDetail, cantTellCauses, countAccessFacts, languageFacts } = await import("@/lib/data/facts");

const sample = readDataSet(join(process.cwd(), "public-data", "sample"));

describe("home facts on the sample set", () => {
  it("counts parent-rights PDFs, tags, PDF/UA passes and robots skips", () => {
    const a = accessFacts(sample);
    const rights = sample.notices.filter((n) => n.kind === "annual-parent-rights" && n.pdf);
    expect(a.pdfsChecked).toBe(rights.length);
    expect(a.tagged).toBe(rights.filter((n) => n.pdf!.tagged).length);
    expect(a.pdfUaPassed).toBe(1);
    expect(a.skippedRobots).toBe(0);
  });

  it("adds up the language verdicts", () => {
    const l = languageFacts(sample)!;
    expect(l.found + l.notFound + l.cantTell + l.notChecked).toBe(l.required);
    expect(l.spanish.required + l.otherThanSpanish.required).toBe(l.required);
    expect(l.found).toBe(sample.findings.filter((f) => f.verdict === "Found").length);
  });

  it("shows no language number while language data is pending", () => {
    const pending = { ...sample, manifest: { ...sample.manifest, languageData: "pending" as const } };
    expect(languageFacts(pending)).toBeNull();
  });
});

describe("method counts", () => {
  it("counts documents, PDFs, robots skips and AI labels from the rows", async () => {
    const { methodCounts } = await import("@/lib/data/facts");
    const m = methodCounts(sample);
    expect(m.documents).toBe(sample.notices.length);
    expect(m.pdfsChecked).toBe(sample.notices.filter((n) => n.pdf).length);
    expect(m.skippedRobots).toBe(1);
    expect(m.aiLabeled).toBe(1);
    expect(m.aiByField).toEqual({ language: 1 });
  });
});

describe("home facts read the manifest", () => {
  const live = readDataSet(join(process.cwd(), "public-data", "live"));

  it("live manifest hero facts equal an independent recount of the rows", () => {
    expect(accessFacts(live)).toEqual(countAccessFacts(live));
  });

  it("uses the manifest numbers when the manifest has them", () => {
    const summary = {
      heroPdfsChecked: 7, heroPdfsTagged: 5, heroPdfsTitled: 4, heroPdfsLangSet: 3, heroPdfsThreeChecks: 2,
      heroPdfUaTested: 6, heroPdfUaPassed: 1, heroSkippedRobots: 2, districtsWithCurrentNotice: 3,
    };
    const withSummary = { ...sample, manifest: { ...sample.manifest, summary } };
    expect(accessFacts(withSummary)).toEqual({
      pdfsChecked: 7, tagged: 5, titled: 4, langSet: 3, threeChecks: 2, pdfUaTested: 6, pdfUaPassed: 1, skippedRobots: 2, districtsWithCurrentNotice: 3,
    });
  });

  it("live: the three plain checks are counted from the rows, and all three is never more than any one", () => {
    const a = countAccessFacts(live);
    const pdfs = live.notices.filter((n) => n.kind === "annual-parent-rights" && n.pdf).map((n) => n.pdf!);
    expect(a.threeChecks).toBe(pdfs.filter((p) => p.tagged && p.titleSet && p.langSet).length);
    expect(a.threeChecks).toBeLessThanOrEqual(Math.min(a.tagged, a.titled, a.langSet));
    expect(a.threeChecks).toBeGreaterThanOrEqual(a.pdfUaPassed);
  });

  it("counts from the rows when the manifest has no summary (sample)", () => {
    expect(accessFacts(sample)).toEqual(countAccessFacts(sample));
  });

  it("explains the PDF/UA result from the rows", () => {
    const d = accessDetail(live);
    expect(d.untitled).toBe(live.notices.filter((n) => n.kind === "annual-parent-rights" && n.pdf && !n.pdf.titleSet).length);
    expect(d.typicalFailedRules).toBeGreaterThan(0);
  });
});

describe("Can't tell causes on the home page", () => {
  for (const set of ["sample", "live"]) {
    it(`${set}: the causes add up to the Can't tell count, most common first`, () => {
      const data = readDataSet(join(process.cwd(), "public-data", set));
      const causes = cantTellCauses(data);
      const total = causes.reduce((sum, c) => sum + c.count, 0);
      expect(total).toBe(languageFacts(data)!.cantTell);
      for (let i = 1; i < causes.length; i++) expect(causes[i - 1].count).toBeGreaterThanOrEqual(causes[i].count);
    });
  }
});
