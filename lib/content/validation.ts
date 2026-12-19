// The R2 validation study (docs/VALIDATION-R2.md). Numbers are read from data/validation/r2-summary.json at build time, never typed in.
import { z } from "zod";

const Range = z.tuple([z.number(), z.number()]);
const Verdict = z.object({
  pairs: z.number().int().nonnegative(),
  agree: z.number().int().nonnegative(),
  agreeListedOnly: z.number().int().nonnegative(),
  agreeOpenedOrNone: z.number().int().nonnegative(),
  disagree: z.number().int().nonnegative(),
  unsettled: z.number().int().nonnegative(),
  settled: z.number().int().nonnegative(),
  precisionPct: z.number().nullable(),
  wilson95: Range.nullable(),
  precisionOpenedOnlyPct: z.number().nullable(),
  wilson95OpenedOnly: Range.nullable(),
});

export const ValidationFile = z.object({
  sample: z.number().int().positive(),
  seed: z.number().int(),
  quota: z.record(z.string(), z.number().int()),
  population: z.record(z.string(), z.number().int()),
  found: Verdict,
  notFound: Verdict,
  cantTell: z.object({
    pairs: z.number().int(),
    readerYes: z.number().int().nonnegative(),
    readerYesOpened: z.number().int().nonnegative(),
    readerNo: z.number().int().nonnegative(),
    readerCantCheck: z.number().int().nonnegative(),
    readerSettled: z.number().int().nonnegative(),
    hidPostedPct: z.number().nullable(),
    hidPostedWilson95: Range.nullable(),
  }),
  disagreementReview: z.record(z.string(), z.number().int().nonnegative()),
});
export type ValidationSummary = z.infer<typeof ValidationFile>;
export type ValidationVerdict = z.infer<typeof Verdict>;
