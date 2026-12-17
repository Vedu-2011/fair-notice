// Bug hunt: for every district page saved by crawl.mjs, check the visible page against the published rows.
import { readFileSync, existsSync } from "node:fs";
const dir = process.argv[2] ?? "/tmp/fn-bh2";
const live = (f) => JSON.parse(readFileSync(`public-data/live/${f}.json`, "utf8"));
const districts = live("districts"), findings = live("findings"), notices = live("notices");
const textOf = (h) => h.replace(/<script[\s\S]*?<\/script>/g, " ").replace(/<style[\s\S]*?<\/style>/g, " ").replace(/<[^>]+>/g, " ").replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/\s+/g, " ");
const problems = [];
let withFindings = 0, noFiles = 0;
for (const d of districts) {
  const f = `${dir}/html/${d.cds}.html`;
  if (!existsSync(f)) { problems.push([d.cds, "no saved html"]); continue; }
  const html = readFileSync(f, "utf8"), t = textOf(html);
  if (!t.includes(d.name.replace(/&/g, "&"))) problems.push([d.cds, "name missing", d.name]);
  if (!t.includes(d.county)) problems.push([d.cds, "county missing", d.county]);
  const fs = findings.filter((x) => x.districtCds === d.cds);
  if (fs.length) withFindings++;
  for (const x of fs) {
    const lang = x.language.replace(/ \(.*\)$/, "");
    if (!t.includes(lang)) problems.push([d.cds, "required language not shown", x.language]);
    const label = x.verdict === "Found" ? "Found" : x.verdict;
    if (!t.includes(label.replace("'", "'"))) problems.push([d.cds, "verdict word not shown", x.verdict]);
    if (x.verdict === "Found") for (const e of x.evidence.filter((e) => e.url)) {
      const href = e.url.replace(/&/g, "&amp;").replace(/'/g, "&#x27;");
      if (!html.includes(`href="${href}"`) && !html.includes(`href="${e.url}"`)) problems.push([d.cds, "Found file link missing", e.url.slice(0, 90)]);
    }
  }
  if (!/Posting online is not the only way/.test(t)) problems.push([d.cds, "disclaimer missing"]);
  const h1 = (html.match(/<h1/g) ?? []).length;
  if (h1 !== 1) problems.push([d.cds, "h1 count", h1]);
  const imgsNoAlt = (html.match(/<img(?![^>]*\balt=)[^>]*>/g) ?? []).length;
  if (imgsNoAlt) problems.push([d.cds, "img without alt", imgsNoAlt]);
  if (/href=""|href="#"\s/.test(html)) problems.push([d.cds, "empty href"]);
  if (/ (illegal|noncompliant|non-compliant|violates|violation)\b/i.test(t)) problems.push([d.cds, "banned word", (t.match(/ (illegal|noncompliant|non-compliant|violates|violation)\b/i) ?? [])[0]]);
  if (/\b\d+ of \d+\b/.test(t) && /\b0 of 0\b/.test(t)) problems.push([d.cds, "0 of 0"]);
}
console.log("districts checked", districts.length, "with findings", withFindings, "problems", problems.length);
const by = {}; problems.forEach((p) => (by[p[1]] = (by[p[1]] ?? 0) + 1)); console.log(by);
console.log(problems.slice(0, 25));
