import "server-only";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { DATA_FILES, DataSet, DataSetName } from "@/lib/schema";
import { PdfUaRules } from "@/lib/content/pdfua-rules";

/** FN_DATA=sample|live picks the folder under public-data/. Default: sample. */
export function dataSetName(): DataSetName {
  const parsed = DataSetName.safeParse(process.env.FN_DATA ?? "sample");
  if (!parsed.success) throw new Error(`FN_DATA must be "sample" or "live" (got "${process.env.FN_DATA}")`);
  return parsed.data;
}

export function readDataSet(dir: string): DataSet {
  const read = (file: string) => JSON.parse(readFileSync(join(dir, file), "utf8"));
  return DataSet.parse({
    manifest: read(DATA_FILES.manifest),
    districts: read(DATA_FILES.districts),
    schools: read(DATA_FILES.schools),
    languageNeeds: read(DATA_FILES.languageNeeds),
    notices: read(DATA_FILES.notices),
    findings: read(DATA_FILES.findings),
  });
}

let cached: DataSet | null = null;

/** The published data set, read once and checked against the zod contracts. */
export function getData(): DataSet {
  if (!cached) cached = readDataSet(join(process.cwd(), "public-data", dataSetName()));
  return cached;
}

let rulesCache: PdfUaRules | null | undefined;

/** Most common failed PDF/UA rules (pdfua-rules.json). null when the publish step has not written that file. */
export function getPdfUaRules(): PdfUaRules | null {
  if (rulesCache === undefined) {
    const file = join(process.cwd(), "public-data", dataSetName(), "pdfua-rules.json");
    rulesCache = existsSync(file) ? PdfUaRules.parse(JSON.parse(readFileSync(file, "utf8"))) : null;
  }
  return rulesCache;
}

let thumbsCache: Set<string> | undefined;

/**
 * Notice ids that have a small first-page picture at /thumbs/<id>.webp (thumbs.json, made by
 * scripts/thumbs/make-thumbs.py). Empty when the file is missing: the page then draws a plain page instead.
 */
export function getThumbIds(): Set<string> {
  if (thumbsCache === undefined) {
    const file = join(process.cwd(), "public-data", dataSetName(), "thumbs.json");
    const ids: unknown = existsSync(file) ? JSON.parse(readFileSync(file, "utf8")) : [];
    thumbsCache = new Set(Array.isArray(ids) ? ids.filter((x): x is string => typeof x === "string" && /^[a-z0-9-]+$/i.test(x)) : []);
  }
  return thumbsCache;
}
