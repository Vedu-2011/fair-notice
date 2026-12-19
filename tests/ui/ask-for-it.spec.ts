import { readFileSync } from "node:fs";
import { join } from "node:path";
import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";

// "Ask the district for this notice" on district pages. Runs against a sample server by default, or a live one with FN_LIVE=1.
// Picks its districts from the published data, so it works for both.
const LIVE = !!process.env.FN_LIVE;
const DATA_DIR = join(process.cwd(), "public-data", LIVE ? "live" : "sample");
const AXE_TAGS = ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"];
const SIZES = [
  { width: 375, height: 812 },
  { width: 1440, height: 900 },
];

type Finding = { districtCds: string; language: string; verdict: string };
const findings = JSON.parse(readFileSync(join(DATA_DIR, "findings.json"), "utf8")) as Finding[];
const asks = findings.filter((f) => f.verdict === "Not found online" || f.verdict === "Can't tell");
const pick = (re: RegExp) => asks.find((f) => re.test(f.language));
// A language with no ready-made translated letter (not Spanish, Chinese or Vietnamese).
const OTHER = asks.find((f) => !/spanish|chinese|mandarin|cantonese|vietnamese/i.test(f.language));
const FOUND = findings.find((f) => f.verdict === "Found");

const slug = (language: string) => language.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const BUTTON = { en: "Ask the district for this notice", es: "Pedir este aviso al distrito" };
const pathFor = (lang: "en" | "es", cds: string) => `${lang === "es" ? "/es" : ""}/district/${cds}`;

function card(page: Page, f: Finding) {
  return page.locator(`#lang-${slug(f.language)}`);
}

async function openAsk(page: Page, f: Finding, lang: "en" | "es" = "en") {
  await page.goto(pathFor(lang, f.districtCds));
  const c = card(page, f);
  await c.getByRole("button", { name: BUTTON[lang] }).click();
  return c;
}

test.describe("Ask the district for this notice", () => {
  test("there is test data for it", () => {
    expect(asks.length).toBeGreaterThan(0);
    expect(OTHER).toBeTruthy();
  });

  test("only Not found online and Can't tell cards get the button; Found cards do not", async ({ page }) => {
    test.skip(!FOUND, "no Found finding in this data");
    await page.goto(pathFor("en", FOUND!.districtCds));
    await expect(card(page, FOUND!)).toBeVisible();
    await expect(card(page, FOUND!).getByRole("button", { name: BUTTON.en })).toHaveCount(0);
    const f = asks[0];
    await page.goto(pathFor("en", f.districtCds));
    await expect(card(page, f).getByRole("button", { name: BUTTON.en })).toBeVisible();
  });

  for (const [name, re, lang, text] of [
    ["Spanish", /spanish/i, "es", "Notificación Anual de los Derechos de los Padres"],
    ["Chinese", /chinese|mandarin|cantonese/i, "zh-Hans", "家长权利年度通知"],
    ["Vietnamese", /vietnamese/i, "vi", "Thông Báo Hằng Năm về Quyền của Phụ Huynh"],
  ] as const) {
    test(`${name}: form opens, both letters show side by side, name and school go into both`, async ({ page }) => {
      const f = pick(re);
      test.skip(!f, `no ${name} Not found / Can't tell in this data`);
      await page.setViewportSize({ width: 1440, height: 900 });
      const c = await openAsk(page, f!);
      const panel = c.getByRole("region", { name: /A letter asking for the/ });
      await expect(panel).toBeVisible();
      await expect(panel.getByRole("heading", { level: 4 })).toBeFocused();
      await expect(c.getByRole("button", { name: BUTTON.en })).toHaveCount(0);
      await panel.getByLabel("Your name (optional)").fill("Pat Rivera");
      await panel.getByLabel("Your child's school (optional)").fill("Maple Elementary");
      const parent = panel.locator(`.ask-letter > div[lang="${lang}"]`).first();
      const english = panel.locator('.ask-letter > div[lang="en"]').first();
      await expect(parent).toContainText(text);
      await expect(parent).toContainText("Pat Rivera");
      await expect(parent).toContainText("Maple Elementary");
      await expect(parent).toContainText("48985(a)");
      await expect(english).toContainText("Annual Notification of Parent Rights");
      await expect(english).toContainText("Pat Rivera");
      await expect(english).toContainText("Maple Elementary");
      await expect(english).toContainText("California Education Code section 48985(a)");
      await expect(english).toContainText("California Code of Regulations, title 5, section 11316");
      // Side by side on a wide screen: the two letters share one row.
      const a = await parent.boundingBox();
      const b = await english.boundingBox();
      expect(Math.abs(a!.y - b!.y)).toBeLessThan(60);
      expect(b!.x).toBeGreaterThan(a!.x);
      await expect(panel).toContainText("Machine translation");
      await expect(panel).not.toContainText(/illegal|noncompliant|violat/i);
    });
  }

  test("a language with no ready-made translation gets the English letter, a plain note and a link to the other languages", async ({ page }) => {
    const c = await openAsk(page, OTHER!);
    const panel = c.getByRole("region", { name: /A letter asking for the/ });
    await expect(panel.locator(".ask-letter")).toHaveCount(1);
    await expect(panel).toContainText("I do not have a ready-made");
    await expect(panel.getByRole("heading", { name: "The letter" })).toBeVisible();
    await expect(panel).not.toContainText("Same letter in English");
    await expect(panel.getByRole("link", { name: /Other languages are in the request box/ })).toHaveAttribute("href", /#do-heading$/);
    await expect(panel).not.toContainText("Machine translation");
  });

  test("copy puts both letters on the clipboard; email opens with no recipient; the find-your-office links are real", async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    const f = pick(/spanish/i) ?? pick(/chinese|mandarin|cantonese/i) ?? pick(/vietnamese/i)!;
    const c = await openAsk(page, f);
    const panel = c.getByRole("region", { name: /A letter asking for the/ });
    await panel.getByLabel("Your name (optional)").fill("Pat Rivera");
    await panel.getByRole("button", { name: "Copy the letters" }).click();
    await expect(panel.getByRole("status")).toContainText("Copied");
    const clip = await page.evaluate(() => navigator.clipboard.readText());
    expect(clip).toContain("Annual Notification of Parent Rights");
    expect(clip).toContain("----------");
    expect(clip.match(/Pat Rivera/g)?.length).toBe(2);
    // The Spanish page names no wrong-language text: the English letter heading is not tagged lang=en.
    await expect(panel.locator('h5[lang="en"]')).toHaveCount(0);
    const mail = await panel.getByRole("link", { name: "Open in email" }).getAttribute("href");
    expect(mail?.startsWith("mailto:?subject=")).toBe(true);
    expect(decodeURIComponent(mail!)).toContain("48985(a)");
    expect(mail!.length).toBeLessThan(2300);
    await expect(panel.getByRole("heading", { name: "Find your district office" })).toBeVisible();
    await expect(panel.getByRole("link", { name: /California School Directory/ })).toHaveAttribute("href", "https://www.cde.ca.gov/SchoolDirectory/");
    // Every link in the panel is https, or the mailto above. The page never invents an email address.
    const hrefs = await panel.locator("a").evaluateAll((as) => as.map((a) => (a as HTMLAnchorElement).getAttribute("href") ?? ""));
    for (const h of hrefs) expect(h.startsWith("https://") || h.startsWith("mailto:?subject=") || h.endsWith("#do-heading")).toBe(true);
    expect(hrefs.some((h) => /^mailto:[^?]/.test(h))).toBe(false);
  });

  test("nothing is sent or stored: no request leaves the page and no storage is written", async ({ page }) => {
    const f = asks[0];
    await page.goto(pathFor("en", f.districtCds));
    const before = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, cookies: document.cookie }));
    const posts: string[] = [];
    page.on("request", (r) => {
      if (r.method() !== "GET") posts.push(`${r.method()} ${r.url()}`);
    });
    await card(page, f).getByRole("button", { name: BUTTON.en }).click();
    const panel = card(page, f).getByRole("region", { name: /A letter asking for the/ });
    await panel.getByLabel("Your name (optional)").fill("Pat Rivera");
    await panel.getByLabel("Your child's school (optional)").fill("Maple Elementary");
    await panel.getByRole("button", { name: "Copy the letters" }).click();
    expect(posts).toEqual([]);
    const after = await page.evaluate(() => ({ local: localStorage.length, session: sessionStorage.length, cookies: document.cookie }));
    expect(after).toEqual(before);
  });

  test("keyboard only: Tab to the button, Enter opens, fields and buttons are reachable, Close returns focus to the button", async ({ page }) => {
    const f = asks[0];
    await page.goto(pathFor("en", f.districtCds));
    const button = card(page, f).getByRole("button", { name: BUTTON.en });
    await button.focus();
    await expect(button).toBeFocused();
    await page.keyboard.press("Enter");
    const panel = card(page, f).getByRole("region", { name: /A letter asking for the/ });
    await expect(panel.getByRole("heading", { level: 4 })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(panel.getByLabel("Your name (optional)")).toBeFocused();
    await page.keyboard.type("Pat");
    await page.keyboard.press("Tab");
    await expect(panel.getByLabel("Your child's school (optional)")).toBeFocused();
    for (const name of ["Copy the letters", "Print the letters"]) {
      await page.keyboard.press("Tab");
      await expect(panel.getByRole("button", { name })).toBeFocused();
    }
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("link", { name: "Open in email" })).toBeFocused();
    await page.keyboard.press("Tab");
    await expect(panel.getByRole("button", { name: "Close" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(panel).toHaveCount(0);
    await expect(card(page, f).getByRole("button", { name: BUTTON.en })).toBeFocused();
  });

  test("print: the Print button prints only the letters (no header, no other card, no form)", async ({ page }) => {
    const f = pick(/spanish|chinese|mandarin|vietnamese/i)!;
    await page.addInitScript(() => {
      (window as unknown as { __printed: string[] }).__printed = [];
      window.print = () => {
        const marked = document.querySelector("[data-printing]");
        (window as unknown as { __printed: string[] }).__printed.push(marked ? marked.textContent ?? "" : "NO MARK");
      };
    });
    const c = await openAsk(page, f);
    const panel = c.getByRole("region", { name: /A letter asking for the/ });
    await panel.getByRole("button", { name: "Print the letters" }).click();
    const printed = await page.evaluate(() => (window as unknown as { __printed: string[] }).__printed);
    expect(printed).toHaveLength(1);
    expect(printed[0]).toContain("48985(a)");
    expect(printed[0]).not.toContain("Copy the letters");
    // While the mark is on, in print view only the two letters show.
    await page.evaluate(() => document.querySelector(".print-ask")?.setAttribute("data-printing", ""));
    await page.emulateMedia({ media: "print" });
    await expect(page.locator("header").first()).toBeHidden();
    await expect(panel.getByRole("button", { name: "Copy the letters" })).toBeHidden();
    await expect(panel.getByLabel("Your name (optional)")).toBeHidden();
    await expect(page.locator("[data-printing] .ask-letter").first()).toBeVisible();
    await expect(page.locator(".print-letter")).toBeHidden();
    // The letters print on their own pages: the PDF has at least as many pages as letters.
    const letters = await page.locator("[data-printing] .ask-letter").count();
    const pdf = await page.pdf({ format: "Letter" });
    const pages = (pdf.toString("latin1").match(/\/Type\s*\/Page[^s]/g) ?? []).length;
    expect(pages).toBeGreaterThanOrEqual(letters);
    expect(pages).toBeLessThanOrEqual(letters * 2);
  });

  test("the Spanish page has the button and the form in Spanish, with the English letter marked lang=en", async ({ page }) => {
    const f = pick(/spanish/i) ?? asks[0];
    const c = await openAsk(page, f, "es");
    const panel = c.getByRole("region", { name: /Una carta para pedir el aviso/ });
    await expect(panel).toBeVisible();
    await expect(panel.getByLabel("Su nombre (opcional)")).toBeVisible();
    await expect(panel.getByRole("button", { name: "Copiar las cartas" })).toBeVisible();
    await expect(panel.getByRole("link", { name: "Abrir en el correo" })).toBeVisible();
    await expect(panel.locator('.ask-letter > div[lang="en"]').first()).toContainText("Annual Notification of Parent Rights");
    await expect(panel).toContainText("Directorio de Escuelas de California");
  });

  for (const lang of ["en", "es"] as const) {
    for (const size of SIZES) {
      test(`${lang} with the form open at ${size.width}px: axe 0 serious/critical, no sideways scroll`, async ({ page }) => {
        await page.setViewportSize(size);
        const f = pick(/spanish/i) ?? asks[0];
        const c = await openAsk(page, f, lang);
        const panel = c.getByRole("region");
        await panel.first().waitFor();
        const results = await new AxeBuilder({ page }).withTags(AXE_TAGS).analyze();
        const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
        expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
        const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        expect(overflow).toBeLessThanOrEqual(0);
      });
    }
  }

  test("text zoomed to 200% at 375px: the form and letters stay inside the screen", async ({ page }) => {
    // The site header already scrolls sideways at this zoom (it did before this feature), so this checks only the new panel.
    await page.setViewportSize({ width: 375, height: 812 });
    const f = pick(/spanish/i) ?? asks[0];
    const c = await openAsk(page, f);
    await page.evaluate(() => {
      document.documentElement.style.fontSize = "200%";
    });
    const panel = c.getByRole("region", { name: /A letter asking for the/ });
    const outside = await panel.evaluate((root) => {
      const limit = document.documentElement.clientWidth + 1;
      return [root, ...root.querySelectorAll("*")]
        .filter((e) => e.getBoundingClientRect().right > limit)
        .map((e) => `${e.tagName}.${String(e.className).slice(0, 40)} ${Math.round(e.getBoundingClientRect().right)}`);
    });
    expect(outside).toEqual([]);
  });
});
