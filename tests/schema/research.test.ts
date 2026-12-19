// /research: every number is counted from the published files, the ranges match docs/ACCURACY.md, and the citation file is real.
import { describe, expect, it, vi } from "vitest";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import {
  BenchResults,
  FreshFile,
  RescoreFile,
  RigorFile,
  RigorResults,
  RigorSwap,
  summarizeAccuracy,
  summarizeFresh,
  summarizeRescore,
  summarizeRigor,
  summarizeRigorFile,
} from "@/lib/content/accuracy";
import { buildResearchFacts, citationText, share, wilson95 } from "@/lib/content/research";
import { getMessages } from "@/messages";

vi.mock("server-only", () => ({}));
const { readDataSet } = await import("@/lib/data/load");

const root = process.cwd();
const read = (...p: string[]) => readFileSync(join(root, ...p), "utf8");
const bench = (name: string): unknown => JSON.parse(read("bench", name));
const live = readDataSet(join(root, "public-data", "live"));
const sample = readDataSet(join(root, "public-data", "sample"));

const accuracy = summarizeAccuracy(BenchResults.parse(bench("results.json")));
const follow = {
  rescore: summarizeRescore(RescoreFile.parse(bench("rescore-dec17.json"))),
  fresh: summarizeFresh(FreshFile.parse(bench("results-dec17.json"))),
};
const rigorRaw = JSON.parse(read("public-data", "live", "rigor.json")) as { n: number; frame: number; fields: Record<string, { agree: number; n: number }> };
const swapRaw = JSON.parse(read("bench", "rigor", "swap.json")) as { pairsChanged: unknown[] };
const rigor = summarizeRigorFile(RigorFile.parse(rigorRaw));
const aiCheck = summarizeRigor(RigorResults.parse(bench(join("rigor", "results.json"))), RigorSwap.parse(bench(join("rigor", "swap.json"))));

describe("wilson95", () => {
  it("gives the 95% ranges that docs/ACCURACY.md prints for the fresh test", () => {
    expect(wilson95(35, 36)).toEqual({ low: 85.8, high: 99.5 });
    expect(wilson95(21, 31)).toEqual({ low: 50.1, high: 81.4 });
  });

  it("returns null for an empty or impossible count", () => {
    expect(wilson95(0, 0)).toBeNull();
    expect(wilson95(5, 4)).toBeNull();
    expect(share({ right: 0, settled: 0 })).toBeNull();
  });

  it("keeps 100% and 0% inside 0–100", () => {
    const all = wilson95(10, 10)!;
    expect(all.high).toBe(100);
    expect(wilson95(0, 10)!.low).toBe(0);
  });
});

describe("research facts (live data)", () => {
  const f = buildResearchFacts(live.manifest, accuracy, follow, aiCheck, rigor);
  const s = live.manifest.summary ?? {};

  it("take the counts straight from the manifest", () => {
    expect(f.pairs).toBe(s.pairsRequired);
    expect(f.found).toBe(s.found);
    expect(f.notFoundOnline).toBe(s.notFoundOnline);
    expect(f.cantTell).toBe(s.cantTell);
    expect(f.districtsCrawled).toBe(s.districtsCrawled);
    expect(f.schoolsAt15Percent).toBe(s.schoolsAt15Percent);
    expect(f.documentsNotOpenedForRobots).toBe(s.documentsNotOpenedForRobots);
    expect(f.aiDependent).toBe(s.aiDependent);
    expect(f.aiLabeled).toBe(live.manifest.ai?.labeled);
    expect((f.found ?? 0) + (f.notFoundOnline ?? 0) + (f.cantTell ?? 0)).toBe(f.pairs);
  });

  it("show the fresh blind test as ACCURACY.md writes it", () => {
    const doc = read("docs", "ACCURACY.md");
    const t = f.freshTest!;
    expect(doc).toContain(`${t.found!.percent}% (${t.found!.right} of ${t.found!.of})`);
    expect(doc).toContain(`${t.notFound!.percent}% (${t.notFound!.right} of ${t.notFound!.of})`);
    expect(doc).toContain(`${t.found!.low}%–${t.found!.high}%`);
    expect(doc).toContain(`${t.notFound!.low}%–${t.notFound!.high}%`);
  });

  it("count the AI second reader and the swap test from bench/rigor", () => {
    expect(f.aiCheck!.read).toBeGreaterThan(0);
    // The marks do not have to catch every answer the second reader would move; the pages print both counts, so just check they add up.
    expect(f.aiCheck!.changedMarked + f.aiCheck!.changedUnmarked).toBe(swapRaw.pairsChanged.length);
    expect(f.aiCheck!.changedMarked).toBeLessThanOrEqual(f.aiDependent!);
  });

  it("read the 1000-document re-check straight from public-data/live/rigor.json", () => {
    const r = f.rigor!;
    expect(r.read).toBe(rigorRaw.n - (rigorRaw as unknown as { notRead: number }).notRead);
    expect(r.frame).toBe(rigorRaw.frame);
    expect(r.fields.map((x) => x.key)).toEqual(["language", "schoolYear", "kindOfDocument", "holdsParentRightsNotice"]);
    for (const { key, value } of r.fields) {
      expect(value.agree).toBe(rigorRaw.fields[key].agree);
      expect(value.agree).toBeLessThanOrEqual(value.n);
      expect(value.bothAgree).toBeLessThanOrEqual(value.bothAnswered);
      expect(value.wilson95[0]).toBeLessThanOrEqual(value.agreementPct);
      expect(value.wilson95[1]).toBeGreaterThanOrEqual(value.agreementPct);
      expect(value.kappa).toBeLessThanOrEqual(1);
    }
    expect(r.englishToCantTell).toBeGreaterThan(0);
    expect(r.languageText.firstReaderMatchesText.match).toBeLessThanOrEqual(r.languageText.documentsWhereTextDecides);
  });

  it("reads the swap sentence for 0, 1 and many changes without a wrong 'All' or 'Las 1'", () => {
    for (const lang of ["en", "es"] as const) {
      const sw = getMessages(lang).research.sure.swap;
      for (const text of [sw("0", "803", "0", "13", "0"), sw("1", "803", "1", "13", "0"), sw("7", "803", "5", "13", "0")]) {
        expect(text).not.toMatch(/\bAll\b|\bLas \d/);
      }
    }
  });

  it("agree with my own Wilson ranges within rounding", () => {
    for (const { value } of f.rigor!.fields) {
      const mine = wilson95(value.agree, value.n)!;
      expect(Math.abs(mine.low - value.wilson95[0])).toBeLessThanOrEqual(0.15);
      expect(Math.abs(mine.high - value.wilson95[1])).toBeLessThanOrEqual(0.15);
    }
  });

  it("leave a test out when its file is missing", () => {
    const none = buildResearchFacts(live.manifest, null, { rescore: null, fresh: null }, null);
    expect(none.firstTest).toBeNull();
    expect(none.freshTest).toBeNull();
    expect(none.aiCheck).toBeNull();
    expect(none.rigor).toBeNull();
  });

  it("flag made-up sample data", () => {
    expect(buildResearchFacts(sample.manifest, null, { rescore: null, fresh: null }, null).madeUp).toBe(true);
    expect(f.madeUp).toBe(false);
  });
});

describe("research words", () => {
  const sentences = (lang: "en" | "es") => {
    const r = getMessages(lang).research;
    const n = "1";
    return [
      r.measured.steps.owe("2025-26", n, n),
      r.measured.steps.owe("2025-26", null, null),
      r.measured.steps.crawl("a", "b", n),
      r.measured.steps.crawl("a", "b", null),
      r.measured.steps.read(n, n, n),
      r.measured.steps.read(null, null, null),
      r.sure.fresh(n),
      r.sure.freshFound(n, n, n, n, n),
      r.sure.freshNotFound(n, n, n, n, n, n),
      r.sure.first(n, n, n, n, n),
      r.sure.ai(n, n, n, n, n, n, n),
      r.sure.swap(n, n, n, n, n),
      r.sure.rigorIntro(n, n),
      r.sure.rigorCaption(n),
      r.sure.rigorCell(n, n, n),
      r.sure.rigorEnglish(n),
      r.sure.rigorText(n, n, n, n, n, n),
      r.sure.rigorKappa,
      r.limits.items.robots(null),
      r.limits.items.recall(null),
    ];
  };

  it("lists 5 to 7 open questions, each with what it needs, in both languages", () => {
    for (const lang of ["en", "es"] as const) {
      const qs = getMessages(lang).research.open.questions;
      expect(qs.length).toBeGreaterThanOrEqual(5);
      expect(qs.length).toBeLessThanOrEqual(7);
      for (const q of qs) {
        expect(q.q.endsWith("?")).toBe(true);
        expect(q.needs.length).toBeGreaterThan(20);
      }
    }
  });

  it("leaves no dangling words when a number is missing", () => {
    for (const lang of ["en", "es"] as const) {
      for (const text of sentences(lang)) {
        expect(text).not.toMatch(/null|undefined|NaN|\(\s*\)|\s{2,}/);
      }
    }
  });

  it("never says illegal / noncompliant / violates / broke the law as a claim about a district", () => {
    const all = JSON.stringify(getMessages("en").research) + sentences("en").join(" ");
    expect(all).not.toMatch(/\billegal|noncomplian|\bviolat/i);
    const es = sentences("es").join(" ") + JSON.stringify(getMessages("es").research);
    expect(es).not.toMatch(/\bilegal|incumpl|\bviola/i);
  });

  it("speaks as one person in both languages", () => {
    const en = JSON.stringify(getMessages("en").research);
    expect(en).not.toMatch(/\b[Ww]e\b|\bour\b/);
    const es = JSON.stringify(getMessages("es").research);
    expect(es).not.toMatch(/\b(nosotros|nuestr[oa]s?|encontramos|revisamos|buscamos|hicimos|medimos)\b/i);
  });
});

describe("CITATION.cff", () => {
  const cff = read("CITATION.cff");

  it("names the author, school and release", () => {
    expect(cff).toMatch(/^cff-version: 1\.2\.0$/m);
    expect(cff).toContain("family-names: Mellamputi");
    expect(cff).toContain("given-names: Vedhanth");
    expect(cff).toContain('affiliation: "Irvington High School"');
    expect(cff).toMatch(/^date-released: "\d{4}-\d{2}-\d{2}"$/m);
    expect(cff).toMatch(/^title: ".+"$/m);
  });

  it("is the same file the site serves at /data/CITATION.cff", () => {
    expect(read("public", "data", "CITATION.cff")).toBe(cff);
  });

  it("holds no email address or phone number", () => {
    expect(cff).not.toMatch(/@|\b\d{3}[-. )]+\d{3}[-. ]\d{4}\b/);
  });

  it("gives the same title and author as the line shown on the page", () => {
    const title = /^title: "(.+)"$/m.exec(cff)![1];
    expect(citationText(live.manifest.publishedAt)).toContain(title.replace(/^Fair Notice: /, ""));
    expect(citationText(live.manifest.publishedAt)).toContain("Mellamputi, V.");
    expect(citationText(live.manifest.publishedAt)).toContain("Irvington High School");
  });
});
