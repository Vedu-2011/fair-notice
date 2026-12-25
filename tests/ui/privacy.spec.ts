import { expect, test, type Page } from "@playwright/test";
import { PRIVACY_UPDATED } from "../../lib/content/privacy";

// Checks what /privacy says: searching and picking a letter send nothing about it to the host.
const LIVE = Boolean(process.env.FN_LIVE);
const DISTRICT = LIVE ? "/district/38684780000000" : "/district/99000010000000";
const SEARCH = LIVE ? "irvine" : "sample";
// Greek, Cyrillic, Vietnamese, Polish, Arabic, Chinese.
const ALPHABETS = ["Ελληνικά", "Українська", "Tiếng Việt ằữợ", "Zażółć gęślą jaźń", "العربية", "中文"];
const SETTLE_MS = 600;

/** Every request the page makes from now on, as path + query. */
function record(page: Page): string[] {
  const seen: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (u.protocol.startsWith("http")) seen.push(u.origin === new URL(page.url()).origin ? u.pathname + u.search : u.href);
  });
  return seen;
}

async function open(page: Page, path: string) {
  await page.addInitScript(() => { window.print = () => {}; });
  await page.goto(path, { waitUntil: "networkidle" });
}

for (const home of ["/", "/es"]) {
  test(`${home}: searching asks for the one full list, and nothing else, whatever is typed`, async ({ page }) => {
    await open(page, home);
    const seen = record(page);
    const box = page.getByRole("searchbox");
    for (const text of [...ALPHABETS, SEARCH]) {
      await box.fill(text);
      await page.waitForTimeout(SETTLE_MS);
    }
    await expect(page.getByRole("search").getByRole("listitem").first()).toBeVisible();
    await page.getByRole("search").getByRole("listitem").first().hover();
    await page.waitForTimeout(SETTLE_MS);
    expect(seen).toEqual([`/search-index/${home === "/" ? "en" : "es"}`]);
  });
}

for (const prefix of ["", "/es"]) {
  test(`${prefix || "/"} letter: picking any language, copying and printing send nothing`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await open(page, prefix + DISTRICT);
    const seen = record(page);
    const select = page.locator("section:has(#do-heading) select");
    const codes = await select.locator("option").evaluateAll((o) => o.map((x) => (x as HTMLOptionElement).value));
    expect(codes.length).toBeGreaterThan(10);
    for (const code of codes) {
      await select.selectOption(code);
      await expect(page.locator(`.print-letter[lang="${code}"]`)).toBeVisible();
      await page.waitForTimeout(100);
    }
    await page.locator("section:has(#do-heading) button").first().click();
    await page.locator("section:has(#do-heading) button").nth(1).click();
    await page.waitForTimeout(SETTLE_MS);
    expect(seen).toEqual([]);
  });
}

test("the link to one language's letter opens it without telling the host the language", async ({ page }) => {
  await open(page, LIVE ? "/district/30736500000000" : "/district/99000030000000");
  const seen = record(page);
  const link = page.locator('main a[href*="letter-"], main a[href*="lang="]').first();
  const code = ((await link.getAttribute("href")) ?? "").replace(/^.*(letter-|lang=)/, "").replace(/#.*/, "");
  const select = page.locator("section:has(#do-heading) select");
  await link.click();
  await expect(select).toHaveValue(code);
  await expect(page.locator("#do-heading")).toBeInViewport();
  expect(seen).toEqual([]);
  // Pick another letter, then use the same link again: it still opens the letter it names.
  await select.selectOption("en");
  await link.click();
  await expect(select).toHaveValue(code);
  expect(seen).toEqual([]);
});

test("an older ?lang= link still opens that letter, and an unknown one is ignored", async ({ page }) => {
  await open(page, `${DISTRICT}?lang=ko#do-heading`);
  const select = page.locator("section:has(#do-heading) select");
  await expect(select).toHaveValue("ko");
  // Moving around the page afterwards (the skip link does this) keeps the letter the visitor picked.
  await select.selectOption("es");
  await page.evaluate(() => { window.location.hash = "main"; });
  await page.waitForTimeout(200);
  await expect(select).toHaveValue("es");
  await open(page, `${DISTRICT}?lang=%3Cscript%3E#letter-%22%3E%3Cimg%20src=x%3E`);
  await expect(select).toHaveValue(/^[a-z]{2,3}(-\w+)?$/);
});

test("no cookies and nothing saved in the browser", async ({ page, context }) => {
  await open(page, "/");
  await page.getByRole("searchbox").fill(SEARCH);
  await page.getByRole("search").getByRole("listitem").first().getByRole("link").click();
  await page.waitForURL(/\/district\//);
  await page.locator("section:has(#do-heading) select").selectOption("vi");
  expect(await context.cookies()).toEqual([]);
  const stored = await page.evaluate(async () => ({
    local: localStorage.length,
    session: sessionStorage.length,
    databases: (await indexedDB.databases()).length,
    caches: (await caches.keys()).length,
    workers: (await navigator.serviceWorker.getRegistrations()).length,
  }));
  expect(stored).toEqual({ local: 0, session: 0, databases: 0, caches: 0, workers: 0 });
});

test("links to other sites don't say the visitor came from here", async ({ page }) => {
  for (const path of ["/", "/method", "/research", "/privacy", DISTRICT, `${DISTRICT}/print`]) {
    await page.goto(path);
    const bad = await page.locator('a[href^="http"]').evaluateAll((links) =>
      links.filter((a) => (a as HTMLAnchorElement).origin !== location.origin && !(a as HTMLAnchorElement).relList.contains("noreferrer")).map((a) => a.outerHTML.slice(0, 200)));
    expect(bad, path).toEqual([]);
  }
});

test("the privacy page shows the day its words last changed, not the day before", async ({ page }) => {
  const [year, , day] = PRIVACY_UPDATED.slice(0, 10).split("-").map(Number);
  await page.goto("/privacy");
  await expect(page.getByText(/^Last updated/)).toContainText(` ${day}, ${year}`);
  await page.goto("/es/privacy");
  await expect(page.getByText(/^Última actualización/)).toContainText(`: ${day} de `);
});
