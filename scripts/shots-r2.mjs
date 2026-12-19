// UI round 2: full-page screenshots at 375 and 1440, plus a sideways-scroll check and axe on every page.
// SHOTS_DIR=docs/screenshots/r2/before BASE=http://localhost:3041 node scripts/shots-r2.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const dir = process.env.SHOTS_DIR ?? "docs/screenshots/r2/before";
const base = process.env.BASE ?? "http://localhost:3041";
// Five district pages that stress the layout: most languages, all Found, longest name, no languages owed, Not found online.
const districts = [
  ["lausd", "19647330000000"],
  ["glendale", "19645680000000"],
  ["school-for-the-blind", "01316090000000"],
  ["school-for-the-deaf-riverside", "33316250000000"],
  ["olive-grove-charter", "42771980000000"],
];
const pages = [
  ["home", "/"],
  ["method", "/method"],
  ["research", "/research"],
  ["languages", "/languages"],
  ["es-home", "/es"],
  ...districts.map(([n, c]) => [`district-${n}`, `/district/${c}`]),
];
mkdirSync(dir, { recursive: true });
const report = [];
const b = await chromium.launch();
for (const [w, h] of [[375, 812], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  for (const [name, path] of pages) {
    await p.goto(base + path, { waitUntil: "networkidle" });
    const sideways = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    const axe = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
    report.push({ page: path, width: w, sidewaysPx: sideways, axe: axe.violations.map((v) => `${v.id} (${v.impact}) x${v.nodes.length}`) });
    await p.screenshot({ path: `${dir}/${name}-${w}.png`, fullPage: true });
  }
}
await b.close();
writeFileSync(`${dir}/report.json`, JSON.stringify(report, null, 2));
for (const r of report) console.log(`${r.width} ${r.page} sideways=${r.sidewaysPx}px axe=${r.axe.length ? r.axe.join(", ") : "0"}`);
