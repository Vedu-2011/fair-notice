import { describe, expect, it, vi } from "vitest";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { accessFacts, languageFacts } = await import("@/lib/data/facts");

const sample = readDataSet(join(process.cwd(), "public-data", "sample"));

describe("home facts on the sample set", () => {
  it("counts parent-rights PDFs, tags, PDF/UA passes and robots skips", () => {
    const a = accessFacts(sample);
    const rights = sample.notices.filter((n) => n.kind === "annual-parent-rights" && n.pdf);
    expect(a.pdfsChecked).toBe(rights.length);
    expect(a.tagged).toBe(rights.filter((n) => n.pdf!.tagged).length);
    expect(a.pdfUaPassed).toBe(1);
    expect(a.skippedRobots).toBe(0);
  });

  it("adds up the language verdicts", () => {
    const l = languageFacts(sample)!;
    expect(l.found + l.notFound + l.cantTell + l.notChecked).toBe(l.required);
    expect(l.spanish.required + l.otherThanSpanish.required).toBe(l.required);
    expect(l.found).toBe(sample.findings.filter((f) => f.verdict === "Found").length);
  });

  it("shows no language number while language data is pending", () => {
    const pending = { ...sample, manifest: { ...sample.manifest, languageData: "pending" as const } };
    expect(languageFacts(pending)).toBeNull();
  });
});
