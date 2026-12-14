import { z } from "zod";
import { CdsCode, SourceRef } from "./common";

export const District = z.object({
  cds: CdsCode.refine((v) => v.endsWith("0000000"), "District CDS code ends in 0000000"),
  name: z.string().min(1),
  county: z.string().min(1),
  /** City of the district office (CDE school directory), when known. Used by search. */
  city: z.string().min(1).optional(),
  enrollment: z.number().int().nonnegative(),
  source: SourceRef,
});
export type District = z.infer<typeof District>;

export const School = z.object({
  cds: CdsCode.refine((v) => !v.endsWith("0000000"), "School CDS code must not end in 0000000"),
  districtCds: District.shape.cds,
  name: z.string().min(1),
  city: z.string().min(1).optional(),
  enrollment: z.number().int().nonnegative(),
  source: SourceRef,
});
export type School = z.infer<typeof School>;
