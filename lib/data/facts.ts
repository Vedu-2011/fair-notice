// The two home-page facts, counted from the published rows (never typed).
import { countsAsAnnualNotice, type DataSet, type Notice } from "@/lib/schema";
import { requiredLanguages } from "./derive";

export type AccessFacts = {
  /** Annual parent rights notices that are PDFs and were opened and checked. */
  pdfsChecked: number;
  tagged: number;
  /** Of pdfsChecked, how many had the full PDF/UA-1 test run, and how many passed. */
  pdfUaTested: number;
  pdfUaPassed: number;
  /** PDFs not downloaded because the site's robots.txt asked robots not to. */
  skippedRobots: number;
  districtsWithCurrentNotice: number;
};

/** Extra numbers that explain the PDF/UA result. Always counted from the rows. */
export type AccessDetail = {
  /** Checked PDFs with no title set. */
  untitled: number;
  /** Middle number of failed PDF/UA rules among the PDFs that failed it (null when none were tested). */
  typicalFailedRules: number | null;
};

const isParentRights = (n: Notice) => n.kind === "annual-parent-rights";

/** Counted from the published rows. Used by the tests as the independent recount of the manifest. */
export function countAccessFacts(data: DataSet): AccessFacts {
  const rights = data.notices.filter(isParentRights);
  const pdfs = rights.flatMap((n) => (n.pdf ? [n.pdf] : []));
  const tested = pdfs.filter((p) => p.verapdf);
  return {
    pdfsChecked: pdfs.length,
    tagged: pdfs.filter((p) => p.tagged).length,
    pdfUaTested: tested.length,
    pdfUaPassed: tested.filter((p) => p.verapdf?.passed).length,
    skippedRobots: rights.filter((n) => n.checkSkipped === "robots").length,
    districtsWithCurrentNotice: new Set(data.notices.filter(countsAsAnnualNotice).map((n) => n.districtCds)).size,
  };
}

const MANIFEST_KEYS = {
  pdfsChecked: "heroPdfsChecked",
  tagged: "heroPdfsTagged",
  pdfUaTested: "heroPdfUaTested",
  pdfUaPassed: "heroPdfUaPassed",
  skippedRobots: "heroSkippedRobots",
  districtsWithCurrentNotice: "districtsWithCurrentNotice",
} as const satisfies Record<keyof AccessFacts, string>;

/**
 * The home page facts. The publish step writes them into manifest.summary; the page reads them from there so the
 * site and the published numbers cannot drift apart. A data set without those keys (the sample) is counted from the rows.
 */
export function accessFacts(data: DataSet): AccessFacts {
  const summary = data.manifest.summary;
  const keys = Object.entries(MANIFEST_KEYS) as [keyof AccessFacts, string][];
  if (summary && keys.every(([, k]) => typeof summary[k] === "number")) {
    return Object.fromEntries(keys.map(([field, k]) => [field, summary[k]])) as AccessFacts;
  }
  return countAccessFacts(data);
}

export function accessDetail(data: DataSet): AccessDetail {
  const pdfs = data.notices.filter(isParentRights).flatMap((n) => (n.pdf ? [n.pdf] : []));
  const failed = pdfs.flatMap((p) => (p.verapdf && !p.verapdf.passed ? [p.verapdf.failedRules] : [])).sort((a, b) => a - b);
  return {
    untitled: pdfs.filter((p) => !p.titleSet).length,
    typicalFailedRules: failed.length ? failed[Math.floor((failed.length - 1) / 2)] : null,
  };
}

export type LanguageFacts = {
  required: number;
  found: number;
  notFound: number;
  cantTell: number;
  notChecked: number;
  spanish: { required: number; found: number };
  otherThanSpanish: { required: number; found: number };
};

/** null while CDE language data is pending: no language number may be shown then. */
export function languageFacts(data: DataSet): LanguageFacts | null {
  if (data.manifest.languageData === "pending") return null;
  const f: LanguageFacts = {
    required: 0, found: 0, notFound: 0, cantTell: 0, notChecked: 0,
    spanish: { required: 0, found: 0 }, otherThanSpanish: { required: 0, found: 0 },
  };
  const byKey = new Map(data.findings.map((x) => [`${x.districtCds}|${x.language}`, x]));
  for (const d of data.districts) {
    for (const language of requiredLanguages(data, d.cds)) {
      const verdict = byKey.get(`${d.cds}|${language}`)?.verdict;
      const group = language === "Spanish" ? f.spanish : f.otherThanSpanish;
      f.required++;
      group.required++;
      if (verdict === "Found") { f.found++; group.found++; }
      else if (verdict === "Not found online") f.notFound++;
      else if (verdict === "Can't tell") f.cantTell++;
      else f.notChecked++;
    }
  }
  return f;
}

export type MethodCounts = {
  districts: number;
  districtsWithDocuments: number;
  documents: number;
  pdfsChecked: number;
  skippedRobots: number;
  /** Documents where an AI model suggested at least one label. */
  aiLabeled: number;
  aiByField: Record<string, number>;
  aiModels: string[];
};

export function methodCounts(data: DataSet): MethodCounts {
  const ai = data.notices.flatMap((n) => (n.aiUsed ? [n.aiUsed] : []));
  const aiByField: Record<string, number> = {};
  for (const a of ai) for (const f of a.fields) aiByField[f] = (aiByField[f] ?? 0) + 1;
  return {
    districts: data.districts.length,
    districtsWithDocuments: new Set(data.notices.map((n) => n.districtCds)).size,
    documents: data.notices.length,
    pdfsChecked: data.notices.filter((n) => n.pdf).length,
    skippedRobots: data.notices.filter((n) => n.checkSkipped === "robots").length,
    aiLabeled: ai.length,
    aiByField,
    aiModels: [...new Set(ai.map((a) => a.model))].sort(),
  };
}
