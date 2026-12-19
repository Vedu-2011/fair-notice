import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { ValidationFile } from "@/lib/content/validation";

const raw = (name: string): string => readFileSync(join(process.cwd(), "data", "validation", name), "utf8");

describe("R2 validation summary", () => {
  const v = ValidationFile.parse(JSON.parse(raw("r2-summary.json")));
  const rows = raw("r2.csv").trim().split("\n").slice(1);

  it("covers the 120 drawn pairs, split the way the quota says", () => {
    expect(v.sample).toBe(120);
    expect(v.found.pairs + v.notFound.pairs + v.cantTell.pairs).toBe(v.sample);
    expect(rows.length).toBe(v.sample);
    expect(v.found.pairs).toBe(v.quota.Found);
    expect(v.notFound.pairs).toBe(v.quota["Not found online"]);
  });

  it("takes every Not found online answer there is (the quota cannot be larger than the population)", () => {
    expect(v.quota["Not found online"]).toBeLessThanOrEqual(v.population["Not found online"]);
  });

  it("adds up: agree + disagree + unsettled is the number of pairs", () => {
    for (const d of [v.found, v.notFound]) {
      expect(d.agree + d.disagree + d.unsettled).toBe(d.pairs);
      expect(d.settled).toBe(d.agree + d.disagree);
      expect(d.agreeListedOnly + d.agreeOpenedOrNone).toBe(d.agree);
    }
  });

  it("keeps every precision inside its Wilson range", () => {
    for (const d of [v.found, v.notFound]) {
      if (d.precisionPct === null || d.wilson95 === null) continue;
      expect(d.wilson95[0]).toBeLessThanOrEqual(d.precisionPct);
      expect(d.wilson95[1]).toBeGreaterThanOrEqual(d.precisionPct);
    }
  });

  it("counts the disagreements that were reviewed by hand", () => {
    const reviewed = Object.values(v.disagreementReview).reduce((a, b) => a + b, 0);
    expect(reviewed).toBe(v.found.disagree + v.notFound.disagree);
  });
});
