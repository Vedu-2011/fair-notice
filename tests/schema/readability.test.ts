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
      "30 pages, reads at college level (about grade 15). 41% of its sentences are longer than 25 words.",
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
