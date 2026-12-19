import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it, vi } from "vitest";
import { franc } from "franc-all";
import { fillGuide, GUIDE_CODES, GUIDE_EN, GUIDES, guideAlternates, guideStrings, type GuideText } from "@/lib/content/parent-guides";
import { writtenLanguage } from "@/lib/schema";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { languageTables } = await import("@/lib/data/languages");

const placeholders = (s: string) => new Set([...s.matchAll(/\{(\w+)\}/g)].map((m) => m[1]));
const NUMBER_KEYS = ["schools", "districts", "found", "notFound", "cantTell", "from", "to"];
const ISO: Record<string, string[]> = { zh: ["cmn", "zho"], vi: ["vie"], hy: ["hye"] };
// Words that accuse a district, in each language. The English site never says them, so no translation may.
const ACCUSING: Record<string, RegExp> = {
  en: /illegal|noncompliant|violat/i,
  zh: /违法|非法|违反|不合规/,
  vi: /bất hợp pháp|vi phạm|trái luật/i,
  hy: /անօրինական|խախտ/,
};

describe("parent guides", () => {
  it.each(GUIDE_CODES)("%s has the same keys and the same number of list items as the English original", (code) => {
    const en = GUIDE_EN as Record<string, unknown>;
    const t = GUIDES[code].text as Record<string, unknown>;
    // The note under the numbers is optional per language, every other key is required.
    expect(Object.keys(t).filter((k) => k !== "numbersNote").sort()).toEqual(Object.keys(en).filter((k) => k !== "numbersNote").sort());
    for (const k of Object.keys(en)) if (Array.isArray(en[k])) expect((t[k] as string[]).length).toBe((en[k] as string[]).length);
  });

  it.each(GUIDE_CODES)("%s keeps every number placeholder and invents none", (code) => {
    const t = GUIDES[code].text;
    expect([...placeholders(t.numbers)].sort()).toEqual([...NUMBER_KEYS].sort());
    for (const s of guideStrings(t)) for (const p of placeholders(s)) expect(NUMBER_KEYS).toContain(p);
  });

  it.each(GUIDE_CODES)("%s is written in its own language (franc)", (code) => {
    const prose = guideStrings(GUIDES[code].text).join(" ").replace(/\{\w+\}|Not found online|Found|Can't tell|Each required language, in detail|Fair Notice|How it works|CDE/g, " ");
    expect(ISO[code]).toContain(franc(prose, { minLength: 10, only: ["cmn", "vie", "hye", "eng", "spa"] }));
  });

  it.each(GUIDE_CODES)("%s keeps the English answer words, the law numbers and the 15", (code) => {
    const all = guideStrings(GUIDES[code].text).join("\n");
    for (const w of ["Found", "Not found online", "Can't tell", "Each required language, in detail", "Fair Notice", "48985", "48980", "15", "CDE", "2025–26"]) {
      expect(all).toContain(w);
    }
  });

  it.each([...GUIDE_CODES, "en"] as const)("%s never accuses a district", (code) => {
    const t: GuideText = code === "en" ? GUIDE_EN : GUIDES[code].text;
    const re = ACCUSING[code === "en" ? "en" : code];
    for (const s of guideStrings(t)) expect(s).not.toMatch(re);
  });

  it.each(GUIDE_CODES)("%s says it is a machine translation and says the posting-online line", (code) => {
    const t = GUIDES[code].text;
    expect(t.machineLabel.length).toBeGreaterThan(80);
    expect(t.machineLabel).not.toBe(GUIDE_EN.machineLabel);
    expect(t.notTheWholeStory.length).toBeGreaterThan(10);
    expect(guideStrings(t).join(" ")).toContain("AI");
  });

  it("English says the posting-online line and has no machine-translation claim to make about itself", () => {
    expect(GUIDE_EN.notTheWholeStory).toBe("Posting a notice online is not the only way a district can send it.");
    expect(GUIDE_EN.check.join(" ")).toContain("not the only way");
  });

  it("fillGuide fills known names and leaves unknown ones visible", () => {
    expect(fillGuide("{a} and {b}", { a: 1 })).toBe("1 and {b}");
  });

  it("alternates list the English guide and every translation by its lang tag", () => {
    const a = guideAlternates("vi");
    expect(a.canonical).toBe("/vi");
    expect(a.languages).toEqual({ en: "/parents", "zh-Hans": "/zh", vi: "/vi", hy: "/hy" });
  });

  it("the translation record docs/TRANSLATIONS-R2.md exists and names each language", () => {
    const file = join(process.cwd(), "docs", "TRANSLATIONS-R2.md");
    expect(existsSync(file)).toBe(true);
    const doc = readFileSync(file, "utf8");
    for (const name of ["Chinese", "Vietnamese", "Armenian"]) expect(doc).toContain(name);
  });
});

describe("parent guide numbers (live data)", () => {
  const live = join(process.cwd(), "public-data", "live");
  const has = existsSync(join(live, "manifest.json"));
  (has ? it : it.skip)("each language's numbers add up and match a second count from the raw rows", () => {
    const data = readDataSet(live);
    const tables = languageTables(data)!;
    for (const code of GUIDE_CODES) {
      const g = GUIDES[code];
      const row = tables.languages.find((l) => l.language === g.dataLanguage)!;
      // Second count, straight from the CDE-derived rows, not through languageTables.
      const rows = data.languageNeeds.filter((n) => n.level === "school" && n.meetsThreshold && writtenLanguage(n.language) === g.dataLanguage);
      expect(row.schools).toBe(new Set(rows.map((n) => n.cds)).size);
      expect(row.districts).toBe(new Set(rows.map((n) => n.districtCds)).size);
      expect(row.counts.Found + row.counts["Not found online"] + row.counts["Can't tell"] + row.counts.notChecked).toBe(row.districts);
      // The page says "I looked at those districts"; a district nobody checked must not be reported that way.
      expect(row.counts.notChecked).toBe(0);
    }
    expect(data.manifest.languageDataYear).toBe("2025-26");
  });

  (has ? it : it.skip)("Chinese, Vietnamese and Armenian are the top languages after Spanish by English learners at 15% schools, in that order", () => {
    const data = readDataSet(live);
    const el = new Map<string, number>();
    for (const n of data.languageNeeds) if (n.level === "school" && n.meetsThreshold) el.set(writtenLanguage(n.language), (el.get(writtenLanguage(n.language)) ?? 0) + n.el);
    const ranked = [...el].sort((a, b) => b[1] - a[1]).map(([l]) => l);
    expect(ranked.slice(0, 4)).toEqual(["Spanish", "Chinese", "Vietnamese", "Armenian"]);
  });
});
