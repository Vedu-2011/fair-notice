import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// The one-page district summary (/district/<cds>/print and /es/district/<cds>/print).
// Runs against a sample server by default, or a live server with FN_LIVE=1.
const LIVE = !!process.env.FN_LIVE;
const DISTRICTS = LIVE
  ? ["19647330000000", "38684780000000", "30736500000000", "17640140000000", "06616140000000", "01611270000000"]
  : ["99000010000000", "99000020000000", "99000030000000", "99000040000000", "99000050000000"];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];
const SAFETY = { en: "Posting online is not the only way a district can send notices.", es: "Publicar en internet no es la única forma en que un distrito puede enviar los avisos." };

const pathFor = (lang: "en" | "es", cds: string) => `${lang === "es" ? "/es" : ""}/district/${cds}/print`;

for (const lang of ["en", "es"] as const) {
  for (const cds of DISTRICTS) {
    for (const size of SIZES) {
      test(`${pathFor(lang, cds)} at ${size.width}px: axe 0 serious/critical, one h1, no sideways scroll`, async ({ page }) => {
        await page.setViewportSize(size);
        const res = await page.goto(pathFor(lang, cds));
        expect(res?.status()).toBe(200);
        await expect(page.locator("h1")).toHaveCount(1);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.locator(".print-sheet")).toContainText(SAFETY[lang]);
        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }
}

test("print view: only the sheet shows (no header, footer or buttons) and the page address is written out", async ({ page }) => {
  const path = pathFor("en", DISTRICTS[0]);
  await page.goto(path);
  await page.emulateMedia({ media: "print" });
  await expect(page.locator("header").first()).toBeHidden();
  await expect(page.locator("body > footer")).toBeHidden();
  await expect(page.getByRole("button", { name: "Print this page" })).toBeHidden();
  await expect(page.locator(".print-sheet h1")).toBeVisible();
  await expect(page.locator(".print-sheet footer")).toContainText(`${new URL(page.url()).origin}/district/${DISTRICTS[0]}`);
});

test("print view fits one sheet of letter paper for the districts tested here (PDF page count)", async ({ page }) => {
  for (const lang of ["en", "es"] as const) {
    for (const cds of DISTRICTS) {
      await page.goto(pathFor(lang, cds));
      const pdf = await page.pdf({ format: "Letter", preferCSSPageSize: true });
      const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
      expect(pages, pathFor(lang, cds)).toBe(1);
    }
  }
});

test("the district page links to its one-page summary, in both languages", async ({ page }) => {
  await page.goto(`/district/${DISTRICTS[0]}`);
  await page.getByRole("link", { name: "Print a one-page summary" }).click();
  await expect(page).toHaveURL(new RegExp(`/district/${DISTRICTS[0]}/print$`));
  await page.goto(`/es/district/${DISTRICTS[0]}`);
  await page.getByRole("link", { name: "Imprimir un resumen de una página" }).click();
  await expect(page).toHaveURL(new RegExp(`/es/district/${DISTRICTS[0]}/print$`));
});

test("an unknown district gives the friendly not-found page", async ({ page }) => {
  // Status is 404 once cached but can be 200 on the first uncached hit (same as the district page), so check what people see.
  const res = await page.goto("/district/00000000000000/print");
  expect([200, 404]).toContain(res?.status());
  await expect(page.getByText("That page or district is not in Fair Notice.")).toBeVisible();
  await expect(page.locator(".print-sheet")).toHaveCount(0);
});
