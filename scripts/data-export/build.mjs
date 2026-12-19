// Pure export: reads the published data set (public-data/<set>/*.json) and returns the text of every download file.
// No clock, no network: the same input always gives the same bytes, so the output can be committed and checked.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { DISTRICTS_COLUMNS, FILE_ABOUT, FINDINGS_COLUMNS, NOTICES_COLUMNS } from "./columns.mjs";

export const FOUND_SCHOOL_YEARS = ["2026-27", "2025-26"];
export const LICENSE_NOTE = "Data from the California Department of Education (CDE) and from district websites. Public records; reuse freely, and say where it came from.";
export const SAFETY_NOTE =
  "A verdict only says whether a copy is posted on the district's website. Posting online is not the only way a district can send notices, so Not found online and Can't tell are not findings that a district broke the law.";

export function readLive(dir) {
  const read = (f) => JSON.parse(readFileSync(join(dir, f), "utf8"));
  return {
    manifest: read("manifest.json"),
    districts: read("districts.json"),
    languageNeeds: read("language-needs.json"),
    notices: read("notices.json"),
    findings: read("findings.json"),
  };
}

// Same rule as countsAsAnnualNotice in lib/schema/notice.ts.
const countsAsAnnual = (n) =>
  !n.checkSkipped &&
  (n.kind === "annual-parent-rights" || (n.kind === "handbook" && n.containsNotice !== false)) &&
  !!n.schoolYear &&
  FOUND_SCHOOL_YEARS.includes(n.schoolYear);

// ---- CSV ----
const FORMULA_START = /^[=+\-@\t\r]/;

function cell(value) {
  if (value === null || value === undefined) return "";
  let s = typeof value === "string" ? value : String(value);
  // A spreadsheet would run a cell that starts with = + - @ as a formula. Plain numbers are fine.
  if (typeof value === "string" && FORMULA_START.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

export function toCsv(columns, rows) {
  const names = columns.map(([name]) => name);
  const lines = [names.join(","), ...rows.map((r) => names.map((n) => cell(r[n])).join(","))];
  return lines.join("\r\n") + "\r\n";
}

// ---- rows ----
const bool = (v) => (v === null || v === undefined ? null : Boolean(v));
const byKey = (a, b) => (a < b ? -1 : a > b ? 1 : 0);

export function buildRows(data) {
  const districtByCds = new Map(data.districts.map((d) => [d.cds, d]));
  const noticeById = new Map(data.notices.map((n) => [n.id, n]));

  // schools at 15% and their enrollment, per district + language
  const needs = new Map();
  for (const n of data.languageNeeds) {
    if (n.level !== "school" || !n.meetsThreshold) continue;
    const key = `${n.districtCds}|${n.language}`;
    const prev = needs.get(key) ?? { schools: 0, enrollment: 0 };
    needs.set(key, { schools: prev.schools + 1, enrollment: prev.enrollment + n.enrollment });
  }

  const findings = data.findings
    .map((f) => {
      const d = districtByCds.get(f.districtCds);
      const noticeEvidence = f.evidence.find((e) => e.noticeId);
      const notice = noticeEvidence ? noticeById.get(noticeEvidence.noticeId) : undefined;
      const need = needs.get(`${f.districtCds}|${f.language}`) ?? { schools: 0, enrollment: 0 };
      return {
        district_cds: f.districtCds,
        district_name: d?.name ?? "",
        county: d?.county ?? "",
        language: f.language,
        verdict: f.verdict,
        evidence_basis: f.evidenceBasis ?? null,
        found_where: f.foundWhere ?? null,
        reason: f.reason,
        ai_dependent: Boolean(f.aiDependent),
        notice_id: notice?.id ?? null,
        notice_url: notice?.url ?? null,
        notice_school_year: notice?.schoolYear ?? null,
        found_via: notice?.foundVia ?? null,
        date_checked: notice?.checkedAt ?? null,
        evidence_url: f.evidence.find((e) => e.url)?.url ?? null,
        evidence_count: f.evidence.length,
        schools_at_15_percent: need.schools,
        enrollment_of_those_schools: need.enrollment,
        evidence: f.evidence.map((e) => ({ kind: e.kind, url: e.url ?? null, notice_id: e.noticeId ?? null, text: e.text })),
      };
    })
    .sort((a, b) => byKey(a.district_cds, b.district_cds) || byKey(a.language, b.language));

  const verdictsByDistrict = new Map();
  for (const f of findings) {
    const prev = verdictsByDistrict.get(f.district_cds) ?? [];
    verdictsByDistrict.set(f.district_cds, [...prev, f]);
  }
  const noticesByDistrict = new Map();
  for (const n of data.notices) noticesByDistrict.set(n.districtCds, [...(noticesByDistrict.get(n.districtCds) ?? []), n]);

  const districts = data.districts
    .map((d) => {
      const fs = verdictsByDistrict.get(d.cds) ?? [];
      const ns = noticesByDistrict.get(d.cds) ?? [];
      const count = (v) => fs.filter((f) => f.verdict === v).length;
      return {
        district_cds: d.cds,
        district_name: d.name,
        county: d.county,
        enrollment: d.enrollment,
        enrollment_year: d.source?.year ?? null,
        languages_owed_count: fs.length,
        languages_owed: fs.map((f) => f.language).join(";"),
        found: count("Found"),
        not_found_online: count("Not found online"),
        cant_tell: count("Can't tell"),
        has_current_annual_notice: ns.some(countsAsAnnual),
        documents_found: ns.length,
      };
    })
    .sort((a, b) => byKey(a.district_cds, b.district_cds));

  const notices = data.notices
    .map((n) => ({
      notice_id: n.id,
      district_cds: n.districtCds,
      district_name: districtByCds.get(n.districtCds)?.name ?? "",
      kind: n.kind,
      language_claimed: n.languageClaimed ?? null,
      language_detected: n.languageDetected ?? null,
      school_year: n.schoolYear ?? null,
      url: n.url,
      format: n.format,
      found_via: n.foundVia,
      date_checked: n.checkedAt,
      ai_labeled_fields: n.aiUsed?.fields?.join(";") ?? null,
      contains_notice: bool(n.containsNotice),
      check_skipped: n.checkSkipped ?? null,
      pdf_pages: n.pdf?.pages ?? null,
      pdf_tagged: bool(n.pdf?.tagged),
      pdf_has_text: bool(n.pdf?.hasText),
      pdf_language_set: bool(n.pdf?.langSet),
      pdf_title_set: bool(n.pdf?.titleSet),
      pdf_text_pages_percent: n.pdf?.features?.textPagesPct ?? null,
      pdf_alt_status: n.pdf?.features?.alt.status ?? null,
      pdf_figure_tags: n.pdf?.features?.alt.figures ?? null,
      pdf_figures_with_alt: n.pdf?.features?.alt.figuresWithAlt ?? null,
      pdf_headings: n.pdf?.features?.structure.headings ?? null,
      pdf_lists: n.pdf?.features?.structure.lists ?? null,
      pdf_tables: n.pdf?.features?.structure.tables ?? null,
      pdf_table_header_cells: n.pdf?.features?.structure.tableHeaders ?? null,
      pdf_links: n.pdf?.features?.structure.links ?? null,
      pdfua_passed: bool(n.pdf?.verapdf?.passed),
      pdfua_failed_rules: n.pdf?.verapdf?.failedRules ?? null,
      reading_grade: n.readability?.fkGrade ?? null,
      spanish_ease_score: n.readability?.fhScore ?? null,
      word_count: n.readability?.words ?? null,
      long_sentence_percent: n.readability?.longSentencePct ?? null,
    }))
    .sort((a, b) => byKey(a.district_cds, b.district_cds) || byKey(a.notice_id, b.notice_id));

  return { findings, districts, notices };
}

// ---- files ----
export function buildExport(data) {
  const { findings, districts, notices } = buildRows(data);
  const m = data.manifest;
  const about = {
    name: "Fair Notice open data",
    dataSet: m.set,
    publishedAt: m.publishedAt,
    languageDataYear: m.languageDataYear,
    checked_from: m.checkedFrom,
    checked_to: m.checkedTo,
    license: LICENSE_NOTE,
    note: SAFETY_NOTE,
    files: FILE_ABOUT,
    rows: { findings: findings.length, districts: districts.length, notices: notices.length },
  };
  const findingsJson = { about, findings: findings.map((f) => ({ ...f })) };
  const files = {
    "findings.csv": toCsv(FINDINGS_COLUMNS, findings),
    "findings.json": JSON.stringify(findingsJson, null, 1) + "\n",
    "districts.csv": toCsv(DISTRICTS_COLUMNS, districts),
    "notices.csv": toCsv(NOTICES_COLUMNS, notices),
  };
  return { files, rows: { findings, districts, notices }, about, dictionary: buildDictionary(about, data) };
}

const mdRow = (name, text) => `| \`${name}\` | ${text.replace(/\|/g, "\\|")} |`;
const mdTable = (cols) => ["| Column | What it means |", "| --- | --- |", ...cols.map(([n, t]) => mdRow(n, t))].join("\n");

export function buildDictionary(about, data) {
  const s = data.manifest.summary ?? {};
  return `# Fair Notice open data: data dictionary

Written by \`scripts/data-export/run.mjs\` on every build. Do not edit by hand; change \`scripts/data-export/columns.mjs\`.

Download the files from \`/data/\`: \`findings.csv\`, \`findings.json\`, \`districts.csv\`, \`notices.csv\`.

## Where the data comes from

- **License note:** ${LICENSE_NOTE}
- **Who owes which language:** CDE school files for ${about.languageDataYear} (Census Day enrollment, English learners by school, fluent English proficient students by school). A language counts for a school when 15% or more of its students speak it. This is California Education Code 48985.
- **What districts posted:** my crawler read each district's own website between ${about.checked_from} and ${about.checked_to} (Pacific time). It followed each site's robots.txt. ${s.documentsNotOpenedForRobots ?? "Some"} documents were not opened because robots.txt asked robots not to.
- **District list:** NCES district list and the crawl's districts table.
- **AI labels:** an AI model (${(data.manifest.ai?.model ?? "Claude Haiku").replace(/\s*\(headless, subscription\)$/, "")}) proposed language, school-year and notice-type labels for ${data.manifest.ai?.labeled ?? "some"} documents where code could not settle it. Code applies the same rules to every verdict, but a few answers would come out differently with no AI label (${data.manifest.summary?.aiDependent ?? "some"} of ${data.manifest.summary?.pairsRequired ?? "all"}). Those rows have \`ai_dependent\` set to true; notices touched by an AI label list the fields in \`ai_labeled_fields\`.
- **Not in these files:** no PDF text, no staff names, no email addresses, no phone numbers.

## Read this before you use it

${SAFETY_NOTE}

Verdicts:

- **Found**: a notice for that language and school year 2025-26 or 2026-27 is posted.
- **Not found online**: I found a current English notice on the district's site but none in that language.
- **Can't tell**: not enough to say. My crawler found no current notice in any language, or found a copy in that language that was not clearly for a current school year, or could not read the language of a current notice.

## Size of this release

- ${about.rows.findings.toLocaleString("en-US")} rows in \`findings.csv\` and \`findings.json\` (${s.found ?? "?"} Found, ${s.notFoundOnline ?? "?"} Not found online, ${s.cantTell ?? "?"} Can't tell).
- ${about.rows.districts.toLocaleString("en-US")} rows in \`districts.csv\`.
- ${about.rows.notices.toLocaleString("en-US")} rows in \`notices.csv\`.
- Published ${about.publishedAt}.

## File format

CSV: UTF-8, comma separated, one header row, fields with commas or quotes wrapped in double quotes, lines end with CRLF. Booleans are \`true\` or \`false\`. A blank cell means no value. A text cell that would start with \`=\`, \`+\`, \`-\` or \`@\` gets a leading apostrophe so a spreadsheet does not run it as a formula.

## findings.csv

${FILE_ABOUT["findings.csv"]}

${mdTable(FINDINGS_COLUMNS)}

## findings.json

${FILE_ABOUT["findings.json"]} The \`about\` object holds the license note, the dates and the row counts. Each row also has an \`evidence\` list: \`kind\` (notice, page-checked or note), \`url\`, \`notice_id\` and \`text\`.

## districts.csv

${FILE_ABOUT["districts.csv"]}

${mdTable(DISTRICTS_COLUMNS)}

## notices.csv

${FILE_ABOUT["notices.csv"]}

${mdTable(NOTICES_COLUMNS)}
`;
}
