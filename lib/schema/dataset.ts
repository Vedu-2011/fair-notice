import { z } from "zod";
import { IsoDateTime, SchoolYear } from "./common";
import { District, School } from "./district";
import { LanguageNeed } from "./language-need";
import { Notice } from "./notice";
import { Finding } from "./finding";

export const DATA_SETS = ["sample", "live"] as const;
export const DataSetName = z.enum(DATA_SETS);
export type DataSetName = z.infer<typeof DataSetName>;

/** public-data/<set>/manifest.json */
export const Manifest = z.object({
  version: z.literal(1),
  set: DataSetName,
  madeUp: z.boolean(),
  publishedAt: IsoDateTime,
  /** School year of the CDE language counts used for the 15% rule. */
  languageDataYear: SchoolYear,
  /** First and last time a district site was checked. */
  checkedFrom: IsoDateTime,
  checkedTo: IsoDateTime,
  sources: z.array(z.object({ name: z.string().min(1), file: z.string().min(1), year: SchoolYear })).min(1),
});
export type Manifest = z.infer<typeof Manifest>;

/** The published files, one per array. */
export const DATA_FILES = {
  manifest: "manifest.json",
  districts: "districts.json",
  schools: "schools.json",
  languageNeeds: "language-needs.json",
  notices: "notices.json",
  findings: "findings.json",
} as const;

export const DataSet = z
  .object({
    manifest: Manifest,
    districts: z.array(District),
    schools: z.array(School),
    languageNeeds: z.array(LanguageNeed),
    notices: z.array(Notice),
    findings: z.array(Finding),
  })
  .superRefine((d, ctx) => {
    const districtIds = new Set(d.districts.map((x) => x.cds));
    const noticeIds = new Set(d.notices.map((x) => x.id));
    const check = (ok: boolean, path: (string | number)[], message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path, message });
    };
    check(districtIds.size === d.districts.length, ["districts"], "duplicate district CDS code");
    check(noticeIds.size === d.notices.length, ["notices"], "duplicate notice id");
    d.schools.forEach((s, i) => check(districtIds.has(s.districtCds), ["schools", i], `unknown district ${s.districtCds}`));
    d.languageNeeds.forEach((n, i) => check(districtIds.has(n.districtCds), ["languageNeeds", i], `unknown district ${n.districtCds}`));
    d.notices.forEach((n, i) => check(districtIds.has(n.districtCds), ["notices", i], `unknown district ${n.districtCds}`));
    const seen = new Set<string>();
    d.findings.forEach((f, i) => {
      check(districtIds.has(f.districtCds), ["findings", i], `unknown district ${f.districtCds}`);
      const key = `${f.districtCds}|${f.language}`;
      check(!seen.has(key), ["findings", i], `two findings for ${key}`);
      seen.add(key);
      f.evidence.forEach((e, j) => {
        if (e.noticeId) check(noticeIds.has(e.noticeId), ["findings", i, "evidence", j], `unknown notice ${e.noticeId}`);
      });
    });
  });
export type DataSet = z.infer<typeof DataSet>;
