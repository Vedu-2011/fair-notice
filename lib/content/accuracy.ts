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

/** bench/rescore-dec17.json: the same 80 pairs, re-scored against the fixed crawler (not a fresh blind test). */
export const RescoreFile = z.object({
  sample: z.number().int().positive(),
  table: z.record(z.string(), z.record(z.string(), z.number().int().nonnegative())),
});
export type RescoreFile = z.infer<typeof RescoreFile>;

/** bench/results-dec17.json: the fresh blind test on new pairs the fixes never saw. */
const FreshGroup = z.object({ pairs: z.number().int(), right: z.number().int(), wrong: z.number().int(), unsettled: z.number().int() });
export const FreshFile = z.object({
  scoredPairs: z.number().int().positive(),
  groups: z.object({ "Found-all": FreshGroup, "Not found online": FreshGroup }),
  /** Pairs in languages other than Spanish; when its Not found online group is empty, every such pair was Spanish. */
  groupsOther: z.object({ "Not found online": FreshGroup }).optional(),
});
export type FreshFile = z.infer<typeof FreshFile>;

/** Right out of settled (checkers said YES or NO) for one label. */
export type Settled = { right: number; settled: number };
export type FollowUp = { rescore: { found: Settled; notFound: Settled } | null; fresh: { pairs: number; found: Settled; notFound: Settled; nfAllSpanish: boolean } | null };

export function summarizeRescore(file: RescoreFile): FollowUp["rescore"] {
  const row = (label: string) => file.table[label] ?? {};
  const found = row("Found");
  const nf = row("Not found online");
  return {
    found: { right: found.YES ?? 0, settled: (found.YES ?? 0) + (found.NO ?? 0) },
    notFound: { right: nf.NO ?? 0, settled: (nf.NO ?? 0) + (nf.YES ?? 0) },
  };
}

export function summarizeFresh(file: FreshFile): FollowUp["fresh"] {
  const g = (x: z.infer<typeof FreshGroup>): Settled => ({ right: x.right, settled: x.right + x.wrong });
  const nfOther = file.groupsOther?.["Not found online"].pairs;
  return {
    pairs: file.scoredPairs,
    found: g(file.groups["Found-all"]),
    notFound: g(file.groups["Not found online"]),
    nfAllSpanish: nfOther === 0 && file.groups["Not found online"].pairs > 0,
  };
}

/** bench/rigor/results.json + swap.json: a second, separate AI reader re-read the first AI's labels (docs/RIGOR.md). */
const Agreement = z.object({ bothAnswered: z.number().int(), bothAgree: z.number().int() });
export const RigorResults = z.object({
  read: z.number().int().positive(),
  fields: z.object({
    kind: z.object({ ai1_vs_ai2: Agreement }),
    language: z.object({ ai1_vs_ai2: Agreement }),
    schoolYear: z.object({ ai1_vs_ai2: Agreement }),
  }),
});
export const RigorSwap = z.object({
  aiDependent: z.number().int(),
  pairsChanged: z.array(z.object({ published: z.string(), withSecondReader: z.string(), aiDependent: z.boolean() })),
});
export type AgreeCount = { agree: number; of: number };
export type AiCheck = {
  read: number;
  language: AgreeCount;
  year: AgreeCount;
  kind: AgreeCount;
  aiDependent: number;
  /** Marked answers that change when the second reader's labels are swapped in. */
  changedMarked: number;
  /** Answers that change but were not marked AI-dependent (0 means the marks caught every one). */
  changedUnmarked: number;
  /** Found answers that change either way. */
  foundChanged: number;
};

export function summarizeRigor(results: z.infer<typeof RigorResults>, swap: z.infer<typeof RigorSwap>): AiCheck {
  const agree = (a: z.infer<typeof Agreement>): AgreeCount => ({ agree: a.bothAgree, of: a.bothAnswered });
  const changed = swap.pairsChanged;
  return {
    read: results.read,
    language: agree(results.fields.language.ai1_vs_ai2),
    year: agree(results.fields.schoolYear.ai1_vs_ai2),
    kind: agree(results.fields.kind.ai1_vs_ai2),
    aiDependent: swap.aiDependent,
    changedMarked: changed.filter((c) => c.aiDependent).length,
    changedUnmarked: changed.filter((c) => !c.aiDependent).length,
    foundChanged: changed.filter((c) => c.published === "Found" || c.withSecondReader === "Found").length,
  };
}
