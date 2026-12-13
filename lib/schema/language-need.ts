import { z } from "zod";
import { CdsCode, SourceRef } from "./common";

/** EC 48985: 15 percent or more of a school's pupils speak one primary language other than English. */
export const THRESHOLD_PERCENT = 15;

/**
 * One language at one school (or a district total). Counts come straight from CDE files;
 * percent = (el + fep) / enrollment * 100 and must match those counts.
 */
export const LanguageNeed = z
  .object({
    level: z.enum(["school", "district"]),
    cds: CdsCode,
    districtCds: CdsCode,
    language: z.string().min(1),
    el: z.number().int().nonnegative(),
    fep: z.number().int().nonnegative(),
    enrollment: z.number().int().positive(),
    percent: z.number().min(0).max(100),
    meetsThreshold: z.boolean(),
    source: SourceRef,
  })
  .superRefine((n, ctx) => {
    const expected = ((n.el + n.fep) / n.enrollment) * 100;
    if (Math.abs(expected - n.percent) > 0.05) {
      ctx.addIssue({ code: "custom", path: ["percent"], message: `percent ${n.percent} does not match counts (${expected.toFixed(2)})` });
    }
    if (n.meetsThreshold !== expected >= THRESHOLD_PERCENT) {
      ctx.addIssue({ code: "custom", path: ["meetsThreshold"], message: "meetsThreshold does not match the 15% rule" });
    }
    if (n.level === "district" && n.cds !== n.districtCds) {
      ctx.addIssue({ code: "custom", path: ["cds"], message: "a district-level row uses the district CDS code" });
    }
  });
export type LanguageNeed = z.infer<typeof LanguageNeed>;
