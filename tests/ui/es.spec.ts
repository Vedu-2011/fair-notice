import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// Spanish pages. Runs against a sample server by default, or a live server with FN_LIVE=1.
const LIVE = !!process.env.FN_LIVE;
const DATA_DIR = join(process.cwd(), "public-data", LIVE ? "live" : "sample");
const DISTRICTS = LIVE
  ? ["19647330000000", "38684780000000", "30736500000000", "17640140000000", "06616140000000", "01611270000000"]
  : ["99000010000000", "99000020000000", "99000030000000", "99000040000000", "99000050000000"];
const PAGES = ["/es", "/es/languages", "/es/method", "/es/research", ...DISTRICTS.map((cds) => `/es/district/${cds}`)];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];

function readJson<T>(file: string): T {
  return JSON.parse(readFileSync(join(DATA_DIR, file), "utf8")) as T;
}

// Proper names the page may show as they are: districts, schools, counties, cities, product names.
function properNames(): string[] {
  const districts = readJson<{ name: string; county: string; city?: string }[]>("districts.json");
  const schools = readJson<{ name: string }[]>("schools.json");
  const fixed = [
    "Fair Notice",
    "PDF/UA",
    "veraPDF",
    "Claude Sonnet",
    "Claude Haiku",
    "Atkinson Hyperlegible Next",
    "Source Serif 4",
    "robots.txt",
    "Flesch-Kincaid",
    "Fernández Huerta",
    "Google Drive",
    "English",
    "GitHub",
  ];
  const all = [...fixed, ...districts.flatMap((d) => [d.name, d.county, d.city ?? ""]), ...schools.map((s) => s.name)];
  return [...new Set(all.filter((n) => n.length > 1))].sort((a, b) => b.length - a.length);
}
const NAMES = properNames();

// Common English words that should never show on a Spanish page outside a quote or a lang="en" part.
const ENGLISH_WORDS = new Set(
  "the and of to with this that which found notice school district page file language not from your you what how is are was has have can could did does only yearly parent rights check read reader screen online more other each every for on at or but by if so"
    .split(" "),
);

async function visibleSpanishText(page: Page): Promise<string> {
  return page.evaluate(() => {
    const clone = document.body.cloneNode(true) as HTMLElement;
    clone.querySelectorAll('[lang]:not([lang^="es"]), [data-quote], script, style, noscript, template').forEach((el) => el.remove());
    const attrs: string[] = [];
    clone.querySelectorAll("[aria-label], [placeholder], [title], [alt]").forEach((el) => {
      for (const a of ["aria-label", "placeholder", "title", "alt"]) {
        const v = el.getAttribute(a);
        if (v) attrs.push(v);
      }
    });
    return `${clone.textContent ?? ""}\n${attrs.join("\n")}`;
  });
}

function englishLeaks(text: string): string[] {
  let cleaned = text;
  for (const name of NAMES) cleaned = cleaned.split(name).join(" ");
  cleaned = cleaned.replace(/https?:\/\/\S+/g, " ").replace(/\S+@\S+/g, " ");
  const leaks: string[] = [];
  for (const line of cleaned.split(/(?<=[.!?:])\s+|\n/)) {
    const words = line.toLowerCase().match(/[a-záéíóúñü]+/g) ?? [];
    const hits = words.filter((w) => ENGLISH_WORDS.has(w));
    if (hits.length > 0) leaks.push(`${hits.join(",")} ← ${line.trim().slice(0, 140)}`);
  }
  return leaks;
}

for (const size of SIZES) {
  for (const path of PAGES) {
    test(`${path} at ${size.width}px: lang=es, hreflang, axe 0 serious/critical, one h1, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize(size);
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("html")).toHaveAttribute("lang", "es");
      await expect(page.locator("h1")).toHaveCount(1);
      for (const lang of ["en", "es", "x-default"]) {
        await expect(page.locator(`head link[rel="alternate"][hreflang="${lang}"]`)).toHaveCount(1);
      }
      await expect(page.locator("footer")).toContainText("Publicar en internet no es la única forma");
      await expect(page.locator("footer")).toContainText("Traducción hecha con ayuda de IA y revisada por código.");
      const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

for (const path of PAGES) {
  test(`${path}: no English words outside quotes and names`, async ({ page }) => {
    await page.goto(path);
    const text = await visibleSpanishText(page);
    expect(englishLeaks(text)).toEqual([]);
    expect(text).not.toMatch(/\bilegal|incumpl|\bviola\b|\bviolan\b/i);
  });
}

test("Spanish pages say the translation had AI help", async ({ page }) => {
  await page.goto("/es/method");
  await expect(page.locator("main")).toContainText("Traducción hecha con ayuda de IA");
});

test("keyboard: the language switch is reachable and keeps the page", async ({ page }) => {
  const cds = DISTRICTS[0];
  await page.goto(`/district/${cds}`);
  const toEs = page.getByRole("link", { name: "Español" });
  await toEs.focus();
  await expect(toEs).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/es/district/${cds}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  const toEn = page.getByRole("link", { name: "English" });
  await expect(toEn).toHaveAttribute("hreflang", "en");
  await toEn.focus();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(new RegExp(`/district/${cds}$`));
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
});

test("the switch is in the tab order on the Spanish home page", async ({ page }) => {
  await page.goto("/es");
  let reached = false;
  for (let i = 0; i < 12 && !reached; i++) {
    await page.keyboard.press("Tab");
    reached = await page.evaluate(() => document.activeElement?.textContent?.trim() === "English");
  }
  expect(reached).toBe(true);
});

test("Spanish links stay in Spanish", async ({ page }) => {
  await page.goto("/es");
  const hrefs = await page.locator("main a[href^='/'], header a[href^='/']").evaluateAll((as) =>
    as.filter((a) => a.getAttribute("hreflang") !== "en").map((a) => a.getAttribute("href") ?? ""),
  );
  expect(hrefs.length).toBeGreaterThan(0);
  for (const href of hrefs) expect(href, href).toMatch(/^\/es(\/|#|$)/);
});

test("unknown Spanish district gives the Spanish not-found page", async ({ page }) => {
  await page.goto("/es/district/12345678901234");
  await expect(page.locator("html")).toHaveAttribute("lang", "es");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("No se encontró la página");
});

test("/es/method: the expert quote stays in his English words, with my translation marked as mine", async ({ page }) => {
  await page.goto("/es/method");
  const quote = page.locator("#expert-quote");
  await expect(quote.locator('blockquote[lang="en"]')).toContainText("Some checks can be determined with strong reliability");
  await expect(quote).toContainText("traducción mía, no del autor");
  await expect(quote.locator("figcaption")).toHaveText(
    "Royce Kimmons, PhD, Brigham Young University (correo electrónico que me envió el 17 de diciembre de 2026, citado con su permiso)",
  );
  await expect(page.locator("#plain-counts")).toContainText("tienen las tres cosas");
});

test("/es home: the screen reader fact leads with the three plain checks in Spanish", async ({ page }) => {
  await page.goto("/es");
  await expect(page.locator("#fact-reader")).toContainText("pasan las tres pruebas sencillas");
  const fact = page.locator('li[aria-labelledby="fact-reader"]');
  for (const label of ["Tiene etiquetas (orden de lectura)", "Tiene título", "Dice en qué idioma está"]) {
    await expect(fact).toContainText(label);
  }
});

test("/es/method: says the plain checks do not judge whether a title or language is right", async ({ page }) => {
  await page.goto("/es/method");
  await expect(page.locator("#pdf-heading").locator("..")).toContainText("no si son correctos");
});
