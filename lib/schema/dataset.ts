import { z } from "zod";
import { IsoDateTime, SchoolYear, writtenLanguage } from "./common";
import { District, School } from "./district";
import { LanguageNeed } from "./language-need";
import { countsAsAnnualNotice, countsAsLinkOnlyNotice, Notice } from "./notice";
import { Finding } from "./finding";

export const DATA_SETS = ["sample", "live"] as const;
export const DataSetName = z.enum(DATA_SETS);
export type DataSetName = z.infer<typeof DataSetName>;

/**
 * "full": CDE language counts are in, so required languages and findings are published.
 * "pending": CDE files not downloaded yet — only districts, notices and PDF checks. No language needs, no findings.
 */
export const LanguageDataMode = z.enum(["full", "pending"]);
export type LanguageDataMode = z.infer<typeof LanguageDataMode>;

/** public-data/<set>/manifest.json */
export const Manifest = z.object({
  version: z.literal(1),
  set: DataSetName,
  madeUp: z.boolean(),
  publishedAt: IsoDateTime,
  languageData: LanguageDataMode.default("full"),
  /** School year of the CDE language counts used for the 15% rule. null only while languageData is "pending". */
  languageDataYear: SchoolYear.nullable(),
  /** First and last time a district site was checked. */
  checkedFrom: IsoDateTime,
  checkedTo: IsoDateTime,
  sources: z.array(z.object({ name: z.string().min(1), file: z.string().min(1), year: SchoolYear })).min(1),
  /** Counts the publish step computed (shown only as a cross-check; the site recounts from the rows). */
  summary: z.record(z.string(), z.number()).optional(),
  /** AI labeling run: model, how many items it labeled, how many of its labels code overrode. */
  ai: z
    .object({
      model: z.string().min(1),
      labeled: z.number().int().nonnegative(),
      overriddenByCode: z.number().int().nonnegative().optional(),
      note: z.string().optional(),
    })
    .optional(),
}).refine((m) => m.languageData === "pending" || m.languageDataYear !== null, {
  path: ["languageDataYear"],
  message: "full language data needs the CDE data year",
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
    const schoolDistrict = new Map(d.schools.map((s) => [s.cds, s.districtCds]));
    const noticesById = new Map(d.notices.map((x) => [x.id, x]));
    const noticeIds = new Set(noticesById.keys());
    const check = (ok: boolean, path: (string | number)[], message: string) => {
      if (!ok) ctx.addIssue({ code: "custom", path, message });
    };
    if (d.manifest.languageData === "pending") {
      check(d.languageNeeds.length === 0, ["languageNeeds"], "language data is pending, so no language rows may be published");
      check(d.findings.length === 0, ["findings"], "language data is pending, so no findings may be published");
    }
    check(districtIds.size === d.districts.length, ["districts"], "duplicate district CDS code");
    check(noticeIds.size === d.notices.length, ["notices"], "duplicate notice id");
    d.schools.forEach((s, i) => check(districtIds.has(s.districtCds), ["schools", i], `unknown district ${s.districtCds}`));
    const needKeys = new Set<string>();
    const required = new Set<string>();
    d.languageNeeds.forEach((n, i) => {
      check(districtIds.has(n.districtCds), ["languageNeeds", i], `unknown district ${n.districtCds}`);
      if (n.level === "school") {
        check(schoolDistrict.get(n.cds) === n.districtCds, ["languageNeeds", i], `school ${n.cds} is not a known school of ${n.districtCds}`);
        if (n.meetsThreshold) required.add(`${n.districtCds}|${n.language}`);
      }
      const key = `${n.level}|${n.cds}|${n.language}`;
      check(!needKeys.has(key), ["languageNeeds", i], `duplicate language row ${key}`);
      needKeys.add(key);
    });
    d.notices.forEach((n, i) => check(districtIds.has(n.districtCds), ["notices", i], `unknown district ${n.districtCds}`));
    const seen = new Set<string>();
    d.findings.forEach((f, i) => {
      check(districtIds.has(f.districtCds), ["findings", i], `unknown district ${f.districtCds}`);
      const key = `${f.districtCds}|${f.language}`;
      check(!seen.has(key), ["findings", i], `two findings for ${key}`);
      check(required.has(key), ["findings", i], `finding for ${key} but no school there is at 15%`);
      seen.add(key);
      f.evidence.forEach((e, j) => {
        if (!e.noticeId) return;
        const n = noticesById.get(e.noticeId);
        check(!!n, ["findings", i, "evidence", j], `unknown notice ${e.noticeId}`);
        if (!n || f.verdict !== "Found") return;
        const lang = n.languageDetected ?? n.languageClaimed;
        check(n.districtCds === f.districtCds, ["findings", i, "evidence", j], `notice ${n.id} belongs to another district`);
        if (f.evidenceBasis === "link-only") {
          check(countsAsLinkOnlyNotice(n), ["findings", i, "evidence", j], `notice ${n.id} is not a link-only 2026-27 or 2025-26 annual notice or handbook`);
        } else {
          check(countsAsAnnualNotice(n), ["findings", i, "evidence", j], `notice ${n.id} is not a 2026-27 or 2025-26 annual notice`);
        }
        check(!!lang && writtenLanguage(lang) === writtenLanguage(f.language), ["findings", i, "evidence", j], `notice ${n.id} is in ${lang}, not ${f.language}`);
      });
    });
  });
export type DataSet = z.infer<typeof DataSet>;
