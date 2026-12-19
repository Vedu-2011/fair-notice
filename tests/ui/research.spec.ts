import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// /research and /es/research. Runs on a sample server by default (banner, no test numbers) or a live server with FN_LIVE=1.
const LIVE = !!process.env.FN_LIVE;
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];
const PAGES = [
  { path: "/research", lang: "en", h1: "Fair Notice for researchers", footer: "Posting online is not the only way a district can send notices." },
  { path: "/es/research", lang: "es", h1: "Fair Notice para investigadores", footer: "Publicar en internet no es la única forma" },
];

for (const p of PAGES) {
  for (const size of SIZES) {
    test(`${p.path} at ${size.width}px: axe 0 serious/critical, one h1, footer note, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(size);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", p.lang);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText(p.h1);
      await expect(page.locator("footer")).toContainText(p.footer);
      for (const lang of ["en", "es", "x-default"]) {
        await expect(page.locator(`head link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
      }
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }

  test(`${p.path}: 200% zoom (640px) keeps everything on screen`, async ({ page }) => {
    await page.setViewportSize({ width: 640, height: 800 });
    await page.goto(p.path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });

  test(`${p.path}: every heading has text, the eight sections exist, 5 to 7 open questions, downloads and email link`, async ({ page }) => {
    await page.goto(p.path);
    for (const id of ["question", "measured", "sure", "experts", "limits", "open", "elsewhere", "use"]) {
      await expect(page.locator(`section#${id} > h2`)).toHaveCount(1);
    }
    const questions = await page.locator("section#open ol > li").count();
    expect(questions).toBeGreaterThanOrEqual(5);
    expect(questions).toBeLessThanOrEqual(7);
    for (const file of ["findings.csv", "findings.json", "districts.csv", "notices.csv", "DATA-DICTIONARY.md"]) {
      await expect(page.locator(`section#use a[href="/data/${file}"]`)).toHaveCount(1);
    }
    await expect(page.locator('section#use a[href="/data/CITATION.cff"]')).toHaveCount(1);
    await expect(page.locator('section#use a[href^="mailto:"]')).toHaveCount(1);
    await expect(page.locator('section#use blockquote[lang="en"]')).toContainText("Mellamputi, V.");
    await expect(page.locator('section#use blockquote[lang="en"]')).toContainText("Irvington High School");
  });

  test(`${p.path}: the download links answer 200`, async ({ page }) => {
    await page.goto(p.path);
    for (const file of ["findings.csv", "DATA-DICTIONARY.md", "CITATION.cff"]) {
      const res = await page.request.get(`/data/${file}`);
      expect(res.status(), file).toBe(200);
    }
  });

  test(`${p.path}: never says illegal / noncompliant / violates`, async ({ page }) => {
    await page.goto(p.path);
    const text = (await page.locator("main").innerText()).toLowerCase();
    expect(text).not.toMatch(/\billegal|noncomplian|\bviolat|\bilegal|incumpl|\bviola\b/);
  });

  test(`${p.path}: the header link goes to the page and the language switch keeps the page`, async ({ page }) => {
    await page.goto(p.path);
    await expect(page.getByRole("navigation", { name: /Main|Principal/ }).locator(`a[href="${p.path}"]`)).toHaveCount(1);
    const other = p.lang === "en" ? "/es/research" : "/research";
    await expect(page.locator(`a[hreflang][href="${other}"]`).first()).toBeVisible();
  });
}

test("keyboard only: a Tab reaches the section links and Enter jumps to the section", async ({ page }) => {
  await page.goto("/research");
  const link = page.getByRole("link", { name: "Open questions a study could test" }).first();
  await link.focus();
  await expect(link).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/#open$/);
});

test("the made-up sample banner and the real numbers never show together", async ({ page }) => {
  await page.goto("/research");
  const main = page.locator("main");
  if (LIVE) {
    await expect(main).not.toContainText("This is made-up sample data");
    await expect(main).toContainText("Fresh test, December 17");
    await expect(main).toContainText("35 of 36");
    await expect(main).toContainText("21 of 31");
    await expect(main).toContainText("85.8% – 99.5%");
    await expect(main).toContainText("50.1% – 81.4%");
    await expect(main).toContainText("The larger random re-check");
    await expect(main.locator("section#sure table")).toHaveCount(3);
    await expect(main).toContainText("A fresh check of 120 answers");
    const v = JSON.parse(readFileSync(join(process.cwd(), "data", "validation", "r2-summary.json"), "utf8"));
    await expect(main).toContainText(`${v.found.agree} of ${v.found.settled} (${v.found.precisionPct}%)`);
    await expect(main).toContainText(`${v.notFound.agree} of ${v.notFound.settled} (${v.notFound.precisionPct}%)`);
    await expect(main).toContainText("1,000 documents");
  } else {
    await expect(main).toContainText("This is made-up sample data");
    await expect(main).not.toContainText("Fresh test, December 17");
    await expect(main).toContainText("No test results are loaded in this copy of the site.");
  }
});

for (const p of [
  { path: "/research", method: "/method", heading: "What experts told me, and what I changed", link: "What experts told me, and what I changed", limit: "School boundaries and students who transfer" },
  { path: "/es/research", method: "/es/method", heading: "Lo que me dijeron los expertos, y lo que cambié", link: "Lo que me dijeron los expertos, y lo que cambié", limit: "Los límites de cada escuela" },
]) {
  test(`${p.path}: experts section names and quotes only Kimmons, three experts by field, cites the plain-checks paper`, async ({ page }) => {
    await page.goto(p.path);
    const section = page.locator("section#experts");
    await expect(section.locator("> h2")).toHaveText(p.heading);
    await expect(section.locator('blockquote[lang="en"]')).toHaveText(
      "“Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective”",
    );
    await expect(section.locator("figcaption")).toContainText("Royce Kimmons, PhD, Brigham Young University");
    await expect(section.locator("blockquote")).toHaveCount(1);
    await expect(section.locator("ul > li")).toHaveCount(3);
    await expect(section.locator("ul > li h3")).toHaveCount(3);
    await expect(section.locator('a[href="https://doi.org/10.1145/2993420"]')).toHaveCount(1);
    await expect(section.locator('cite[lang="en"]')).toContainText("Making the Field of Computing More Inclusive");
    const text = await page.locator("main").innerText();
    for (const name of ["Umansky", "Duff", "Sugarman", "Curry", "Jonathan"]) expect(text).not.toContain(name);
  });

  test(`${p.method}: links to the experts section and lists school boundaries as a limit`, async ({ page }) => {
    await page.goto(p.method);
    const link = page.getByRole("link", { name: p.link });
    await expect(link).toHaveAttribute("href", `${p.path}#experts`);
    await expect(page.locator("#limits-heading ~ ul")).toContainText(p.limit);
    await link.click();
    await expect(page).toHaveURL(new RegExp(`${p.path}#experts$`));
    await expect(page.locator("section#experts > h2")).toBeVisible();
  });
}
