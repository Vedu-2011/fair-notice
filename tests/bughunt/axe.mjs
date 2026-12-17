import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { readFileSync } from "node:fs";
const base = "http://localhost:3032";
const r = JSON.parse(readFileSync("/tmp/fn-bh/browser.json", "utf8"));
const pages = ["/", "/languages", "/method", "/nope", ...[...new Set(r.filter((x) => /^\/district\/\d{14}$/.test(x.p)).map((x) => x.p))].slice(0, 40)];
const browser = await chromium.launch();
const rows = [];
for (const width of [1440, 375]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  for (const p of pages) {
    const page = await ctx.newPage();
    await page.goto(base + p, { waitUntil: "networkidle" });
    const res = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    for (const v of res.violations) rows.push({ p, width, id: v.id, impact: v.impact, n: v.nodes.length, sample: v.nodes[0]?.target?.join(" ").slice(0, 80) });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
console.log("pages x widths", pages.length * 2, "violations", rows.length);
const by = {}; rows.forEach((x) => (by[`${x.id}/${x.impact}`] = (by[`${x.id}/${x.impact}`] ?? 0) + 1)); console.log(by);
console.log(rows.slice(0, 8));
