import { z } from "zod";
import { CdsCode, Url } from "./common";

export const VERDICTS = ["Found", "Not found online", "Can't tell"] as const;
export const Verdict = z.enum(VERDICTS);
export type Verdict = z.infer<typeof Verdict>;

export const Evidence = z.object({
  kind: z.enum(["notice", "page-checked", "note"]),
  /** id of a Notice when kind is "notice". */
  noticeId: z.string().min(1).optional(),
  url: Url.optional(),
  text: z.string().min(1),
});

/** One (district, required language) answer. Code decides the verdict; AI only proposes labels. */
export const Finding = z
  .object({
    districtCds: CdsCode,
    language: z.string().min(1),
    verdict: Verdict,
    reason: z.string().min(1),
    evidence: z.array(Evidence),
  })
  .superRefine((f, ctx) => {
    if (f.verdict === "Found" && !f.evidence.some((e) => e.kind === "notice" && e.noticeId)) {
      ctx.addIssue({ code: "custom", path: ["evidence"], message: '"Found" needs at least one notice as evidence' });
    }
    if (f.verdict === "Not found online" && !f.evidence.some((e) => e.kind === "page-checked")) {
      ctx.addIssue({ code: "custom", path: ["evidence"], message: '"Not found online" needs at least one page that was checked' });
    }
  });
export type Finding = z.infer<typeof Finding>;
