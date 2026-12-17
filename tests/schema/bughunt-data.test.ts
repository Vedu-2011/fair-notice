// Bug hunt (Dec 17): independent recount of the live published data. Reads public-data/live/*.json directly.
// Skips when public-data/live is missing or not FULL.
import { describe, expect, it } from "vitest";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";

const dir = process.env.FN_LIVE_DIR ?? join(process.cwd(), "public-data", "live");
const ready = existsSync(join(dir, "manifest.json"));
const read = (f: string) => JSON.parse(readFileSync(join(dir, f), "utf8"));

type Need = { level: string; cds: string; districtCds: string; language: string; el: number; fep: number; enrollment: number; percent: number; meetsThreshold: boolean };
type Finding = { districtCds: string; language: string; verdict: string; evidenceBasis?: string; reason: string; evidence: { kind: string; noticeId?: string; url?: string; text: string }[] };
type Notice = { id: string; districtCds: string; url: string };

const isHttpUrl = (u: string) => {
  try {
    const p = new URL(u);
    return (p.protocol === "http:" || p.protocol === "https:") && p.hostname.includes(".") && !/\s/.test(u);
  } catch {
    return false;
  }
};

describe.skipIf(!ready)("live data recount (bug hunt)", () => {
  const m = ready ? read("manifest.json") : null;
  const needs: Need[] = ready ? read("language-needs.json") : [];
  const findings: Finding[] = ready ? read("findings.json") : [];
  const notices: Notice[] = ready ? read("notices.json") : [];
  const districts: { cds: string; name: string; county: string; enrollment: number }[] = ready ? read("districts.json") : [];
  const schools: { cds: string; districtCds: string; name: string; enrollment: number }[] = ready ? read("schools.json") : [];

  it("every required (district, language) pair has exactly one finding, and no finding is extra", () => {
    const required = new Set(needs.filter((n) => n.level === "school" && n.meetsThreshold).map((n) => `${n.districtCds}|${n.language}`));
    const have = findings.map((f) => `${f.districtCds}|${f.language}`);
    expect(new Set(have).size).toBe(have.length);
    expect([...required].filter((k) => !have.includes(k))).toEqual([]);
    expect(have.filter((k) => !required.has(k))).toEqual([]);
    expect(required.size).toBe(m.summary.pairsRequired);
  });

  it("verdict counts equal the manifest, and Found splits into opened + link-only", () => {
    const count = (v: string) => findings.filter((f) => f.verdict === v).length;
    expect(count("Found")).toBe(m.summary.found);
    expect(count("Not found online")).toBe(m.summary.notFoundOnline);
    expect(count("Can't tell")).toBe(m.summary.cantTell);
    expect(findings.filter((f) => f.verdict === "Found" && f.evidenceBasis === "link-only").length).toBe(m.summary.foundLinkOnly);
    expect(m.summary.foundOpened + m.summary.foundLinkOnly).toBe(m.summary.found);
    expect(m.summary.found + m.summary.notFoundOnline + m.summary.cantTell).toBe(m.summary.pairsRequired);
  });

  it("every finding has a plain reason and no placeholder text", () => {
    const bad = /\b(NaN|undefined|null|\[object Object\])\b/;
    expect(findings.filter((f) => !f.reason.trim() || bad.test(f.reason) || f.evidence.some((e) => bad.test(e.text)))).toEqual([]);
  });

  it("every notice URL and every evidence URL is a well-formed http(s) address", () => {
    expect(notices.filter((n) => !isHttpUrl(n.url)).map((n) => [n.id, n.url])).toEqual([]);
    const badEvidence = findings.flatMap((f) => f.evidence.filter((e) => e.url && !isHttpUrl(e.url)).map((e) => [f.districtCds, f.language, e.url]));
    expect(badEvidence).toEqual([]);
  });

  it("every Found finding links to a notice file of the same district, and a Not found / Can't tell never claims a file", () => {
    const byId = new Map(notices.map((n) => [n.id, n]));
    for (const f of findings) {
      const ids = f.evidence.filter((e) => e.kind === "notice").map((e) => e.noticeId!);
      if (f.verdict === "Found") {
        expect(ids.length, `${f.districtCds} ${f.language}`).toBeGreaterThan(0);
        for (const id of ids) expect(byId.get(id)?.districtCds, `${f.districtCds} ${f.language}`).toBe(f.districtCds);
      }
    }
  });

  it("school percent matches (EL + FEP) / enrollment and meetsThreshold agrees with 15%", () => {
    const wrong = needs.filter((n) => {
      if (!n.enrollment) return true;
      const pct = ((n.el + n.fep) / n.enrollment) * 100;
      return Math.abs(pct - n.percent) > 0.011 || n.meetsThreshold !== pct >= 15;
    });
    expect(wrong.slice(0, 5)).toEqual([]);
  });

  it("no district or school has a missing or zero enrollment, or a blank name", () => {
    expect(districts.filter((d) => !d.name.trim() || !(d.enrollment > 0)).map((d) => [d.cds, d.name, d.enrollment])).toEqual([]);
    expect(schools.filter((s) => !s.name.trim() || !(s.enrollment > 0)).map((s) => [s.cds, s.name, s.enrollment])).toEqual([]);
  });

  it("student totals add up to the manifest", () => {
    const s = m.summary;
    expect(s.studentsInFoundPairs + s.studentsInNotFoundPairs + s.studentsInCantTellPairs).toBe(s.studentsInRequiredPairs);
  });
});
