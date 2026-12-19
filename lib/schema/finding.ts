import { z } from "zod";
import { CdsCode, Url } from "./common";

export const VERDICTS = ["Found", "Not found online", "Can't tell"] as const;
export const Verdict = z.enum(VERDICTS);
export type Verdict = z.infer<typeof Verdict>;

/** How a "Found" was shown. "opened": I read the file and its language. "link-only": a link on the district's page names the language and a current year; the file was not opened. */
export const EVIDENCE_BASES = ["opened", "link-only"] as const;
export const EvidenceBasis = z.enum(EVIDENCE_BASES);
export type EvidenceBasis = z.infer<typeof EvidenceBasis>;

/** Where a "Found" notice was found: the district's own notice page, a parent or student handbook, or a school's own site. */
export const FOUND_WHERES = ["district page", "handbook", "school site"] as const;
export const FoundWhere = z.enum(FOUND_WHERES);
export type FoundWhere = z.infer<typeof FoundWhere>;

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
    /** Only on "Found". Missing = the older data, same as "opened". (Named evidenceBasis: `evidence` is already the list of proofs.) */
    evidenceBasis: EvidenceBasis.optional(),
    /** Only on "Found". Where the notice was found (the district page wins, then a handbook, then a school site). Missing = the older data. */
    foundWhere: FoundWhere.optional(),
    /** True when code alone, with no AI label, would give a different verdict (publish.py re-runs the rule without the AI's
     * kind / school year / language answers). Missing = the older data, not checked. */
    aiDependent: z.boolean().optional(),
    reason: z.string().min(1),
    evidence: z.array(Evidence),
  })
  .superRefine((f, ctx) => {
    if (f.verdict === "Found" && !f.evidence.some((e) => e.kind === "notice" && e.noticeId)) {
      ctx.addIssue({ code: "custom", path: ["evidence"], message: '"Found" needs at least one notice as evidence' });
    }
    if (f.evidenceBasis && f.verdict !== "Found") {
      ctx.addIssue({ code: "custom", path: ["evidenceBasis"], message: "evidenceBasis only belongs on a Found finding" });
    }
    if (f.foundWhere && f.verdict !== "Found") {
      ctx.addIssue({ code: "custom", path: ["foundWhere"], message: "foundWhere only belongs on a Found finding" });
    }
    if (f.verdict === "Not found online" && !f.evidence.some((e) => e.kind === "page-checked")) {
      ctx.addIssue({ code: "custom", path: ["evidence"], message: '"Not found online" needs at least one page that was checked' });
    }
  });
export type Finding = z.infer<typeof Finding>;
