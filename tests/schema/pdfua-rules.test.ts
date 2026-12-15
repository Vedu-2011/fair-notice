import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { PdfUaRules, plainRule, PLAIN_RULE } from "@/lib/content/pdfua-rules";

describe("pdfua-rules", () => {
  it("the sample file passes the contract", () => {
    const rules = PdfUaRules.parse(JSON.parse(readFileSync(join(process.cwd(), "public-data/sample/pdfua-rules.json"), "utf8")));
    expect(rules.rules.length).toBeGreaterThan(0);
    expect(rules.rules.every((r) => r.pdfsFailing <= rules.tested)).toBe(true);
  });
  it("uses plain words when it has them, veraPDF's own text otherwise", () => {
    expect(plainRule("7.3-1", "Figure tags shall include...")).toBe(PLAIN_RULE["7.3-1"]);
    expect(plainRule("1.2-3", "Original text")).toBe("Original text");
  });
  it("plain words never blame", () => {
    for (const line of Object.values(PLAIN_RULE)) expect(line).not.toMatch(/illegal|violat|noncompliant|fail/i);
  });
});
