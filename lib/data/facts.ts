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

const isParentRights = (n: Notice) => n.kind === "annual-parent-rights";

export function accessFacts(data: DataSet): AccessFacts {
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
