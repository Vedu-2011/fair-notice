// Proves every number in docs/SCRIPT.md and docs/DEVPOST.md comes from public-data/live/manifest.json.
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
const FULL_ONLY = new Set(["pairsRequired", "found", "notFoundOnline", "cantTell", "foundRateSpanishPercent", "foundRateNonSpanishPercent"]);
// Facts that are not measurements: the law, screen sizes, event dates, school years, article numbers.
const FIXED = new Set(["15", "375", "200", "48985", "48980", "11316", "2026", "2026-27", "2025-26", "1", "2", "3", "5", "10", "12", "13", "17", "18", "22", "100", "0"]);
const FILES = ["docs/SCRIPT.md", "docs/DEVPOST.md"];
const problems = [];
const render = process.argv.includes("--render");

for (const f of FILES) {
  let text = readFileSync(join(root, f), "utf8");
  // Only the spoken / published text is checked: drop the lookup table and the event-rule section of DEVPOST.
  text = text.split("## Numbers used")[0].split("## Required items")[0];
  const tagged = [...text.matchAll(/\[m:([A-Za-z0-9]+)\]/g)];
  for (const [, key] of text.matchAll(/\[a:([A-Za-z0-9]+)\]/g)) {
    if (!(key in accuracy)) problems.push(`${f}: [a:${key}] is not an accuracy key`);
  }
  for (const [, key] of tagged) {
    if (!(key in summary) && !FULL_ONLY.has(key)) problems.push(`${f}: [m:${key}] is not in the manifest summary`);
  }
  const bare = text
    .replace(/\[[ma]:[A-Za-z0-9]+\]/g, "")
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
  if (render) console.log(`===== ${f}\n` + text.replace(/\[m:([A-Za-z0-9]+)\]/g, (_, k) => String(summary[k] ?? `{{${k}}}`)).replace(/\[a:([A-Za-z0-9]+)\]/g, (_, k) => String(accuracy[k] ?? `{{${k}}}`)));
}

if (problems.length) {
  console.error("script:check FAIL\n" + [...new Set(problems)].join("\n"));
  process.exit(1);
}
if (!render) console.log("script:check PASS");
