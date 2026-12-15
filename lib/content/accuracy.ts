// The blind accuracy check (docs/ACCURACY.md). Numbers are counted from bench/results.json at build time, never typed in.
import { z } from "zod";

export const BenchResults = z.object({
  scored: z.number().int().positive(),
  rows: z.array(
    z.object({
      id: z.string().min(1),
      crawl: z.enum(["Found", "Not found online", "Can't tell"]),
      consensus: z.enum(["YES", "NO", "CANT_CHECK"]),
    }),
  ),
});
export type BenchResults = z.infer<typeof BenchResults>;

export type VerdictCheck = { pairs: number; yes: number; no: number; cantCheck: number };
export type Accuracy = { scored: number; found: VerdictCheck; notFound: VerdictCheck; cantTell: VerdictCheck };

function tally(rows: BenchResults["rows"], crawl: BenchResults["rows"][number]["crawl"]): VerdictCheck {
  const mine = rows.filter((r) => r.crawl === crawl);
  return {
    pairs: mine.length,
    yes: mine.filter((r) => r.consensus === "YES").length,
    no: mine.filter((r) => r.consensus === "NO").length,
    cantCheck: mine.filter((r) => r.consensus === "CANT_CHECK").length,
  };
}

export function summarizeAccuracy(results: BenchResults): Accuracy {
  return {
    scored: results.scored,
    found: tally(results.rows, "Found"),
    notFound: tally(results.rows, "Not found online"),
    cantTell: tally(results.rows, "Can't tell"),
  };
}
