// FULL-mode twin of the live checks: the site's own counts must equal the numbers the publish step wrote into the manifest.
// Skips while public-data/live is ACCESS-ONLY. FN_LIVE_DIR can point at another published folder (read-only).
import { describe, expect, it, vi } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");
const { languageFacts } = await import("@/lib/data/facts");
const { languageTables } = await import("@/lib/data/languages");
const { districtView } = await import("@/lib/data/derive");
const { PdfUaRules } = await import("@/lib/content/pdfua-rules");

const dir = process.env.FN_LIVE_DIR ?? join(process.cwd(), "public-data", "live");
const live = readDataSet(dir);
const full = live.manifest.languageData === "full";
const s = live.manifest.summary ?? {};

describe.skipIf(!full)("live FULL mode: site counts equal the manifest", () => {
  it("pairs and verdicts", () => {
    const f = languageFacts(live)!;
    expect(f.required).toBe(s.pairsRequired);
    expect(f.found).toBe(s.found);
    expect(f.notFound).toBe(s.notFoundOnline);
    expect(f.cantTell).toBe(s.cantTell);
    expect(f.notChecked).toBe(0);
  });

  it("Spanish vs every other language found rates", () => {
    const f = languageFacts(live)!;
    const rate = (x: { found: number; required: number }) => Math.round((x.found / x.required) * 1000) / 10;
    if (typeof s.foundRateSpanishPercent === "number") expect(rate(f.spanish)).toBe(s.foundRateSpanishPercent);
    if (typeof s.foundRateNonSpanishPercent === "number") expect(rate(f.otherThanSpanish)).toBe(s.foundRateNonSpanishPercent);
  });

  it("each language row equals the manifest byLanguage counts", () => {
    const t = languageTables(live)!;
    for (const r of t.languages) {
      for (const v of ["Found", "Not found online", "Can't tell"] as const) {
        expect(r.counts[v], `${r.language} ${v}`).toBe(s[`byLanguage.${r.language}.${v}`] ?? 0);
      }
    }
    if (typeof s.districtsOwingALanguage === "number") {
      expect(t.counties.reduce((n, c) => n + c.districtsOwing, 0)).toBe(s.districtsOwingALanguage);
    }
    if (typeof s.studentsInRequiredPairs === "number") {
      expect(t.languages.reduce((n, r) => n + r.students, 0)).toBe(s.studentsInRequiredPairs);
    }
  });

  it("every finding shows on its district page", () => {
    for (const f of live.findings) {
      const v = districtView(live, f.districtCds)!;
      expect(v.required.some((r) => r.finding === f), `${f.districtCds} ${f.language}`).toBe(true);
    }
  });

  it("pdfua-rules.json, when published, passes the contract", () => {
    const file = join(dir, "pdfua-rules.json");
    if (!existsSync(file)) return;
    const rules = PdfUaRules.parse(JSON.parse(readFileSync(file, "utf8")));
    expect(rules.rules.every((r) => r.pdfsFailing <= rules.tested)).toBe(true);
  });
});
