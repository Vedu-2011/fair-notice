import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";
import type { Notice } from "@/lib/schema";
import { notice } from "./fixtures";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { accessStatus, districtAnswer, dedupeByUrl, fullTestLine, groupNotices, linkText, plainSummary, statusSentence } = await import("@/lib/data/notice-view");

const base: Notice = { ...notice, kind: "annual-parent-rights", schoolYear: "2026-27", languageClaimed: "English", languageDetected: "English" };
const pdf = (over: Partial<NonNullable<Notice["pdf"]>>) => ({ ...base.pdf!, ...over });
const make = (id: string, over: Partial<Notice>): Notice => ({ ...base, id, url: `https://example.org/${id}.pdf`, ...over });

describe("accessStatus", () => {
  it("names one status per file", () => {
    expect(accessStatus(make("a", { pdf: pdf({ tagged: true, hasText: true, verapdf: { profile: "PDF/UA-1", passed: true, failedRules: 0 } }) }))).toBe("readable");
    expect(accessStatus(make("b", { pdf: pdf({ tagged: true, hasText: true, verapdf: { profile: "PDF/UA-1", passed: false, failedRules: 4 } }) }))).toBe("partly");
    expect(accessStatus(make("c", { pdf: pdf({ tagged: false }) }))).toBe("not-readable");
    expect(accessStatus(make("d", { pdf: null, checkSkipped: "robots" }))).toBe("not-checked");
    expect(accessStatus(make("e", { format: "html", pdf: null }))).toBe("web-page");
  });

  it("leads with the three plain checks; the full PDF/UA test is a separate line", () => {
    const all = make("b", { pdf: pdf({ tagged: true, hasText: true, titleSet: true, langSet: true, verapdf: { profile: "PDF/UA-1", passed: false, failedRules: 4 } }) });
    expect(statusSentence(all)).toBe("Passes all 3 plain checks: it has tags for reading order, a title, and says its language.");
    expect(fullTestLine(all)).toBe("Full PDF/UA test (very strict): not passed, 4 rules broken.");
    const two = make("c", { pdf: pdf({ tagged: true, hasText: true, titleSet: false, langSet: true }) });
    expect(statusSentence(two)).toBe("Passes 2 of 3 plain checks. Missing: a title.");
    expect(fullTestLine(two)).toBe("Full PDF/UA test (very strict): not run on this file.");
    const none = make("d", { pdf: pdf({ tagged: false, hasText: false, titleSet: false, langSet: false }) });
    expect(statusSentence(none)).toMatch(/^The pages are pictures.*Passes none of the 3 plain checks/);
    expect(statusSentence(make("e", { pdf: pdf({ tagged: false, hasText: true, titleSet: false, langSet: true }) }), "es"))
      .toBe("Pasa 1 de 3 pruebas sencillas. Le falta: etiquetas de orden de lectura y un título.");
    expect(fullTestLine(make("f", { format: "html", pdf: null }))).toBeNull();
  });

  it("counts the plain checks over a district's files", () => {
    const files = [
      make("a", { pdf: pdf({ tagged: true, titleSet: true, langSet: true }) }),
      make("b", { pdf: pdf({ tagged: true, titleSet: false, langSet: true }) }),
      make("c", { pdf: null, checkSkipped: "robots" }),
    ];
    expect(plainSummary(files)).toEqual({ pdfs: 2, all: 1 });
  });
});

describe("link text and de-duplication", () => {
  it("tells files apart by language, kind, year and size", () => {
    const a = make("a", { pdf: pdf({ pages: 37 }) });
    const b = make("b", { languageClaimed: null, languageDetected: null, schoolYear: null, pdf: pdf({ pages: 1 }) });
    expect(linkText(a)).toBe("English yearly parent rights notice, 2026-27 (PDF, 37 pages)");
    expect(linkText(b)).toBe("Language not identified yearly parent rights notice, year not shown (PDF, 1 page)");
  });

  it("keeps one row per URL, preferring the one with PDF checks", () => {
    const unchecked = make("a", { url: "https://example.org/x.pdf", pdf: null });
    const checked = make("b", { url: "https://example.org/x.pdf" });
    expect(dedupeByUrl([unchecked, checked]).map((n) => n.id)).toEqual(["b"]);
    expect(dedupeByUrl([checked, unchecked]).map((n) => n.id)).toEqual(["b"]);
  });
});

describe("groupNotices", () => {
  it("puts current yearly notices first and everything else in 'more', newest year first", () => {
    const g = groupNotices([
      make("old", { schoolYear: "2021-22" }),
      make("hb", { kind: "handbook", schoolYear: "2026-27" }),
      make("cur", { schoolYear: "2025-26" }),
      make("new", { schoolYear: "2026-27" }),
      make("none", { schoolYear: null }),
    ]);
    expect(g.current.map((n) => n.id)).toEqual(["new", "cur"]);
    expect(g.more.map((n) => n.id)).toEqual(["hb", "old", "none"]);
  });
});

describe("districtAnswer", () => {
  it("lists the newest counted notice per language and counts robots-skipped ones separately", () => {
    const a = districtAnswer([
      make("en26", {}),
      make("en25", { schoolYear: "2025-26" }),
      make("es26", { languageClaimed: "Spanish", languageDetected: "Spanish" }),
      make("old", { languageClaimed: "Hmong", languageDetected: "Hmong", schoolYear: "2020-21" }),
      make("skip", { pdf: null, checkSkipped: "robots", languageClaimed: "Vietnamese", languageDetected: null }),
    ]);
    expect(a.rows.map((r) => [r.language, r.notice.id])).toEqual([["English", "en26"], ["Spanish", "es26"]]);
    expect(a.notOpened).toBe(1);
  });

  it("agrees with the home page rule on the live data: a district has a row exactly when it has a counted notice", async () => {
    const { countsAsAnnualNotice } = await import("@/lib/schema");
    const live = readDataSet(join(process.cwd(), "public-data", "live"));
    const withRows = live.districts.filter((d) => districtAnswer(live.notices.filter((n) => n.districtCds === d.cds)).rows.length > 0).length;
    expect(withRows).toBe(new Set(live.notices.filter(countsAsAnnualNotice).map((n) => n.districtCds)).size);
  });
});
