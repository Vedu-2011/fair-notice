import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { consistencyProblems, districtView, requiredLanguages, summary, searchIndex } = await import("@/lib/data/derive");

const data = readDataSet(join(process.cwd(), "public-data/sample"));

describe("public-data/sample", () => {
  it("passes the zod contracts and says it is made up", () => {
    expect(data.manifest.madeUp).toBe(true);
    expect(data.districts.every((d) => d.cds.startsWith("99"))).toBe(true);
  });

  it("has a finding only where a school is at 15% or more", () => {
    expect(consistencyProblems(data)).toEqual([]);
  });

  it("owes a language when any one school is at 15%, even if the district total is lower", () => {
    const valley = "99000010000000";
    expect(requiredLanguages(data, valley)).toEqual(["Spanish", "Vietnamese"]);
    const districtRow = data.languageNeeds.find((n) => n.level === "district" && n.cds === valley && n.language === "Vietnamese");
    expect(districtRow?.meetsThreshold).toBe(false);
  });

  it("computes the statewide summary from the rows", () => {
    const s = summary(data);
    expect(s.districts).toBe(5);
    expect(s.districtsOwingALanguage).toBe(4);
    expect(s.requiredPairs).toBe(7);
    expect(s.verdicts).toEqual({ Found: 4, "Not found online": 2, "Can't tell": 1 });
    expect(s.notChecked).toBe(0);
    expect(s.pdfsChecked).toBe(6);
    expect(s.pdfsScreenReaderReady).toBe(4);
  });

  it("builds a district view with the notices for each language", () => {
    const v = districtView(data, "99000020000000");
    expect(v?.required.map((r) => r.language)).toEqual(["Mandarin", "Spanish"]);
    expect(v?.required[0].notices.map((n) => n.id)).toEqual(["eh-zh"]);
    expect(v?.englishNotices.map((n) => n.id)).toEqual(["eh-en"]);
    expect(districtView(data, "99999990000000")).toBeNull();
  });

  it("indexes every district and school for search", () => {
    expect(searchIndex(data)).toHaveLength(data.districts.length + data.schools.length);
  });
});
