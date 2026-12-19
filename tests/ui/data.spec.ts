import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { createHash } from "node:crypto";

// /data and /es/data: the open data release page. Needs a server built with FN_DATA=live (the release is real data only).
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];
const PAGES = [
  { path: "/data", lang: "en" },
  { path: "/es/data", lang: "es" },
];
const FILES = ["verdicts.csv", "pairs.csv", "evidence_urls.csv", "CODEBOOK.md", "DATASHEET.md", "LICENSE", "CITATION.cff", "zenodo.json", "MANIFEST.sha256"];

for (const p of PAGES) {
  for (const size of SIZES) {
    test(`${p.path} at ${size.width}px: axe 0 serious/critical, one h1, safety note, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(size);
      const res = await page.goto(p.path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", p.lang);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("h1")).toHaveText("Open data");
      await expect(page.locator("main")).toContainText("not findings that a district broke the law");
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
}

test("/data lists all nine files, each link works, and the page checksums match the real bytes", async ({ page, request }) => {
  await page.goto("/data");
  const sums = new Map<string, string>();
  const rows = page.locator("#check tbody tr");
  for (let i = 0; i < (await rows.count()); i++) {
    sums.set((await rows.nth(i).locator("th").innerText()).trim(), (await rows.nth(i).locator("td").innerText()).trim());
  }
  for (const name of FILES) {
    const link = page.locator(`#files a[href="/data/release/v1/${name}"]`);
    await expect(link).toHaveCount(1);
    const res = await request.get(`/data/release/v1/${name}`);
    expect(res.status(), name).toBe(200);
    if (name !== "MANIFEST.sha256") expect(createHash("sha256").update(await res.body()).digest("hex"), name).toBe(sums.get(name));
  }
});

test("/data shows a codebook table for each CSV, with the verdict column described", async ({ page }) => {
  await page.goto("/data");
  for (const file of ["verdicts.csv", "pairs.csv", "evidence_urls.csv"]) {
    await expect(page.locator(`#codebook h3`, { hasText: file })).toHaveCount(1);
  }
  await expect(page.locator("#codebook tbody th", { hasText: /^verdict$/ })).toHaveCount(2); // verdicts.csv and evidence_urls.csv
});
