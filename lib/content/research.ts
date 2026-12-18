// The numbers on /research. Everything is counted from the published files (manifest, bench/*.json), never typed.
// Pure: no file reads here, so the tests can feed it small fixtures.
import type { Manifest } from "@/lib/schema";
import type { Accuracy, AiCheck, FollowUp, RigorSummary, Settled } from "@/lib/content/accuracy";

/** 95% Wilson score range for a share (right out of n), as whole-number percents. null when nothing was settled. */
export function wilson95(right: number, n: number): { low: number; high: number } | null {
  if (n <= 0 || right < 0 || right > n) return null;
  const z = 1.959964;
  const p = right / n;
  const denom = 1 + (z * z) / n;
  const centre = (p + (z * z) / (2 * n)) / denom;
  const half = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / denom;
  return { low: Math.round((centre - half) * 1000) / 10, high: Math.round((centre + half) * 1000) / 10 };
}

/** "21 of 31" as a share with its range. */
export type Share = { right: number; of: number; percent: number; low: number; high: number };

export function share(s: Settled): Share | null {
  const range = wilson95(s.right, s.settled);
  if (!range) return null;
  return { right: s.right, of: s.settled, percent: Math.round((s.right / s.settled) * 1000) / 10, ...range };
}

const num = (manifest: Manifest, key: string): number | null => {
  const v = manifest.summary?.[key];
  return typeof v === "number" ? v : null;
};

export type ResearchFacts = {
  madeUp: boolean;
  checkedFrom: string;
  checkedTo: string;
  publishedAt: string;
  languageDataYear: string | null;
  sources: { name: string; file: string; year: string }[];
  /** Counts that may be missing from older data; every field is null then and the page leaves that sentence out. */
  districtsCrawled: number | null;
  districtsStatewide: number | null;
  districtsNotCrawled: number | null;
  schoolsAt15Percent: number | null;
  pairs: number | null;
  found: number | null;
  notFoundOnline: number | null;
  cantTell: number | null;
  documentsNotOpenedForRobots: number | null;
  readabilityEnglishMeasured: number | null;
  readabilityMedianGrade: number | null;
  aiLabeled: number | null;
  aiDependent: number | null;
  /** The tests that scored the verdicts. Each is null when its file is missing. */
  firstTest: { pairs: number; found: Settled; notFound: Settled } | null;
  freshTest: { pairs: number; found: Share | null; notFound: Share | null; nfAllSpanish: boolean } | null;
  aiCheck: AiCheck | null;
  /** The 1000-document re-check from public-data/live/rigor.json; null when the file is missing. */
  rigor: RigorSummary | null;
};

export function buildResearchFacts(manifest: Manifest, accuracy: Accuracy | null, follow: FollowUp, aiCheck: AiCheck | null, rigor: RigorSummary | null = null): ResearchFacts {
  const fresh = follow.fresh;
  return {
    madeUp: manifest.madeUp,
    checkedFrom: manifest.checkedFrom,
    checkedTo: manifest.checkedTo,
    publishedAt: manifest.publishedAt,
    languageDataYear: manifest.languageDataYear,
    sources: manifest.sources.map((s) => ({ name: s.name, file: s.file, year: s.year })),
    districtsCrawled: num(manifest, "districtsCrawled"),
    districtsStatewide: num(manifest, "districtsStatewide"),
    districtsNotCrawled: num(manifest, "districtsNotCrawled"),
    schoolsAt15Percent: num(manifest, "schoolsAt15Percent"),
    pairs: num(manifest, "pairsRequired"),
    found: num(manifest, "found"),
    notFoundOnline: num(manifest, "notFoundOnline"),
    cantTell: num(manifest, "cantTell"),
    documentsNotOpenedForRobots: num(manifest, "documentsNotOpenedForRobots"),
    readabilityEnglishMeasured: num(manifest, "readabilityEnglishMeasured"),
    readabilityMedianGrade: num(manifest, "readabilityMedianGrade"),
    aiLabeled: manifest.ai?.labeled ?? null,
    aiDependent: num(manifest, "aiDependent"),
    firstTest: accuracy
      ? {
          pairs: accuracy.scored,
          found: { right: accuracy.found.yes, settled: accuracy.found.yes + accuracy.found.no },
          notFound: { right: accuracy.notFound.no, settled: accuracy.notFound.yes + accuracy.notFound.no },
        }
      : null,
    freshTest: fresh
      ? { pairs: fresh.pairs, found: share(fresh.found), notFound: share(fresh.notFound), nfAllSpanish: fresh.nfAllSpanish }
      : null,
    aiCheck,
    rigor,
  };
}

/** Cite-as line. English on both language pages: it is a bibliographic record, and CITATION.cff is English. */
export function citationText(publishedAt: string): string {
  const year = new Date(publishedAt).getUTCFullYear();
  const date = new Intl.DateTimeFormat("en-US", { timeZone: "America/Los_Angeles", month: "long", day: "numeric", year: "numeric" }).format(new Date(publishedAt));
  return `Mellamputi, V. (${year}). Fair Notice: are California school districts posting parent notices in the languages their families speak? Irvington High School. Data published ${date}.`;
}

export const CONTACT_EMAIL = "vmellamputi3@gmail.com";
