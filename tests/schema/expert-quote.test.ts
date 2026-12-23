import { describe, expect, it } from "vitest";
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DUFF_QUOTES, KIMMONS_QUOTE, LAZAR_2017 } from "@/lib/content/expert-quote";
import { getMessages } from "@/messages";

describe("expert quote", () => {
  it("is word for word what Prof. Kimmons wrote (never edit it)", () => {
    expect(KIMMONS_QUOTE.text).toBe(
      "Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective",
    );
    expect(`${KIMMONS_QUOTE.name}, ${KIMMONS_QUOTE.org}`).toBe("Royce Kimmons, PhD, Brigham Young University");
  });

  it("Duff Johnson's two quotes and credit are word for word what he approved on Dec 23 2026 (never edit them)", () => {
    expect(DUFF_QUOTES.texts).toEqual([
      "I applaud your efforts to hold these agencies to account for accessible content!",
      "Equally, the number of failures reported by an automated validator is not, by itself, a reliable measure of the document's accessibility. A single failure can render a document unusable, while dozens of technical failures might have little immediately discernible effect.",
    ]);
    expect(DUFF_QUOTES.credit).toBe("Duff Johnson, CEO, PDF Association (email to the author, December 2026)");
  });

  it("the experts section describes everyone but Kimmons and Duff Johnson by field only (Lazar's paper is cited from lib/content only), in both languages", () => {
    for (const lang of ["en", "es"] as const) {
      const w = getMessages(lang).research.experts;
      expect(w.others).toHaveLength(2);
      for (const o of w.others) {
        expect(o.said.length).toBeGreaterThan(40);
        expect(o.changed.length).toBeGreaterThan(40);
      }
    }
    // No other expert's name in any words file or page component (their names live only in docs/FEEDBACK.md).
    const files = [
      ...["en", "es"].flatMap((l) => readdirSync(join(process.cwd(), "messages", l)).map((f) => join("messages", l, f))),
      ...readdirSync(join(process.cwd(), "components", "research")).map((f) => join("components", "research", f)),
      join("components", "pages", "research-page.tsx"),
      join("components", "pages", "method-page.tsx"),
    ];
    for (const f of files) {
      const text = readFileSync(join(process.cwd(), f), "utf8");
      expect(text, f).not.toMatch(/Umansky|Duff Johnson|Sugarman|Curry|Lazar/) // Duff's name lives only in lib/content;
    }
  });

  it("cites the plain-checks paper by its real DOI (checked against Crossref)", () => {
    expect(LAZAR_2017.doi).toBe("10.1145/2993420");
    expect(LAZAR_2017.url).toBe("https://doi.org/10.1145/2993420");
    expect(LAZAR_2017.text).toContain("Making the Field of Computing More Inclusive");
    expect(LAZAR_2017.text).toContain("Communications of the ACM, 60(3)");
  });
});
