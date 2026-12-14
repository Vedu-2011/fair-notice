import { describe, expect, it } from "vitest";
import { DataSet, District, Finding, LanguageNeed, Notice, School, SchoolYear, screenReaderReady } from "@/lib/schema";
import { district, finding, manifest, need, notice, school } from "./fixtures";

describe("schema: valid records pass", () => {
  it("accepts a district, school, language need, notice and finding", () => {
    expect(District.parse(district).name).toBe("Sample Valley Unified");
    expect(School.parse(school).districtCds).toBe(district.cds);
    expect(LanguageNeed.parse(need).meetsThreshold).toBe(true);
    expect(Notice.parse(notice).pdf?.pages).toBe(24);
    expect(Finding.parse(finding).verdict).toBe("Found");
  });

  it("accepts a whole data set whose links all resolve", () => {
    const d = DataSet.parse({ manifest, districts: [district], schools: [school], languageNeeds: [need], notices: [notice], findings: [finding] });
    expect(d.findings).toHaveLength(1);
  });

  it("counts exactly 15.00% as meeting the rule", () => {
    expect(LanguageNeed.safeParse({ ...need, el: 40, fep: 20, percent: 15, meetsThreshold: true }).success).toBe(true);
  });
});

describe("schema: invalid records are rejected", () => {
  it("rejects a district with a 9-digit code", () => {
    expect(District.safeParse({ ...district, cds: "123456789" }).success).toBe(false);
  });

  it("rejects a school year that is not two years in a row", () => {
    expect(SchoolYear.safeParse("2025-27").success).toBe(false);
    expect(SchoolYear.safeParse("2099-00").success).toBe(true);
  });

  it("rejects a percent that does not match the counts", () => {
    expect(LanguageNeed.safeParse({ ...need, percent: 35 }).success).toBe(false);
  });

  it("rejects meetsThreshold when the counts are under 15%", () => {
    expect(LanguageNeed.safeParse({ ...need, el: 20, fep: 10, percent: 7.5, meetsThreshold: true }).success).toBe(false);
  });

  it("rejects a verdict word outside Found / Not found online / Can't tell", () => {
    expect(Finding.safeParse({ ...finding, verdict: "Noncompliant" }).success).toBe(false);
  });

  it('rejects "Found" with no notice as evidence', () => {
    expect(Finding.safeParse({ ...finding, evidence: [{ kind: "note", text: "looked" }] }).success).toBe(false);
  });

  it('rejects "Not found online" with no page that was checked', () => {
    expect(Finding.safeParse({ ...finding, verdict: "Not found online", evidence: [] }).success).toBe(false);
  });

  it("rejects a notice with a non-http url", () => {
    expect(Notice.safeParse({ ...notice, url: "javascript:alert(1)" }).success).toBe(false);
  });

  it("rejects a data set whose finding points at a missing notice", () => {
    const bad = { ...finding, evidence: [{ kind: "notice", noticeId: "nope", text: "x" }] };
    expect(DataSet.safeParse({ manifest, districts: [district], schools: [school], languageNeeds: [need], notices: [notice], findings: [bad] }).success).toBe(false);
  });

  const full = { manifest, districts: [district], schools: [school], languageNeeds: [need], notices: [notice], findings: [finding] };

  it("rejects a finding for a language no school reaches 15% in", () => {
    const r = DataSet.safeParse({ ...full, findings: [{ ...finding, language: "Tagalog", verdict: "Can't tell", evidence: [] }] });
    expect(r.success).toBe(false);
  });

  it('rejects "Found" backed by a notice in another language', () => {
    const r = DataSet.safeParse({ ...full, notices: [{ ...notice, languageClaimed: "Korean", languageDetected: "Korean" }] });
    expect(r.success).toBe(false);
  });

  it('rejects "Found" backed by a complaint form instead of the annual notice', () => {
    expect(DataSet.safeParse({ ...full, notices: [{ ...notice, kind: "uniform-complaint" }] }).success).toBe(false);
  });

  it('accepts a Chinese notice for a Mandarin requirement', () => {
    const r = DataSet.safeParse({
      ...full,
      languageNeeds: [{ ...need, language: "Mandarin" }],
      notices: [{ ...notice, languageClaimed: "Chinese", languageDetected: "Chinese (Simplified)" }],
      findings: [{ ...finding, language: "Mandarin" }],
    });
    expect(r.success).toBe(true);
  });

  it("accepts a Tagalog notice for a Filipino requirement", () => {
    const r = DataSet.safeParse({
      ...full,
      languageNeeds: [{ ...need, language: "Filipino" }],
      notices: [{ ...notice, languageClaimed: "Tagalog", languageDetected: "Tagalog" }],
      findings: [{ ...finding, language: "Filipino" }],
    });
    expect(r.success).toBe(true);
  });

  it("rejects a Chinese notice for a Filipino requirement", () => {
    const r = DataSet.safeParse({
      ...full,
      languageNeeds: [{ ...need, language: "Filipino" }],
      notices: [{ ...notice, languageClaimed: "Chinese", languageDetected: "Chinese" }],
      findings: [{ ...finding, language: "Filipino" }],
    });
    expect(r.success).toBe(false);
  });

  it("rejects a school language row for a school that is not in the data", () => {
    expect(DataSet.safeParse({ ...full, schools: [] }).success).toBe(false);
  });

  it("rejects duplicate language rows", () => {
    expect(DataSet.safeParse({ ...full, languageNeeds: [need, need] }).success).toBe(false);
  });

  it("rejects PDF checks on a web page", () => {
    expect(Notice.safeParse({ ...notice, format: "html" }).success).toBe(false);
  });

  it("rejects two findings for the same district and language", () => {
    const r = DataSet.safeParse({ manifest, districts: [district], schools: [], languageNeeds: [], notices: [notice], findings: [finding, finding] });
    expect(r.success).toBe(false);
  });
});

describe("screenReaderReady", () => {
  it("needs both tags and real text", () => {
    expect(screenReaderReady(notice.pdf)).toBe(true);
    expect(screenReaderReady({ ...notice.pdf, tagged: false })).toBe(false);
    expect(screenReaderReady({ ...notice.pdf, hasText: false })).toBe(false);
  });
});
