// Pure builder for the v1 open data release (data/release/v1). Reads the published set (public-data/live) and returns the
// text of every release file. No clock, no network: the same input gives the same bytes, so the output can be committed and
// checked. Reuses the CSV writer and row builder of the older download (scripts/data-export).
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildRows, readLive, toCsv, SAFETY_NOTE } from "../data-export/build.mjs";
import { EVIDENCE_COLUMNS, PAIRS_COLUMNS, VERDICTS_COLUMNS } from "./columns.mjs";
import { buildCodebook, buildDatasheet, buildLicense, buildCitation, buildZenodo } from "./docs.mjs";

/** The published set plus schools.json (school names for pairs.csv). */
export function readReleaseData(dir) {
  return { ...readLive(dir), schools: JSON.parse(readFileSync(join(dir, "schools.json"), "utf8")) };
}

export const RELEASE_VERSION = "1.0.0";
export const RELEASE_DATE = "2026-12-19";
export const SITE_URL = "https://fair-notice.vercel.app";
export const CONTACT_EMAIL = "vmellamputi3@gmail.com";
const here = dirname(fileURLToPath(import.meta.url));
export const CC_BY_TEXT = readFileSync(join(here, "cc-by-4.0.txt"), "utf8");

const byKey = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

/** Rows for the three CSVs. Throws if the data breaks a rule the release promises. */
export function buildReleaseRows(data) {
  const { findings } = buildRows(data);
  const districtByCds = new Map(data.districts.map((d) => [d.cds, d]));
  const noticeById = new Map(data.notices.map((n) => [n.id, n]));
  const schoolByCds = new Map(data.schools.map((s) => [s.cds, s]));

  // toCsv writes only the columns VERDICTS_COLUMNS lists, so the extra fields on each finding are left out of the file.
  const verdicts = findings;
  const verdictOf = new Map(findings.map((f) => [`${f.district_cds}|${f.language}`, f.verdict]));

  const pairs = data.languageNeeds
    .filter((n) => n.level === "school" && n.meetsThreshold)
    .map((n) => {
      const school = schoolByCds.get(n.cds);
      const district = districtByCds.get(n.districtCds);
      if (!school) throw new Error(`pairs: school ${n.cds} is not in schools.json`);
      const exact = ((n.el + n.fep) / n.enrollment) * 100;
      if (Math.abs(exact - n.percent) > 0.011) throw new Error(`pairs: percent for ${n.cds} ${n.language} is ${n.percent}, counts say ${exact.toFixed(2)}`);
      if (n.percent < 15) throw new Error(`pairs: ${n.cds} ${n.language} is under 15%`);
      return {
        school_cds: n.cds,
        school_name: school.name,
        district_cds: n.districtCds,
        district_name: district?.name ?? "",
        county: district?.county ?? "",
        language: n.language,
        english_learners: n.el,
        fluent_english_proficient: n.fep,
        school_enrollment: n.enrollment,
        percent_speaking_language: n.percent.toFixed(2),
        district_verdict: verdictOf.get(`${n.districtCds}|${n.language}`) ?? null,
        data_year: n.source.year,
      };
    })
    .sort((a, b) => byKey(a.school_cds, b.school_cds) || byKey(a.language, b.language));

  const evidence = [];
  for (const f of findings) {
    for (const e of f.evidence) {
      if (!e.url) continue;
      const n = e.notice_id ? noticeById.get(e.notice_id) : undefined;
      evidence.push({
        district_cds: f.district_cds,
        language: f.language,
        verdict: f.verdict,
        evidence_kind: e.kind,
        url: e.url,
        notice_kind: n?.kind ?? null,
        notice_language_detected: n?.languageDetected ?? null,
        notice_language_claimed: n?.languageClaimed ?? null,
        notice_school_year: n?.schoolYear ?? null,
        format: n?.format ?? null,
        found_via: n?.foundVia ?? null,
        date_checked: n?.checkedAt ?? null,
        check_skipped: n?.checkSkipped ?? null,
        ai_labeled_fields: n?.aiUsed?.fields?.join(";") ?? null,
        note: e.text,
      });
    }
  }
  evidence.sort((a, b) => byKey(a.district_cds, b.district_cds) || byKey(a.language, b.language) || byKey(a.url, b.url));

  return { verdicts, pairs, evidence };
}

/** Plain facts the docs quote, all counted from the rows (never typed in). */
export function releaseFacts(data, rows) {
  const s = data.manifest.summary ?? {};
  const count = (v) => rows.verdicts.filter((r) => r.verdict === v).length;
  const withVerdict = rows.pairs.filter((p) => p.district_verdict).length;
  const facts = {
    verdictRows: rows.verdicts.length,
    found: count("Found"),
    foundOpened: rows.verdicts.filter((r) => r.verdict === "Found" && r.evidence_basis === "opened").length,
    foundLinkOnly: rows.verdicts.filter((r) => r.verdict === "Found" && r.evidence_basis === "link-only").length,
    notFoundOnline: count("Not found online"),
    cantTell: count("Can't tell"),
    aiDependent: rows.verdicts.filter((r) => r.ai_dependent).length,
    pairRows: rows.pairs.length,
    pairsWithVerdict: withVerdict,
    schools: new Set(rows.pairs.map((p) => p.school_cds)).size,
    districtsOwing: new Set(rows.verdicts.map((r) => r.district_cds)).size,
    languages: new Set(rows.verdicts.map((r) => r.language)).size,
    evidenceRows: rows.evidence.length,
    districtsCrawled: s.districtsCrawled ?? data.districts.length,
    schoolPairsStatewide: s.schoolPairsStatewide ?? null,
    schoolPairsInUncrawledDistricts: s.schoolPairsInUncrawledDistricts ?? null,
    districtsNotCrawled: s.districtsNotCrawled ?? null,
    documentsNotOpenedForRobots: s.documentsNotOpenedForRobots ?? null,
  };
  // The page and the docs promise these; fail loudly if the data stops agreeing.
  if (facts.found + facts.notFoundOnline + facts.cantTell !== facts.verdictRows) throw new Error("verdict counts do not add up");
  if (s.pairsRequired !== undefined && s.pairsRequired !== facts.verdictRows) throw new Error(`manifest says ${s.pairsRequired} pairs, rows say ${facts.verdictRows}`);
  if (s.schoolLanguagePairs !== undefined && s.schoolLanguagePairs !== facts.pairRows) throw new Error(`manifest says ${s.schoolLanguagePairs} school pairs, rows say ${facts.pairRows}`);
  if (facts.pairsWithVerdict !== facts.pairRows) throw new Error(`${facts.pairRows - facts.pairsWithVerdict} school pairs have no district verdict`);
  return facts;
}

export const sha256 = (text) => createHash("sha256").update(text, "utf8").digest("hex");

/** Every release file as { name: text }, MANIFEST.sha256 last. */
export function buildRelease(data) {
  const rows = buildReleaseRows(data);
  const facts = releaseFacts(data, rows);
  const files = {
    "verdicts.csv": toCsv(VERDICTS_COLUMNS, rows.verdicts),
    "pairs.csv": toCsv(PAIRS_COLUMNS, rows.pairs),
    "evidence_urls.csv": toCsv(EVIDENCE_COLUMNS, rows.evidence),
    "CODEBOOK.md": buildCodebook(data, facts),
    "DATASHEET.md": buildDatasheet(data, facts),
    LICENSE: buildLicense(CC_BY_TEXT),
    "CITATION.cff": buildCitation(data, facts),
    "zenodo.json": buildZenodo(data, facts),
  };
  const manifest = Object.entries(files)
    .sort(([a], [b]) => byKey(a, b))
    .map(([name, text]) => `${sha256(text)}  ${name}`)
    .join("\n") + "\n";
  return { files: { ...files, "MANIFEST.sha256": manifest }, rows, facts };
}

export { SAFETY_NOTE };
