import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Locator, type Page } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// The charts on /research and /es/research: a text alternative for a screen reader, a real table with the same numbers,
// keyboard-only, axe 0 with every table open, no sideways scroll. Runs on a sample server, or a live one with FN_LIVE=1.
const LIVE = !!process.env.FN_LIVE;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const PAGES = [
  { path: "/research", toggle: "Show the numbers as a table", results: "The results in charts" },
  { path: "/es/research", toggle: "Mostrar los números en una tabla", results: "Los resultados en gráficas" },
];

const num = (s: string): number => Number(s.replace(/[^\d.-]/g, ""));

async function tableRows(table: Locator): Promise<string[][]> {
  return table.locator("tr").evaluateAll((rows) => rows.map((r) => [...r.querySelectorAll("th,td")].map((c) => (c.textContent ?? "").trim())));
}

async function openAllTables(page: Page, toggle: string) {
  const summaries = page.getByText(toggle, { exact: true });
  for (let i = 0; i < (await summaries.count()); i++) await summaries.nth(i).click();
}

for (const p of PAGES) {
  test(`${p.path}: results section, each chart is one named image with a text description`, async ({ page }) => {
    await page.goto(p.path);
    await expect(page.locator("section#results > h2")).toHaveText(p.results);
    await expect(page.locator(`nav a[href="#results"]`)).toHaveCount(1);
    const charts = page.locator("section#results figure");
    expect(await charts.count()).toBeGreaterThanOrEqual(1);
    const all = page.locator("main figure:has([role=img][aria-describedby^=chart-])");
    for (let i = 0; i < (await all.count()); i++) {
      const fig = all.nth(i);
      const img = fig.locator("[role=img]");
      const title = (await fig.locator("figcaption").innerText()).trim();
      expect(title.length).toBeGreaterThan(10);
      expect(await img.getAttribute("aria-labelledby")).toBe(await fig.locator("figcaption").getAttribute("id"));
      const alt = await page.locator(`#${await img.getAttribute("aria-describedby")}`).textContent();
      expect((alt ?? "").length).toBeGreaterThan(80);
      expect(await fig.locator("svg:not([aria-hidden=true])").count(), "every SVG inside a chart is decoration").toBe(0);
    }
  });

  test(`${p.path}: the table opens with the keyboard and its numbers add up`, async ({ page }) => {
    await page.goto(p.path);
    const verdicts = page.locator("figure:has(#chart-verdicts-alt)");
    const summary = verdicts.locator("summary");
    await summary.focus();
    await expect(summary).toBeFocused();
    await expect(summary).toHaveText(p.toggle);
    await expect(verdicts.locator("details")).not.toHaveAttribute("open", "");
    await page.keyboard.press("Enter");
    await expect(verdicts.locator("details")).toHaveAttribute("open", "");
    const rows = await tableRows(verdicts.locator("table"));
    const body = rows.slice(1, -1);
    const total = rows.at(-1)!;
    expect(body.length).toBeGreaterThanOrEqual(1);
    for (const r of body) expect(num(r[2]) + num(r[3]) + num(r[4]), r[0]).toBe(num(r[1]));
    for (const col of [1, 2, 3, 4]) expect(body.reduce((s, r) => s + num(r[col]), 0), `column ${col}`).toBe(num(total[col]));
    expect(num(total[2]) + num(total[3]) + num(total[4])).toBe(num(total[1]));
    // the picture says the same total as the table
    await expect(verdicts.locator("figcaption")).toContainText(total[1]);
  });

  test(`${p.path}: students table adds up, and the picture shows each language's number`, async ({ page }) => {
    await page.goto(p.path);
    const fig = page.locator("figure:has(#chart-students-alt)");
    test.skip((await fig.count()) === 0, 'nothing is "Not found online" in this data set');
    await fig.locator("summary").click();
    const rows = await tableRows(fig.locator("table"));
    const body = rows.slice(1, -1);
    const total = rows.at(-1)!;
    expect(body.reduce((s, r) => s + num(r[2]), 0)).toBe(num(total[2]));
    expect(body.reduce((s, r) => s + num(r[1]), 0)).toBe(num(total[1]));
    for (const r of body) await expect(fig.locator("[role=img] li", { hasText: r[0] }).first(), r[0]).toContainText(`${r[2]} `);
    const students = body.map((r) => num(r[2]));
    expect(students).toEqual([...students].sort((a, b) => b - a));
  });

  for (const size of [{ width: 375, height: 812 }, { width: 1440, height: 900 }]) {
    test(`${p.path} at ${size.width}px with every table open: axe 0 violations, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(size);
      await page.goto(p.path);
      await openAllTables(page, p.toggle);
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      expect(results.violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
    });
  }

  test(`${p.path}: reduced motion changes nothing and the charts have no animation`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(p.path);
    const moving = await page.evaluate(() => document.getAnimations().filter((a) => a.effect && (a.effect as KeyframeEffect).target?.closest("figure")).length);
    expect(moving).toBe(0);
  });
}

test.describe("live data", () => {
  test.skip(!LIVE, "needs the live data set");

  test("PDF features chart shares its numbers with the table under it", async ({ page }) => {
    await page.goto("/research");
    const section = page.locator("section#pdf");
    const fig = section.locator("figure");
    await expect(fig).toHaveCount(1);
    const tableRowsText = await tableRows(section.locator("table"));
    const table = new Map(tableRowsText.slice(1).filter((r) => r.length === 3).map((r) => [r[0], r[1]]));
    expect(table.size).toBeGreaterThan(8);
    for (const [label, ofText] of table) {
      const li = fig.locator("li").filter({ has: page.getByText(label, { exact: true }) });
      await expect(li, label).toContainText(`(${ofText})`);
    }
    const alt = (await page.locator("#chart-pdf-alt").textContent()) ?? "";
    for (const label of table.keys()) expect(alt).toContain(label);
  });

  test("verdict totals, Not found online pairs and students equal the manifest", async ({ page }) => {
    const manifest = JSON.parse(readFileSync(join(process.cwd(), "public-data", "live", "manifest.json"), "utf8")).summary;
    await page.goto("/research");
    const v = page.locator("figure:has(#chart-verdicts-alt)");
    await v.locator("summary").click();
    const total = (await tableRows(v.locator("table"))).at(-1)!;
    expect([num(total[1]), num(total[2]), num(total[3]), num(total[4])]).toEqual([manifest.pairsRequired, manifest.found, manifest.notFoundOnline, manifest.cantTell]);
    const nf = page.locator("figure:has(#chart-students-alt)");
    await nf.locator("summary").click();
    const nfTotal = (await tableRows(nf.locator("table"))).at(-1)!;
    expect([num(nfTotal[1]), num(nfTotal[2])]).toEqual([manifest.notFoundOnline, manifest.studentsInNotFoundPairs]);
  });
});
