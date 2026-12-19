// Runs axe (every rule incl. best-practice) on a base URL at 375 and 1440. Usage: node scripts/a11y/axe-live.mjs <baseUrl> [outJson]
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { writeFileSync } from "node:fs";

const base = process.argv[2] ?? "https://fair-notice.vercel.app";
const out = process.argv[3];
const paths = ["/", "/languages", "/method", "/research", "/es", "/district/01611190000000", "/district/01611430000000", "/district/01611500000000", "/district/01611680000000", "/district/01612000000000"];
const widths = [375, 1440];
const browser = await chromium.launch();
const results = [];
for (const width of widths) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  for (const path of paths) {
    const page = await ctx.newPage();
    await page.goto(base + path, { waitUntil: "networkidle" });
    const r = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"]).analyze();
    for (const v of r.violations) results.push({ path, width, id: v.id, impact: v.impact, help: v.help, nodes: v.nodes.map((n) => ({ target: n.target.join(" "), html: n.html.slice(0, 160), why: n.failureSummary?.slice(0, 200) })) });
    console.log(width, path, "violations:", r.violations.length, "incomplete:", r.incomplete.length);
    await page.close();
  }
  await ctx.close();
}
await browser.close();
if (out) writeFileSync(out, JSON.stringify(results, null, 1));
for (const v of results) console.log(`${v.width} ${v.path} [${v.impact}] ${v.id} x${v.nodes.length}: ${v.nodes[0].target} :: ${v.nodes[0].html}`);
console.log("TOTAL violations", results.length);
