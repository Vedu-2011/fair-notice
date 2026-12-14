import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { districtView, requiredLanguages } = await import("@/lib/data/derive");
const { languageFacts } = await import("@/lib/data/facts");
const { languageTables, foundPercent, sharePercent } = await import("@/lib/data/languages");

const sample = readDataSet(join(process.cwd(), "public-data", "sample"));
const HILLS = "99000020000000";
const HILLS_SCHOOL = "99000029900001";

/** The sample plus a Cantonese row at the school that already has Mandarin. */
function withCantonese() {
  const mandarin = sample.languageNeeds.find((n) => n.cds === HILLS_SCHOOL && n.language === "Mandarin")!;
  const cantonese = { ...mandarin, language: "Cantonese" };
  return { ...sample, languageNeeds: [...sample.languageNeeds, cantonese] };
}

describe("required languages are written languages", () => {
  it("names Mandarin as Chinese and keeps the CDE name", () => {
    const v = districtView(sample, HILLS)!;
    const chinese = v.required.find((r) => r.language === "Chinese")!;
    expect(chinese.spoken).toEqual(["Mandarin"]);
    expect(chinese.finding?.verdict).toBe("Found");
    expect(chinese.notices.map((n) => n.id)).toEqual(["eh-zh"]);
  });

  it("folds Mandarin and Cantonese into one Chinese row with one finding", () => {
    const data = withCantonese();
    expect(requiredLanguages(data, HILLS)).toEqual(["Chinese", "Spanish"]);
    const chinese = districtView(data, HILLS)!.required.find((r) => r.language === "Chinese")!;
    expect(chinese.spoken).toEqual(["Cantonese", "Mandarin"]);
    expect(chinese.schools).toHaveLength(1);
    expect(chinese.finding?.verdict).toBe("Found");
    expect(languageFacts(data)!.required).toBe(languageFacts(sample)!.required);
  });
});

describe("languageTables", () => {
  const t = languageTables(sample)!;

  it("has one row per written language, most districts first, and adds up to the home fact", () => {
    expect(t.languages.map((r) => r.language)).toEqual(["Spanish", "Chinese", "Hmong", "Punjabi", "Vietnamese"]);
    const spanish = t.languages[0];
    expect(spanish.districts).toBe(3);
    expect(spanish.counts.Found).toBe(3);
    const facts = languageFacts(sample)!;
    const sum = (k: "Found" | "Not found online" | "Can't tell") => t.languages.reduce((s, r) => s + r.counts[k], 0);
    expect(sum("Found")).toBe(facts.found);
    expect(sum("Not found online")).toBe(facts.notFound);
    expect(sum("Can't tell")).toBe(facts.cantTell);
    expect(t.languages.reduce((s, r) => s + r.districts, 0)).toBe(facts.required);
  });

  it("counts students who speak it at the schools at 15% or more", () => {
    const viet = t.languages.find((r) => r.language === "Vietnamese")!;
    const rows = sample.languageNeeds.filter((n) => n.level === "school" && n.meetsThreshold && n.language === "Vietnamese");
    expect(viet.students).toBe(rows.reduce((s, n) => s + n.el + n.fep, 0));
    expect(viet.schools).toBe(rows.length);
  });

  it("county rows count each district once and every pair once", () => {
    const pairs = t.counties.reduce((s, c) => s + c.pairs, 0);
    expect(pairs).toBe(languageFacts(sample)!.required);
    expect(t.counties.reduce((s, c) => s + c.districtsOwing, 0)).toBe(4);
    expect(t.counties.reduce((s, c) => s + c.districts, 0)).toBe(sample.districts.length);
  });

  it("is null while language data is pending", () => {
    expect(languageTables({ ...sample, manifest: { ...sample.manifest, languageData: "pending" as const } })).toBeNull();
  });

  it("foundPercent rounds and handles zero", () => {
    expect(foundPercent({ Found: 1, "Not found online": 2, "Can't tell": 0, notChecked: 0 })).toBe(33);
    expect(foundPercent({ Found: 0, "Not found online": 0, "Can't tell": 0, notChecked: 0 })).toBeNull();
  });

  it("never shows 100% with some missing or 0% with some found", () => {
    expect(sharePercent(199, 200)).toBe(99);
    expect(sharePercent(1, 300)).toBe(1);
    expect(sharePercent(200, 200)).toBe(100);
    expect(sharePercent(0, 200)).toBe(0);
  });
});
