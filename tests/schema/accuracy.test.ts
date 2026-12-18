import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BenchResults, FreshFile, RescoreFile, summarizeAccuracy, summarizeFresh, summarizeRescore } from "@/lib/content/accuracy";

describe("accuracy headline", () => {
  it("counts the bench results the same way docs/ACCURACY.md does", () => {
    const raw = BenchResults.parse(JSON.parse(readFileSync(join(process.cwd(), "bench", "results.json"), "utf8")));
    const a = summarizeAccuracy(raw);
    expect(a.found.pairs + a.notFound.pairs + a.cantTell.pairs).toBe(a.scored);
    const doc = readFileSync(join(process.cwd(), "docs", "ACCURACY.md"), "utf8");
    expect(doc).toContain(`(${a.found.yes} of ${a.found.yes + a.found.no})`);
    expect(doc).toContain(`${a.notFound.no} of ${a.notFound.yes + a.notFound.no}`);
    expect(doc).toContain(`in half the cases (${a.cantTell.yes} of ${a.cantTell.pairs})`);
  });
});

describe("Dec 17 follow-ups on /method", () => {
  const bench = (name: string): unknown => JSON.parse(readFileSync(join(process.cwd(), "bench", name), "utf8"));
  const doc = readFileSync(join(process.cwd(), "docs", "ACCURACY.md"), "utf8");

  it("re-score of the same pairs: right out of settled, as ACCURACY.md says", () => {
    const r = summarizeRescore(RescoreFile.parse(bench("rescore-dec17.json")));
    expect(r).not.toBeNull();
    expect(r!.found.right).toBeLessThanOrEqual(r!.found.settled);
    // ACCURACY.md: the re-score showed 5 of 33 Not found online pairs were posted.
    expect(doc).toContain(`${r!.notFound.settled - r!.notFound.right} of ${r!.notFound.settled}`);
  });

  it("fresh blind test: right out of settled, matching the table in ACCURACY.md", () => {
    const f = summarizeFresh(FreshFile.parse(bench("results-dec17.json")));
    expect(f).not.toBeNull();
    expect(doc).toContain(`(${f!.found.right} of ${f!.found.settled})`);
    expect(doc).toContain(`(${f!.notFound.right} of ${f!.notFound.settled})`);
  });
});
