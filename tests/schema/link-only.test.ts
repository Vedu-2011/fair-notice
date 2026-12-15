import { describe, expect, it } from "vitest";
import { Finding } from "@/lib/schema/finding";
import { countsAsLinkOnlyNotice } from "@/lib/schema/notice";

const found = {
  districtCds: "01100170000000",
  language: "Spanish",
  verdict: "Found" as const,
  reason: "A link names a Spanish copy.",
  evidence: [{ kind: "notice" as const, noticeId: "n1", text: "Link on the district's page" }],
};

describe("Found (link only)", () => {
  it("accepts evidenceBasis on a Found finding", () => {
    expect(Finding.safeParse({ ...found, evidenceBasis: "link-only" }).success).toBe(true);
    expect(Finding.safeParse({ ...found, evidenceBasis: "opened" }).success).toBe(true);
    expect(Finding.safeParse(found).success).toBe(true);
  });

  it("rejects an unknown basis, or a basis on a verdict that is not Found", () => {
    expect(Finding.safeParse({ ...found, evidenceBasis: "guess" }).success).toBe(false);
    const cantTell = { ...found, verdict: "Can't tell" as const, evidence: [{ kind: "note" as const, text: "n" }], evidenceBasis: "link-only" };
    expect(Finding.safeParse(cantTell).success).toBe(false);
  });

  const base = { kind: "handbook", schoolYear: "2026-27", checkSkipped: "robots", format: "pdf", foundVia: "district-page", languageClaimed: "Spanish", languageDetected: null } as const;

  it("counts a skipped file whose link names a language and a current year", () => {
    expect(countsAsLinkOnlyNotice(base)).toBe(true);
    expect(countsAsLinkOnlyNotice({ ...base, checkSkipped: null, format: "html" })).toBe(true);
  });

  it("does not count an old year, no language, an opened PDF, a read language, or a complaint form", () => {
    expect(countsAsLinkOnlyNotice({ ...base, schoolYear: "2023-24" })).toBe(false);
    expect(countsAsLinkOnlyNotice({ ...base, languageClaimed: null })).toBe(false);
    expect(countsAsLinkOnlyNotice({ ...base, checkSkipped: null })).toBe(false);
    expect(countsAsLinkOnlyNotice({ ...base, languageDetected: "Spanish" })).toBe(false);
    expect(countsAsLinkOnlyNotice({ ...base, kind: "uniform-complaint" })).toBe(false);
    expect(countsAsLinkOnlyNotice({ ...base, foundVia: "sitemap" })).toBe(false);
  });
});
