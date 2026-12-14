import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Runs only against a server started with FN_DATA=live (set FN_LIVE=1 when running Playwright).
test.skip(!process.env.FN_LIVE, "live-data checks: run with FN_LIVE=1 against an FN_DATA=live server");

const PAGES = ["/", "/district/17640140000000", "/district/19647330000000", "/district/01611270000000", "/method", "/languages"];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];

for (const size of SIZES) {
  for (const path of PAGES) {
    test(`live ${path} at ${size.width}px: axe 0 serious/critical, one h1, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(size);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("footer")).toContainText("Posting online is not the only way a district can send notices.");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
      const text = (await page.locator("body").innerText()).toLowerCase();
      for (const word of ["illegal", "noncompliant", "violates"]) expect(text).not.toContain(word);
    });
  }
}

test("live 200% zoom (640px wide) keeps everything on screen", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  for (const path of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("live home shows the language facts that match the manifest", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#fact-reader")).toContainText(/\d+ of \d+ yearly parent rights PDFs pass the full test for screen readers/);
  const lang = page.locator("#fact-language");
  if ((await lang.innerText()).includes("required languages")) {
    // FULL mode: the big number is "found of required" and both sides of the Spanish split are shown.
    await expect(lang).toContainText(/[\d,]+ of [\d,]+ required languages: notice found online\./);
    const main = page.locator("main");
    await expect(main).toContainText(/Spanish\s*\d+%/);
    await expect(main).toContainText(/Every other language\s*\d+%/);
    await page.getByRole("link", { name: "See each language" }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("By language");
    await expect(page.getByRole("table").first()).toContainText("Spanish");
  } else {
    await expect(lang).toContainText(/\d+ of \d+ districts have a 2025-26 or 2026-27 yearly parent rights notice/);
  }
});

test("live keyboard only: skip link, search by city, open a district", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: "Skip to main content" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByLabel("Find your school district").focus();
  await page.keyboard.type("kelseyville");
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /Kelseyville Unified/ }).first()).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/district\/17640140000000$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kelseyville Unified");
});

test("live district: robots note and what-you-can-do request", async ({ page }) => {
  await page.goto("/district/19647330000000");
  await page.getByText(/Handbooks, other documents and older files/).click();
  await expect(page.getByText(/asked automated tools not to download/).locator("visible=true").first()).toBeVisible();
  await expect(page.getByLabel("Language of the request")).toBeVisible();
});
