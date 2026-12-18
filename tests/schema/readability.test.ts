import { describe, expect, it } from "vitest";
import { readingLine } from "@/lib/content/readability";

const r = (x: Partial<{ pages: number; words: number; fkGrade: number | null; longSentencePct: number | null; fhScore: number | null }>) => ({
  readability: { pages: 30, words: 9000, fkGrade: null, longSentencePct: null, method: "test", ...x },
});

describe("readingLine", () => {
  it("says pages and grade in plain words", () => {
    expect(readingLine(r({ fkGrade: 9.4 }))).toBe("30 pages, reads at about grade 9.");
  });
  it("calls anything over grade 12 college level", () => {
    expect(readingLine(r({ fkGrade: 15.3, longSentencePct: 41.2 }))).toBe(
      "30 pages, very hard to read (college level). 41% of its sentences are longer than 25 words.",
    );
  });
  it("gives the Spanish score as a score, never a grade", () => {
    const line = readingLine(r({ fhScore: 54.2 }))!;
    expect(line).toBe("30 pages, has a Spanish reading ease score of 54 out of 100 (higher is easier).");
    expect(line).not.toMatch(/grade/);
  });
  it("says nothing when nothing was measured", () => {
    expect(readingLine({ readability: null })).toBeNull();
    expect(readingLine({})).toBeNull();
    expect(readingLine({ readability: { ...r({}).readability!, pages: 0 } })).toBeNull();
  });

  it("shows only the page count when no score fits the language", () => {
    expect(readingLine(r({}))).toBe("30 pages.");
  });
  it("never uses blaming words", () => {
    const line = readingLine(r({ fkGrade: 18, longSentencePct: 80 }))!;
    expect(line).not.toMatch(/fail|bad|poor|too hard|illegal/i);
  });
});

describe("very high grades (forms and tables, not prose)", () => {
  it("says college level with no number above grade 20", async () => {
    const { readingLine } = await import("@/lib/content/readability");
    const line = readingLine({ readability: { pages: 40, words: 9000, fkGrade: 72.4, longSentencePct: 50, method: "fk" } });
    expect(line).toContain("very hard to read (college level).");
    expect(line).not.toMatch(/grade 72/);
    const irvine = readingLine({ readability: { pages: 80, words: 30000, fkGrade: 17.2, longSentencePct: 43, method: "fk" } });
    expect(irvine).toContain("very hard to read (college level)");
    expect(irvine).not.toMatch(/grade 17/);
  });
});
