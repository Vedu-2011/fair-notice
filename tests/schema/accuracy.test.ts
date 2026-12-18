import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  BenchResults,
  FreshFile,
  RescoreFile,
  RigorResults,
  RigorSwap,
  summarizeAccuracy,
  summarizeFresh,
  summarizeRescore,
  summarizeRigor,
} from "@/lib/content/accuracy";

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

  it("says every Not found online pair was Spanish only when the file shows it", () => {
    const g = { pairs: 3, right: 2, wrong: 1, unsettled: 0 };
    const base = { scoredPairs: 5, groups: { "Found-all": g, "Not found online": g } };
    expect(summarizeFresh(FreshFile.parse({ ...base, groupsOther: { "Not found online": { ...g, pairs: 0 } } }))!.nfAllSpanish).toBe(true);
    expect(summarizeFresh(FreshFile.parse({ ...base, groupsOther: { "Not found online": g } }))!.nfAllSpanish).toBe(false);
    expect(summarizeFresh(FreshFile.parse(base))!.nfAllSpanish).toBe(false);
  });
});

describe("second-reader check of the AI labels (bench/rigor)", () => {
  const agree = (bothAgree: number, bothAnswered: number) => ({ ai1_vs_ai2: { bothAgree, bothAnswered } });
  const results = RigorResults.parse({ read: 900, fields: { kind: agree(627, 900), language: agree(573, 578), schoolYear: agree(178, 180) } });
  const change = (published: string, withSecondReader: string, aiDependent: boolean) => ({ published, withSecondReader, aiDependent });

  it("counts marked, unmarked and Found changes from swap.json", () => {
    const swap = RigorSwap.parse({
      aiDependent: 13,
      pairsChanged: [change("Not found online", "Can't tell", true), change("Can't tell", "Not found online", true)],
    });
    expect(summarizeRigor(results, swap)).toEqual({
      read: 900,
      language: { agree: 573, of: 578 },
      year: { agree: 178, of: 180 },
      kind: { agree: 627, of: 900 },
      aiDependent: 13,
      changedMarked: 2,
      changedUnmarked: 0,
      foundChanged: 0,
    });
  });

  it("an unmarked change or a Found change is counted, never hidden", () => {
    const swap = RigorSwap.parse({ aiDependent: 13, pairsChanged: [change("Found", "Can't tell", false)] });
    const c = summarizeRigor(results, swap);
    expect(c.changedUnmarked).toBe(1);
    expect(c.foundChanged).toBe(1);
  });
});
