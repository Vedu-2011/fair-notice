// Opens EVERY district page (en + es + print en + print es) in Chromium at 375 px and checks: console/page errors, failed requests,
// sideways scroll, exactly one h1, bad text, banned words, print sheet fits one Letter page (PDF). Axe on every 6th district.
//   node tests/bughunt/all-districts.mjs <baseUrl> <out.json>
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync, writeFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3034";
const out = process.argv[3] ?? "/tmp/fn7-all-districts.json";
const districts = JSON.parse(readFileSync("public-data/live/districts.json", "utf8"));
const BAD = /\bNaN\b|\bundefined\b|\[object Object\]|\b0 of 0\b|Infinity/;
const BANNED = { en: /illegal|noncompliant|non-compliant|violates/i, es: /\bilegal|incumpl|\bviola\b|\bviolan\b/i };
const problems = [];
const jobs = [];
districts.forEach((d, i) => {
  for (const lang of ["en", "es"]) for (const print of [false, true]) jobs.push({ d, lang, print, axe: !print && i % 6 === 0 });
});
const browser = await chromium.launch();
let k = 0, done = 0;
async function worker() {
  const ctx = await browser.newContext({ viewport: { width: 375, height: 812 } });
  const page = await ctx.newPage();
  let errs = [];
  page.on("console", (m) => m.type() === "error" && errs.push("console: " + m.text().slice(0, 160)));
  page.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 160)));
  page.on("requestfailed", (r) => !/ERR_ABORTED/.test(r.failure()?.errorText ?? "") && errs.push("reqfailed: " + r.url().slice(0, 100)));
  page.on("response", (r) => r.status() >= 400 && r.url().startsWith(base) && errs.push(`HTTP ${r.status()}: ${r.url().slice(0, 100)}`));
  while (k < jobs.length) {
    const j = jobs[k++];
    const path = `${j.lang === "es" ? "/es" : ""}/district/${j.d.cds}${j.print ? "/print" : ""}`;
    errs = [];
    const note = (what) => problems.push({ path, name: j.d.name, what });
    try {
      const res = await page.goto(base + path, { waitUntil: "load" });
      if (res.status() !== 200) note(`status ${res.status()}`);
      if ((await page.locator("h1").count()) !== 1) note(`h1 count ${await page.locator("h1").count()}`);
      if ((await page.locator("html").getAttribute("lang")) !== j.lang) note("html lang wrong");
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) note(`sideways scroll ${over}px`);
      const text = await page.locator("body").innerText();
      if (BAD.test(text)) note(`bad text: ${text.match(BAD)[0]}`);
      if (BANNED[j.lang].test(text)) note(`banned word: ${text.match(BANNED[j.lang])[0]}`);
      if (!text.includes(j.d.name)) note("district name missing from page");
      if ((await page.locator("img:not([alt])").count()) > 0) note("img without alt");
      if (j.axe) {
        const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
        for (const v of r.violations.filter((v) => v.impact === "serious" || v.impact === "critical")) note(`axe ${v.id}: ${v.nodes.map((n) => n.target.join(" ")).slice(0, 2).join(", ")}`);
      }
      if (j.print) {
        const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true });
        const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
        if (pages !== 1) note(`print sheet is ${pages} pages (expected exactly 1)`);
      }
    } catch (e) {
      note("exception " + String(e).slice(0, 160));
    }
    for (const e of errs) note(e);
    if (++done % 400 === 0) console.log(done, "of", jobs.length, "problems so far", problems.length);
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: 4 }, worker));
await browser.close();
writeFileSync(out, JSON.stringify({ pagesChecked: jobs.length, problems }, null, 1));
console.log(JSON.stringify({ pagesChecked: jobs.length, problemCount: problems.length }));
