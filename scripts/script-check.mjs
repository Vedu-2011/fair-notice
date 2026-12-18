// Proves every number in docs/SCRIPT.md and docs/DEVPOST.md comes from public-data/live/manifest.json.
// Tags: [s:key] outside story fact (docs/story-facts.json) · [m:key] manifest summary · [a:key] Dec 14 blind test · [f:key] fresh Dec 17 blind test · [r:key] AI-label rigor check (900 docs) · [j:key] 1,000-document second-reader check (public-data/live/rigor.json).
// Usage: node scripts/script-check.mjs [--render]   (--render prints the files with [m:key] tags replaced by values)
import { readFileSync } from "node:fs";
import { join } from "node:path";

const root = process.cwd();
const manifest = JSON.parse(readFileSync(join(root, "public-data/live/manifest.json"), "utf8"));
const summary = manifest.summary ?? {};
// Accuracy numbers come from the blind check (bench/results.json), tagged [a:key].
const bench = JSON.parse(readFileSync(join(root, "bench/results.json"), "utf8"));
const settled = (verdict) => (bench.table[verdict]?.YES ?? 0) + (bench.table[verdict]?.NO ?? 0);
const total = (verdict) => Object.values(bench.table[verdict] ?? {}).reduce((a, b) => a + b, 0);
const accuracy = {
  scored: bench.scored,
  foundConfirmed: bench.table.Found?.YES ?? 0,
  foundSettled: settled("Found"),
  notFoundConfirmed: bench.table["Not found online"]?.NO ?? 0,
  notFoundSettled: settled("Not found online"),
  notFoundWrong: bench.table["Not found online"]?.YES ?? 0,
  cantTellPosted: bench.table["Can't tell"]?.YES ?? 0,
  cantTellTotal: total("Can't tell"),
};
// 95% Wilson score range for k of n, in percent with one decimal.
const wilson = (k, n) => {
  if (!n) return [0, 0];
  const z = 1.96, p = k / n, d = 1 + (z * z) / n;
  const c = p + (z * z) / (2 * n), h = z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n));
  return [Math.round((1000 * (c - h)) / d) / 10, Math.round((1000 * (c + h)) / d) / 10];
};
const pct = (k, n) => Math.round((1000 * k) / n) / 10;
accuracy.foundLowPct = wilson(accuracy.foundConfirmed, accuracy.foundSettled)[0];
[accuracy.notFoundWrongLowPct, accuracy.notFoundWrongHighPct] = wilson(accuracy.notFoundWrong, accuracy.notFoundSettled);
accuracy.notFoundWrongPct = pct(accuracy.notFoundWrong, accuracy.notFoundSettled);
// Fresh blind test (Dec 17, new sample the crawler fixes never saw): bench/results-dec17.json, tagged [f:key].
const fresh = JSON.parse(readFileSync(join(root, "bench/results-dec17.json"), "utf8"));
const fg = fresh.groups;
const freshNfSettled = fg["Not found online"].right + fg["Not found online"].wrong;
const freshFoundSettled = fg["Found-all"].right + fg["Found-all"].wrong;
const freshAccuracy = {
  scored: fresh.scoredPairs,
  nonSpanish: fresh.rows.filter((r) => !r.spanish).length,
  foundTotal: fg["Found-all"].pairs,
  foundRight: fg["Found-all"].right,
  foundWrong: fg["Found-all"].wrong,
  foundSettled: freshFoundSettled,
  foundRightPct: pct(fg["Found-all"].right, freshFoundSettled),
  foundLowPct: wilson(fg["Found-all"].right, freshFoundSettled)[0],
  foundHighPct: wilson(fg["Found-all"].right, freshFoundSettled)[1],
  openedRight: fg["Found-opened"].right,
  openedSettled: fg["Found-opened"].right + fg["Found-opened"].wrong,
  linkOnlyRight: fg["Found-link-only"].right,
  linkOnlySettled: fg["Found-link-only"].right + fg["Found-link-only"].wrong,
  notFoundTotal: fg["Not found online"].pairs,
  notFoundRight: fg["Not found online"].right,
  notFoundWrong: fg["Not found online"].wrong,
  notFoundUnsettled: fg["Not found online"].unsettled,
  notFoundSettled: freshNfSettled,
  notFoundWrongPct: pct(fg["Not found online"].wrong, freshNfSettled),
  notFoundWrongLowPct: wilson(fg["Not found online"].wrong, freshNfSettled)[0],
  notFoundWrongHighPct: wilson(fg["Not found online"].wrong, freshNfSettled)[1],
  checkersAgreed: fresh.agreement.aAndBAgreed,
};
// AI-label rigor check (second, blind AI reader + swap test): bench/rigor/*.json, tagged [r:key].
const rigor = JSON.parse(readFileSync(join(root, "bench/rigor/results.json"), "utf8"));
const swap = JSON.parse(readFileSync(join(root, "bench/rigor/swap.json"), "utf8"));
const frame = JSON.parse(readFileSync(join(root, "bench/rigor/sample.json"), "utf8")).frame;
const rf = rigor.fields;
const rigorChecks = {
  frame,
  sampled: rigor.sampled,
  languageAgree: rf.language.ai1_vs_ai2.bothAgree,
  languageBoth: rf.language.ai1_vs_ai2.bothAnswered,
  yearAgree: rf.schoolYear.ai1_vs_ai2.bothAgree,
  yearBoth: rf.schoolYear.ai1_vs_ai2.bothAnswered,
  kindAgree: rf.kind.ai1_vs_ai2.agree,
  kindN: rf.kind.ai1_vs_ai2.n,
  kindPct: rf.kind.ai1_vs_ai2.pct,
  kindPromotedAgree: rigor.usedLabels.kindPromotedBySecondReader.agree,
  kindPromotedN: rigor.usedLabels.kindPromotedBySecondReader.n,
  swapPairs: swap.pairs,
  swapSame: swap.pairs - swap.changed,
  swapChanged: swap.changed,
  swapFoundChanged: swap.pairsChanged.filter((c) => c.published === "Found" || c.withSecondReader === "Found").length,
  swapNotFoundToCantTell: swap.changedMoves["Not found online -> Can't tell"] ?? 0,
};
// The larger 1,000-document second-reader check the site reads: public-data/live/rigor.json, tagged [j:key].
const rj = JSON.parse(readFileSync(join(root, "public-data/live/rigor.json"), "utf8"));
const jf = rj.fields;
const rigorJson = {
  n: rj.n,
  frame: rj.frame,
  languageAgree: jf.language.agree,
  languageAgreePct: jf.language.agreementPct,
  languageBothAgree: jf.language.bothAgree,
  languageBothAnswered: jf.language.bothAnswered,
  languageBothPct: jf.language.bothAgreementPct,
  languageBothLowPct: jf.language.bothWilson95[0],
  languageBothHighPct: jf.language.bothWilson95[1],
  englishVsCantTell: jf.language.confusion.rows.english["(can't tell)"],
  yearAgree: jf.schoolYear.agree,
  yearAgreePct: jf.schoolYear.agreementPct,
  yearBothAgree: jf.schoolYear.bothAgree,
  yearBothAnswered: jf.schoolYear.bothAnswered,
  yearBothPct: jf.schoolYear.bothAgreementPct,
  yearBothLowPct: jf.schoolYear.bothWilson95[0],
  yearBothHighPct: jf.schoolYear.bothWilson95[1],
  kindAgree: jf.kindOfDocument.agree,
  kindPct: jf.kindOfDocument.agreementPct,
  kindLowPct: jf.kindOfDocument.wilson95[0],
  kindHighPct: jf.kindOfDocument.wilson95[1],
};
// Outside facts (law dates, studies) used in the story: docs/story-facts.json, tagged [s:key]; each one is quoted in docs/SOURCES.md "Story sources".
const storyRaw = JSON.parse(readFileSync(join(root, "docs/story-facts.json"), "utf8"));
const story = Object.fromEntries(Object.entries(storyRaw).filter(([k]) => !k.startsWith("_")).map(([k, v]) => [k, v.value]));
const SOURCES = { a: accuracy, f: freshAccuracy, r: rigorChecks, j: rigorJson, s: story };
const FULL_ONLY = new Set(["pairsRequired", "found", "notFoundOnline", "cantTell", "foundRateSpanishPercent", "foundRateNonSpanishPercent"]);
// Facts that are not measurements: the law, screen sizes, event dates, school years, article numbers, the 95% range level.
const FIXED = new Set(["15", "375", "200", "48985", "48980", "11316", "2026", "2026-27", "2025-26", "1", "2", "3", "5", "10", "12", "13", "17", "18", "22", "95", "100", "0"]);
const FILES = ["docs/SCRIPT.md", "docs/DEVPOST.md"];
const problems = [];
const render = process.argv.includes("--render");

for (const f of FILES) {
  let text = readFileSync(join(root, f), "utf8");
  // Only the spoken / published text is checked: drop the lookup table and the event-rule section of DEVPOST.
  text = text.split("## Numbers used")[0].split("## Required items")[0];
  const tagged = [...text.matchAll(/\[m:([A-Za-z0-9]+)\]/g)];
  for (const [, src, key] of text.matchAll(/\[([afrsj]):([A-Za-z0-9]+)\]/g)) {
    if (!(key in SOURCES[src])) problems.push(`${f}: [${src}:${key}] is not a key in that results file`);
  }
  for (const [, key] of tagged) {
    if (!(key in summary) && !FULL_ONLY.has(key)) problems.push(`${f}: [m:${key}] is not in the manifest summary`);
  }
  const bare = text
    .replace(/\[[mafrsj]:[A-Za-z0-9]+\]/g, "")
    .replace(/\{\{[^}]*\}\}/g, "")
    .replace(/^.*\(\d+:\d\d.*$/gm, "") // timing headings
    .replace(/^.*(?:target|hard max|Ryze allows).*$/gim, "")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/^#+ \d+\.|Hack4Service/gm, "")
    .replace(/Dec \d+|Thu |Fri /g, "")
    .replace(/\[SHOT[^\]]*\]/g, "");
  for (const m of bare.matchAll(/\d[\d,.:-]*\d|\d/g)) {
    const token = m[0].replace(/[.,:-]+$/, "");
    const values = new Set(Object.values(summary).map(String));
    if (!FIXED.has(token) && !values.has(token)) problems.push(`${f}: bare number "${token}" is not tagged or allowed`);
  }
  if (render) console.log(`===== ${f}\n` + text.replace(/\[m:([A-Za-z0-9]+)\]/g, (_, k) => String(summary[k] ?? `{{${k}}}`)).replace(/\[([afrsj]):([A-Za-z0-9]+)\]/g, (_, src, k) => String(SOURCES[src][k] ?? `{{${k}}}`)));
}

if (problems.length) {
  console.error("script:check FAIL\n" + [...new Set(problems)].join("\n"));
  process.exit(1);
}
if (!render) console.log("script:check PASS");
