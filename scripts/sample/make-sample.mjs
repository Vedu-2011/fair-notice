// Writes MADE-UP sample data to public-data/sample/. Every name is fake; county code 99 does not exist in California.
// Run: node scripts/sample/make-sample.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const OUT = join(import.meta.dirname, "../../public-data/sample");
const YEAR = "2025-26";
const CHECKED = "2026-12-12T15:00:00-08:00";
const src = (file) => ({ file, year: YEAR });

const districtsIn = [
  { n: 1, city: "Sampleton", name: "Sample Valley Unified", schools: [
    ["Sample Valley Elementary", 420, { Spanish: [70, 30], Vietnamese: [40, 30] }],
    ["Sample Valley Middle", 610, { Spanish: [60, 45], Vietnamese: [30, 20] }],
    ["Sample Valley High", 980, { Spanish: [80, 50], Vietnamese: [40, 35] }],
  ] },
  { n: 2, city: "Exampleville", name: "Example Hills Elementary", schools: [
    ["Example Hills Primary", 350, { Mandarin: [40, 25], Spanish: [35, 20] }],
    ["Example Hills Upper", 390, { Mandarin: [30, 20], Spanish: [25, 15] }],
  ] },
  { n: 3, city: "Placeholder Bay", name: "Placeholder Bay Unified", schools: [
    ["Placeholder Bay Elementary", 300, { Hmong: [35, 20], Spanish: [20, 10] }],
    ["Placeholder Bay High", 700, { Hmong: [50, 40], Spanish: [30, 25] }],
  ] },
  { n: 4, city: "Demo Ridge", name: "Demo Ridge Joint Unified", schools: [
    ["Demo Ridge Elementary", 500, { Spanish: [90, 40], Punjabi: [50, 30] }],
    ["Demo Ridge High", 820, { Spanish: [110, 70], Punjabi: [40, 30] }],
  ] },
  { n: 5, city: "Mockingbird Flats", name: "Mockingbird Flats School District", schools: [
    ["Mockingbird Flats School", 260, { Spanish: [15, 10], Tagalog: [8, 5] }],
  ] },
];

const pct = (el, fep, enr) => Math.round(((el + fep) / enr) * 10000) / 100;
const meets = (el, fep, enr) => (el + fep) * 100 >= enr * 15;
const dCds = (n) => `99${String(n).padStart(5, "0")}0000000`;
const sCds = (n, i) => `99${String(n).padStart(5, "0")}${String(9900000 + i + 1)}`;

const districts = [], schools = [], languageNeeds = [];
for (const d of districtsIn) {
  const cds = dCds(d.n);
  const totals = {};
  let enrollment = 0;
  d.schools.forEach(([name, enr, langs], i) => {
    const scds = sCds(d.n, i);
    enrollment += enr;
    schools.push({ cds: scds, districtCds: cds, name, enrollment: enr, source: src("sample-enrollment") });
    for (const [language, [el, fep]] of Object.entries(langs)) {
      totals[language] = [(totals[language]?.[0] ?? 0) + el, (totals[language]?.[1] ?? 0) + fep];
      languageNeeds.push({ level: "school", cds: scds, districtCds: cds, language, el, fep, enrollment: enr,
        percent: pct(el, fep, enr), meetsThreshold: meets(el, fep, enr), source: src("sample-language-counts") });
    }
  });
  districts.push({ cds, name: d.name, county: "Sample", city: d.city, enrollment, source: src("sample-enrollment") });
  for (const [language, [el, fep]] of Object.entries(totals)) {
    languageNeeds.push({ level: "district", cds, districtCds: cds, language, el, fep, enrollment,
      percent: pct(el, fep, enrollment), meetsThreshold: meets(el, fep, enrollment), source: src("sample-language-counts") });
  }
}

const vera = (passed, failedRules) => ({ profile: "PDF/UA-1", passed, failedRules });
const pdf = (tagged, hasText, langSet, titleSet, pages, verapdf) => ({ tagged, hasText, langSet, titleSet, pages, ...(verapdf ? { verapdf } : {}) });
const notice = (id, n, lang, url, pdfCheck, extra = {}) => ({
  id, districtCds: dCds(n), kind: "annual-parent-rights", languageClaimed: lang, languageDetected: lang,
  schoolYear: "2026-27", url: `https://example.org/sample/${url}`, format: url.endsWith(".pdf") ? "pdf" : "html", foundVia: "district-page", checkedAt: CHECKED,
  pdf: pdfCheck, ...extra,
});
// Made-up reading levels, in the same shape the crawler writes (docs/CRAWL.md "Can a parent read it?").
const read = (pages, words, fkGrade, longSentencePct, fhScore) => ({
  readability: { pages, words, fkGrade, longSentencePct, ...(fhScore === undefined ? {} : { fhScore }),
    method: fhScore === undefined ? "sample: Flesch-Kincaid grade" : "sample: Fernandez-Huerta" },
});
const notices = [
  notice("sv-en", 1, "English", "sample-valley/annual-notice-en.pdf", pdf(true, true, true, true, 32, vera(true, 0)), read(32, 11800, 14.6, 41.2)),
  notice("sv-es", 1, "Spanish", "sample-valley/annual-notice-es.pdf", pdf(false, false, false, false, 34, vera(false, 9))),
  notice("eh-en", 2, "English", "example-hills/annual-notice.pdf", pdf(true, true, true, false, 20, vera(false, 3)), read(20, 7400, 12.3, 30.5)),
  notice("eh-zh", 2, "Mandarin", "example-hills/annual-notice-zh.pdf", pdf(true, true, true, true, 22, vera(false, 2)),
    { languageClaimed: "Chinese", languageDetected: "Chinese (Simplified)", aiUsed: { model: "claude-haiku (sample)", fields: ["language"] } }),
  notice("eh-es", 2, "Spanish", "example-hills/annual-notice-es.pdf", pdf(false, true, false, false, 21, vera(false, 7)), read(21, 8100, null, 37.9, 54.2)),
  notice("dr-en", 4, "English", "demo-ridge/notice.html", null, { foundVia: "site-search" }),
  notice("dr-es", 4, "Spanish", "demo-ridge/notice-es.pdf", pdf(true, true, false, true, 40, vera(false, 4)), { schoolYear: "2025-26" }),
  notice("pb-en", 3, "English", "placeholder-bay/handbook-2026-27.pdf", null,
    { kind: "handbook", checkSkipped: "robots", containsNotice: null }),
];

const page = (url, text) => ({ kind: "page-checked", url: `https://example.org/sample/${url}`, text });
const ev = (noticeId, text) => ({ kind: "notice", noticeId, url: notices.find((x) => x.id === noticeId).url, text });
const finding = (n, language, verdict, reason, evidence) => ({ districtCds: dCds(n), language, verdict, reason, evidence });
const findings = [
  finding(1, "Spanish", "Found", "A 2026-27 Spanish annual notice is posted on the district's parent rights page.",
    [ev("sv-es", "Spanish annual notice, 2026-27")]),
  finding(1, "Vietnamese", "Not found online", "The parent rights page and the site search showed English and Spanish only.",
    [page("sample-valley/parent-rights", "District parent rights page"), page("sample-valley/search?q=thong+bao", "Site search for the Vietnamese title")]),
  finding(2, "Mandarin", "Found", "A 2026-27 Chinese annual notice is posted next to the English one.",
    [ev("eh-zh", "Chinese (Simplified) annual notice, 2026-27")]),
  finding(2, "Spanish", "Found", "A 2026-27 Spanish annual notice is posted next to the English one.",
    [ev("eh-es", "Spanish annual notice, 2026-27")]),
  finding(3, "Hmong", "Can't tell", "The district website blocked the checker, so nothing could be read.",
    [{ kind: "note", text: "Site returned a bot check page on every try." }]),
  finding(4, "Spanish", "Found", "A Spanish annual notice is posted, but it is the 2025-26 edition, not 2026-27.",
    [ev("dr-es", "Spanish annual notice, 2025-26")]),
  finding(4, "Punjabi", "Not found online", "No Punjabi version on the notice page or in a site search.",
    [page("demo-ridge/notices", "District notices page")]),
];

const manifest = {
  version: 1, set: "sample", madeUp: true, publishedAt: "2026-12-12T16:30:00-08:00", languageData: "full", languageDataYear: YEAR,
  checkedFrom: CHECKED, checkedTo: CHECKED,
  sources: [{ name: "Made-up sample data for building the site", file: "scripts/sample/make-sample.mjs", year: YEAR }],
  ai: { model: "claude-haiku (sample)", labeled: 1, overriddenByCode: 0, note: "Made-up sample count." },
};

mkdirSync(OUT, { recursive: true });
const files = { "manifest.json": manifest, "districts.json": districts, "schools.json": schools,
  "language-needs.json": languageNeeds, "notices.json": notices, "findings.json": findings,
  // Made-up "most common failed PDF/UA rules", same shape as pipeline/publish/vera_rules.py writes.
  "pdfua-rules.json": { tested: notices.filter((n) => n.pdf?.verapdf).length, mismatchedWithCrawl: 0, rules: [
    { rank: 1, rule: "7.1-3", description: "Content shall be marked as Artifact or tagged as real content", pdfsFailing: 4 },
    { rank: 2, rule: "7.2-34", description: "Natural language for text in page content shall be determined", pdfsFailing: 3 },
    { rank: 3, rule: "9.9-9", description: "A made-up rule with no plain wording yet", pdfsFailing: 1 },
  ] } };
for (const [f, v] of Object.entries(files)) writeFileSync(join(OUT, f), JSON.stringify(v, null, 2) + "\n");
console.log(`wrote ${Object.keys(files).length} files to ${OUT}`);
