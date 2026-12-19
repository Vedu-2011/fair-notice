// Open data release v1 (data/release/v1): built from public-data/live by scripts/data-release.
// Checks: counts match the manifest, Python's csv module reads each CSV, joins line up, the checksum list is right,
// the committed files are fresh, no private details, no forbidden words, the CC BY text is whole.
import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { buildRelease, readReleaseData, CONTACT_EMAIL as RELEASE_EMAIL } from "@/scripts/data-release/build.mjs";
import { CONTACT_EMAIL } from "@/lib/content/research";

const root = process.cwd();
const liveDir = join(root, "public-data", "live");
const releaseDir = join(root, "data", "release", "v1");
const hasLive = existsSync(join(liveDir, "manifest.json"));
const EMAIL = /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g;
const PHONE = /(?:\+?1[\s.-]?)?\(?\b\d{3}\)?[\s.-]\d{3}[\s.-]\d{4}\b/;
const FORBIDDEN = /\billegal\b|noncompliant|non-compliant|\bviolat|incumpl/i;
const OUR_DOCS = ["CODEBOOK.md", "DATASHEET.md", "CITATION.cff", "zenodo.json"];

function pythonCsv(file: string): { header: string[]; rows: string[][] } {
  const code = "import csv, json, sys\nr = list(csv.reader(open(sys.argv[1], newline='', encoding='utf-8')))\nprint(json.dumps({'header': r[0], 'rows': r[1:]}))";
  return JSON.parse(execFileSync("python3", ["-I", "-c", code, file], { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 }));
}

describe.skipIf(!hasLive)("release v1 from the live data set", () => {
  const data = readReleaseData(liveDir);
  const built = buildRelease(data);
  const { facts, files } = built;
  const s = data.manifest.summary;

  it("gives the same bytes twice", () => {
    expect(buildRelease(data).files).toEqual(files);
  });

  it("counts match the manifest", () => {
    expect(facts.verdictRows).toBe(s.pairsRequired);
    expect(facts.found).toBe(s.found);
    expect(facts.notFoundOnline).toBe(s.notFoundOnline);
    expect(facts.cantTell).toBe(s.cantTell);
    expect(facts.pairRows).toBe(s.schoolLanguagePairs);
    expect(facts.schools).toBe(s.schoolsAt15Percent);
    expect(facts.districtsOwing).toBe(s.districtsOwingALanguage);
    expect(facts.aiDependent).toBe(s.aiDependent);
  });

  it("committed files are the same as a fresh build (run: node scripts/data-release/run.mjs)", () => {
    expect(readdirSync(releaseDir).sort()).toEqual(Object.keys(files).sort());
    for (const [name, text] of Object.entries(files)) expect(readFileSync(join(releaseDir, name), "utf8")).toBe(text);
  });

  it("MANIFEST.sha256 lists every other file with its real SHA-256", () => {
    const lines = readFileSync(join(releaseDir, "MANIFEST.sha256"), "utf8").trim().split("\n");
    const names = Object.keys(files).filter((n) => n !== "MANIFEST.sha256").sort();
    expect(lines.map((l) => l.split("  ")[1])).toEqual(names);
    for (const line of lines) {
      const [hash, name] = line.split("  ");
      expect(createHash("sha256").update(readFileSync(join(releaseDir, name))).digest("hex")).toBe(hash);
    }
  });

  const verdicts = () => pythonCsv(join(releaseDir, "verdicts.csv"));
  const pairs = () => pythonCsv(join(releaseDir, "pairs.csv"));
  const evidence = () => pythonCsv(join(releaseDir, "evidence_urls.csv"));

  it("Python's csv module reads each CSV with the right row count and equal-width rows", () => {
    for (const [file, read, count] of [["verdicts", verdicts, facts.verdictRows], ["pairs", pairs, facts.pairRows], ["evidence_urls", evidence, facts.evidenceRows]] as const) {
      const { header, rows } = read();
      expect(rows.length, file).toBe(count);
      expect(rows.every((r) => r.length === header.length), file).toBe(true);
    }
  });

  it("every school row is at 15% or more, its percent matches its counts, and it joins to a verdict", () => {
    const v = verdicts();
    const key = (r: string[], h: string[]) => `${r[h.indexOf("district_cds")]}|${r[h.indexOf("language")]}`;
    const verdictOf = new Map(v.rows.map((r) => [key(r, v.header), r[v.header.indexOf("verdict")]]));
    const p = pairs();
    const col = (name: string) => p.header.indexOf(name);
    for (const r of p.rows) {
      const pct = Number(r[col("percent_speaking_language")]);
      expect(pct).toBeGreaterThanOrEqual(15);
      const exact = ((Number(r[col("english_learners")]) + Number(r[col("fluent_english_proficient")])) / Number(r[col("school_enrollment")])) * 100;
      expect(Math.abs(exact - pct)).toBeLessThan(0.011);
      expect(verdictOf.get(key(r, p.header))).toBe(r[col("district_verdict")]);
    }
  });

  it("every evidence row joins to a verdict and has a web address", () => {
    const v = verdicts();
    const keys = new Set(v.rows.map((r) => `${r[v.header.indexOf("district_cds")]}|${r[v.header.indexOf("language")]}`));
    const e = evidence();
    for (const r of e.rows) {
      expect(keys.has(`${r[e.header.indexOf("district_cds")]}|${r[e.header.indexOf("language")]}`)).toBe(true);
      expect(r[e.header.indexOf("url")]).toMatch(/^https?:\/\//);
    }
  });

  it("verdict values are only the three allowed words", () => {
    const v = verdicts();
    const i = v.header.indexOf("verdict");
    expect(new Set(v.rows.map((r) => r[i]))).toEqual(new Set(["Found", "Not found online", "Can't tell"]));
  });

  it("no phone numbers, and the only email is the public contact address", () => {
    for (const [name, text] of Object.entries(files)) {
      if (name === "LICENSE") continue;
      expect(PHONE.test(text), name).toBe(false);
      for (const email of text.match(EMAIL) ?? []) expect(email, name).toBe(CONTACT_EMAIL);
    }
    expect(RELEASE_EMAIL).toBe(CONTACT_EMAIL);
  });

  it("our own documents never say illegal, noncompliant or violates", () => {
    for (const name of OUR_DOCS) expect(FORBIDDEN.test(files[name as keyof typeof files]), name).toBe(false);
    for (const name of ["verdicts.csv", "pairs.csv", "evidence_urls.csv"] as const) expect(FORBIDDEN.test(files[name]), name).toBe(false);
  });

  it("LICENSE holds the whole CC BY 4.0 text and says CDE's terms were not checked", () => {
    expect(files.LICENSE).toContain("Attribution 4.0 International");
    expect(files.LICENSE).toContain("Section 8 -- Interpretation.");
    expect(files.LICENSE).toContain("have not checked its terms");
  });

  it("zenodo.json is valid JSON with an open CC BY record and no DOI claimed", () => {
    const z = JSON.parse(files["zenodo.json"]);
    expect(z).toMatchObject({ upload_type: "dataset", license: "cc-by-4.0", access_right: "open", version: "1.0.0" });
    expect(JSON.stringify(z)).not.toMatch(/10\.\d{4,}\/zenodo/);
  });

  it("CITATION.cff names the release version and the license", () => {
    expect(files["CITATION.cff"]).toContain('version: "1.0.0"');
    expect(files["CITATION.cff"]).toContain("license: CC-BY-4.0");
  });
});
