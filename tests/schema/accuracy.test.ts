import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { BenchResults, summarizeAccuracy } from "@/lib/content/accuracy";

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
