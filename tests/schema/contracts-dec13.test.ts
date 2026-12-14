import { describe, expect, it } from "vitest";
import { countsAsAnnualNotice, DataSet, Manifest, Notice } from "@/lib/schema";
import { district, finding, manifest, need, notice, school } from "./fixtures";

const full = { manifest, districts: [district], schools: [school], languageNeeds: [need], notices: [notice], findings: [finding] };
const pending = { ...manifest, languageData: "pending" as const, languageDataYear: null };

describe("notice: robots, AI labels, handbooks", () => {
  it("accepts a robots-skipped PDF with no checks", () => {
    expect(Notice.safeParse({ ...notice, pdf: null, checkSkipped: "robots" }).success).toBe(true);
  });

  it("rejects a robots-skipped PDF that still has checks", () => {
    expect(Notice.safeParse({ ...notice, checkSkipped: "robots" }).success).toBe(false);
  });

  it("accepts an AI label record and rejects an unknown field name", () => {
    expect(Notice.safeParse({ ...notice, aiUsed: { model: "haiku", fields: ["language", "schoolYear"] } }).success).toBe(true);
    expect(Notice.safeParse({ ...notice, aiUsed: { model: "haiku", fields: ["verdict"] } }).success).toBe(false);
  });

  it("accepts a veraPDF result with a failure count", () => {
    const pdf = { ...notice.pdf, verapdf: { profile: "PDF/UA-1", passed: false, failedRules: 7 } };
    expect(Notice.parse({ ...notice, pdf }).pdf?.verapdf?.failedRules).toBe(7);
  });

  it("counts 2026-27 and 2025-26 annual notices and handbooks, not older ones", () => {
    expect(countsAsAnnualNotice(notice)).toBe(true);
    expect(countsAsAnnualNotice({ ...notice, schoolYear: "2025-26" })).toBe(true);
    expect(countsAsAnnualNotice({ ...notice, schoolYear: "2024-25" })).toBe(false);
    expect(countsAsAnnualNotice({ ...notice, schoolYear: null })).toBe(false);
    expect(countsAsAnnualNotice({ ...notice, kind: "handbook" })).toBe(true);
    expect(countsAsAnnualNotice({ ...notice, kind: "handbook", containsNotice: false })).toBe(false);
    expect(countsAsAnnualNotice({ ...notice, kind: "uniform-complaint" })).toBe(false);
    expect(countsAsAnnualNotice({ ...notice, checkSkipped: "robots" })).toBe(false);
  });
});

describe("data set: Found needs a counted year", () => {
  it("rejects Found backed by a 2024-25 notice", () => {
    expect(DataSet.safeParse({ ...full, notices: [{ ...notice, schoolYear: "2024-25" }] }).success).toBe(false);
  });

  it("accepts Found backed by a current handbook", () => {
    expect(DataSet.safeParse({ ...full, notices: [{ ...notice, kind: "handbook" }] }).success).toBe(true);
  });
});

describe("manifest: language data mode", () => {
  it("defaults old manifests to full", () => {
    expect(Manifest.parse(manifest).languageData).toBe("full");
  });

  it("allows a missing CDE year only while pending", () => {
    expect(Manifest.safeParse(pending).success).toBe(true);
    expect(Manifest.safeParse({ ...manifest, languageDataYear: null }).success).toBe(false);
  });

  it("accepts a pending set with notices but no language rows or findings", () => {
    const r = DataSet.safeParse({ ...full, manifest: pending, languageNeeds: [], findings: [] });
    expect(r.success).toBe(true);
  });

  it("rejects language rows or findings while pending", () => {
    expect(DataSet.safeParse({ ...full, manifest: pending, findings: [] }).success).toBe(false);
    expect(DataSet.safeParse({ ...full, manifest: pending, languageNeeds: [] }).success).toBe(false);
  });

  it("keeps the summary numbers and AI run record", () => {
    const m = Manifest.parse({ ...manifest, summary: { pdfsChecked: 10 }, ai: { model: "haiku", labeled: 4, overriddenByCode: 1 } });
    expect(m.summary?.pdfsChecked).toBe(10);
    expect(m.ai?.overriddenByCode).toBe(1);
  });
});
