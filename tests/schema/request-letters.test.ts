import { describe, expect, it } from "vitest";
import { franc } from "franc-all";
import { fillLetter, letterLangFor, lettersFor, REQUEST_LETTERS } from "@/lib/content/request-letters";

// Strip the parts every letter shares (law numbers, district name, "PDF") so the language identifier sees only the prose.
const prose = (s: string) => s.replace(/\{district\}|PDF|\d+|California|Education Code|Code of Regulations|title|section/g, " ");

describe("request letters", () => {
  it.each(REQUEST_LETTERS.map((l) => [l.label, l] as const))("%s is detected as its own language by code", (_label, l) => {
    if (l.check.by === "franc") {
      expect(l.check.iso).toContain(franc(prose(l.body), { minLength: 10 }));
      return;
    }
    const words = new Set(prose(l.body).toLowerCase().split(/[^a-z]+/));
    expect(l.check.words.filter((w) => words.has(w))).toEqual(l.check.words);
    expect(franc(prose(l.body), { minLength: 10 })).not.toBe("eng");
  });

  it("every letter cites EC 48985, 5 CCR 11316 and EC 48980, and names the district", () => {
    for (const l of REQUEST_LETTERS) {
      expect(l.body).toContain("48985");
      expect(l.body).toContain("11316");
      expect(l.body).toContain("48980");
      expect(fillLetter(l, "Sample Valley Unified")).toContain("Sample Valley Unified");
    }
  });

  it("keeps an English district name in one piece inside right-to-left letters", () => {
    for (const l of REQUEST_LETTERS) {
      const filled = fillLetter(l, "Sample Valley Unified");
      if (l.dir === "rtl") expect(filled).toContain("\u2068Sample Valley Unified\u2069");
      else expect(filled).not.toMatch(/[\u2068\u2069]/);
    }
  });

  it("never says illegal, noncompliant or violates", () => {
    for (const l of REQUEST_LETTERS) expect(`${l.subject} ${l.body}`).not.toMatch(/illegal|noncompliant|violat/i);
  });

  it("only English is marked as not machine-translated", () => {
    expect(REQUEST_LETTERS.filter((l) => !l.machineTranslated).map((l) => l.lang)).toEqual(["en"]);
  });

  it("puts the district's required languages first and lists ones with no letter", () => {
    const r = lettersFor(["Spanish", "Filipino (Pilipino or Tagalog)", "Khmer (Cambodian)"]);
    expect(r.required.map((l) => l.lang)).toEqual(["es", "tl"]);
    expect(r.missing).toEqual(["Khmer (Cambodian)"]);
    expect(r.other.map((l) => l.lang)).toContain("en");
    expect(lettersFor(["Mandarin (Putonghua)"]).required.map((l) => l.lang)).toEqual(["zh-Hans", "zh-Hant"]);
  });

  it("keeps the order of the required languages, so the box opens on the first one", () => {
    expect(lettersFor(["Chinese", "Spanish"]).required.map((l) => l.lang)).toEqual(["zh-Hans", "zh-Hant", "es"]);
  });

  it("'Get the letter' picks the right letter for each language name", () => {
    expect(letterLangFor("Spanish")).toBe("es");
    expect(letterLangFor("Chinese")).toBe("zh-Hans");
    expect(letterLangFor("Mandarin (Putonghua)")).toBe("zh-Hans");
    expect(letterLangFor("Chinese (Traditional)")).toBe("zh-Hant");
    expect(letterLangFor("Cantonese")).toBe("zh-Hant");
    expect(letterLangFor("Khmer (Cambodian)")).toBeNull();
  });
});
