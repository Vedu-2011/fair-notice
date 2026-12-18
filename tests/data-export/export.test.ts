// Open data download: scripts/data-export builds findings.csv/json, districts.csv, notices.csv from public-data/live.
// Checks: row counts match the manifest, Python's csv module reads every file, no email or phone numbers, committed files are fresh.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { buildExport, readLive, toCsv } from "@/scripts/data-export/build.mjs";
import { DISTRICTS_COLUMNS, FINDINGS_COLUMNS, NOTICES_COLUMNS } from "@/scripts/data-export/columns.mjs";

const root = process.cwd();
const liveDir = join(root, "public-data", "live");
const sampleDir = join(root, "public-data", "sample");
const hasLive = existsSync(join(liveDir, "manifest.json"));
const outDir = join(root, "public", "data");
const FILES = ["findings.csv", "findings.json", "districts.csv", "notices.csv"] as const;

const EMAIL = /[\w.+-]+@[\w-]+\.[\w.-]+/;
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;
const FORBIDDEN = /\billegal\b|\bilegal\b|noncompliant|non-compliant|\bviolat|\bviol[óo]\b|incumpl/i;

/** Parse a CSV file with Python's csv module (the check the job asks for). Returns header + row count + longest row. */
function pythonCsv(file: string): { header: string[]; rows: number; badWidth: number } {
  const code = [
    "import csv, json, sys",
    "r = list(csv.reader(open(sys.argv[1], newline='', encoding='utf-8')))",
    "h = r[0]",
    "print(json.dumps({'header': h, 'rows': len(r) - 1, 'badWidth': sum(1 for x in r[1:] if len(x) != len(h))}))",
  ].join("\n");
  return JSON.parse(execFileSync("python3", ["-I", "-c", code, file], { encoding: "utf8" }));
}

describe("toCsv", () => {
  it("quotes commas, quotes and newlines and blanks out null", () => {
    const text = toCsv([["a", ""], ["b", ""], ["c", ""]], [{ a: 'say "hi", ok', b: null, c: "two\nlines" }]);
    expect(text).toBe('a,b,c\r\n"say ""hi"", ok",,"two\nlines"\r\n');
  });

  it("stops a spreadsheet formula: text starting with = + - @ gets a leading apostrophe, numbers stay numbers", () => {
    const text = toCsv([["a", ""], ["b", ""], ["c", ""]], [{ a: "=SUM(A1)", b: -3, c: "@x" }]);
    expect(text).toBe("a,b,c\r\n'=SUM(A1),-3,'@x\r\n");
  });
});

describe("export of the sample data set", () => {
  const data = readLive(sampleDir);
  const out = buildExport(data);

  it("gives the same bytes twice", () => {
    expect(buildExport(data).files).toEqual(out.files);
  });

  it("has one findings row per finding and one notices row per notice", () => {
    expect(out.rows.findings).toHaveLength(data.findings.length);
    expect(out.rows.notices).toHaveLength(data.notices.length);
    expect(out.rows.districts).toHaveLength(data.districts.length);
  });
});

describe.skipIf(!hasLive)("export of the live data set", () => {
  const data = readLive(liveDir);
  const out = buildExport(data);
  const summary = data.manifest.summary as Record<string, number>;

  it("findings rows equal the manifest: pairs, and each verdict", () => {
    const rows = out.rows.findings;
    expect(rows).toHaveLength(summary.pairsRequired);
    expect(rows.filter((r: { verdict: string }) => r.verdict === "Found")).toHaveLength(summary.found);
    expect(rows.filter((r: { verdict: string }) => r.verdict === "Not found online")).toHaveLength(summary.notFoundOnline);
    expect(rows.filter((r: { verdict: string }) => r.verdict === "Can't tell")).toHaveLength(summary.cantTell);
    expect(rows.filter((r: { ai_dependent: boolean }) => r.ai_dependent)).toHaveLength(summary.aiDependent);
    expect(rows.filter((r: { evidence_basis: string | null }) => r.evidence_basis === "opened")).toHaveLength(summary.foundOpened);
    expect(rows.filter((r: { evidence_basis: string | null }) => r.evidence_basis === "link-only")).toHaveLength(summary.foundLinkOnly);
  });

  it("districts rows equal districts crawled; districts with a current notice equals the manifest", () => {
    expect(out.rows.districts).toHaveLength(summary.districtsCrawled);
    const current = out.rows.districts.filter((r: { has_current_annual_notice: boolean }) => r.has_current_annual_notice);
    expect(current).toHaveLength(summary.districtsWithCurrentNotice);
  });

  it("notices rows equal the published notices; PDF check rows equal the manifest", () => {
    const rows = out.rows.notices as { pdf_pages: number | null; pdfua_passed: boolean | null; check_skipped: string | null }[];
    expect(rows).toHaveLength(data.notices.length);
    expect(rows.filter((r) => r.pdf_pages !== null)).toHaveLength(summary.pdfsChecked);
    expect(rows.filter((r) => r.pdfua_passed !== null)).toHaveLength(summary.pdfUaChecked);
    expect(rows.filter((r) => r.pdfua_passed === true)).toHaveLength(summary.pdfUaPass);
  });

  it("district language counts add up to the findings rows", () => {
    const owed = out.rows.districts.reduce((n: number, r: { languages_owed_count: number }) => n + r.languages_owed_count, 0);
    expect(owed).toBe(summary.pairsRequired);
    const districtsOwing = out.rows.districts.filter((r: { languages_owed_count: number }) => r.languages_owed_count > 0);
    expect(districtsOwing).toHaveLength(summary.districtsOwingALanguage);
  });

  it("python's csv module reads each CSV with the same row count and a rectangular table", () => {
    for (const file of ["findings.csv", "districts.csv", "notices.csv"] as const) {
      const path = join(outDir, file);
      const py = pythonCsv(path);
      const rows = file === "findings.csv" ? out.rows.findings : file === "districts.csv" ? out.rows.districts : out.rows.notices;
      expect(py.rows, file).toBe(rows.length);
      expect(py.badWidth, file).toBe(0);
    }
  });

  it("every file in public/data is exactly what the script builds now (not stale)", () => {
    for (const file of FILES) expect(readFileSync(join(outDir, file), "utf8"), file).toBe(out.files[file]);
    expect(readFileSync(join(root, "docs", "DATA-DICTIONARY.md"), "utf8")).toBe(out.dictionary);
  });

  it("no cell holds an email address or a phone number, and none starts like a formula", () => {
    for (const file of ["findings.csv", "districts.csv", "notices.csv"] as const) {
      const py = pythonCsv(join(outDir, file));
      const code = [
        "import csv, json, sys",
        "print(json.dumps([c for row in csv.reader(open(sys.argv[1], newline='', encoding='utf-8')) for c in row]))",
      ].join("\n");
      const cells: string[] = JSON.parse(execFileSync("python3", ["-I", "-c", code, join(outDir, file)], { encoding: "utf8", maxBuffer: 1 << 28 }));
      expect(cells.length, file).toBeGreaterThan(py.rows);
      const email = cells.find((c) => EMAIL.test(c));
      const phone = cells.find((c) => PHONE.test(c));
      const formula = cells.find((c) => /^[=+@\t\r]/.test(c) || /^-[^\d.]/.test(c));
      expect(email, `${file} email`).toBeUndefined();
      expect(phone, `${file} phone`).toBeUndefined();
      expect(formula, `${file} formula`).toBeUndefined();
    }
    const json = out.files["findings.json"];
    expect(EMAIL.test(json)).toBe(false);
    expect(PHONE.test(json)).toBe(false);
  });

  it("header names match the documented columns, and the dictionary names every one", () => {
    expect(pythonCsv(join(outDir, "findings.csv")).header).toEqual(FINDINGS_COLUMNS.map(([n]: string[]) => n));
    expect(pythonCsv(join(outDir, "districts.csv")).header).toEqual(DISTRICTS_COLUMNS.map(([n]: string[]) => n));
    expect(pythonCsv(join(outDir, "notices.csv")).header).toEqual(NOTICES_COLUMNS.map(([n]: string[]) => n));
    for (const [name, text] of [...FINDINGS_COLUMNS, ...DISTRICTS_COLUMNS, ...NOTICES_COLUMNS] as string[][]) {
      expect(text.length, name).toBeGreaterThan(8);
      expect(out.dictionary, name).toContain(`| \`${name}\` |`);
    }
  });

  it("findings.json carries the license note, the same row count and the evidence list", () => {
    const json = JSON.parse(out.files["findings.json"]);
    expect(json.about.license).toContain("CDE");
    expect(json.about.rows.findings).toBe(summary.pairsRequired);
    expect(json.findings).toHaveLength(summary.pairsRequired);
    expect(json.findings.every((f: { evidence: unknown[] }) => f.evidence.length >= 1)).toBe(true);
  });

  it("every Found row names its notice, and that notice is in notices.csv with the same district", () => {
    const notices = new Map((out.rows.notices as { notice_id: string; district_cds: string; url: string }[]).map((n) => [n.notice_id, n]));
    const found = out.rows.findings.filter((r: { verdict: string; evidence_basis: string | null }) => r.verdict === "Found");
    for (const r of found as { notice_id: string | null; notice_url: string | null; district_cds: string; notice_school_year: string | null }[]) {
      expect(r.notice_id).not.toBeNull();
      const n = notices.get(r.notice_id as string);
      expect(n?.district_cds).toBe(r.district_cds);
      expect(n?.url).toBe(r.notice_url);
      expect(["2025-26", "2026-27"]).toContain(r.notice_school_year);
    }
  });

  it("never uses the words illegal, noncompliant or violates, and keeps the posting-online line", () => {
    for (const file of FILES) expect(FORBIDDEN.test(out.files[file]), file).toBe(false);
    expect(FORBIDDEN.test(out.dictionary)).toBe(false);
    expect(out.dictionary).toContain("Posting online is not the only way");
  });

  it("district codes are 14 digits and verdicts are one of three words", () => {
    for (const r of out.rows.findings as { district_cds: string; verdict: string }[]) {
      expect(r.district_cds).toMatch(/^\d{14}$/);
      expect(["Found", "Not found online", "Can't tell"]).toContain(r.verdict);
    }
  });
});
