import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { readFileSync } from "node:fs";
import { join } from "node:path";

// Runs only against a server started with FN_DATA=live (set FN_LIVE=1 when running Playwright).
test.skip(!process.env.FN_LIVE, "live-data checks: run with FN_LIVE=1 against an FN_DATA=live server");

// Districts: Kelseyville (Spanish Found), LAUSD (all Can't tell), Albany (no required language),
// San Francisco (Chinese + Arabic Found), Irvine (Chinese Not found online), Cajon Valley (Arabic Found, Pashto Not found online).
const SF = "/district/38684780000000";
const IRVINE = "/district/30736500000000";
const LAUSD = "/district/19647330000000";
const LINK_ONLY = "/district/06616140000000";
const PAGES = ["/", "/district/17640140000000", LAUSD, "/district/01611270000000", SF, IRVINE, "/district/37679910000000", LINK_ONLY, "/method", "/languages"];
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
  await expect(page.locator("#fact-reader")).toContainText(/\d+ of \d+ yearly parent rights PDFs pass all three plain checks a screen reader needs/);
  const m = JSON.parse(readFileSync(join(process.cwd(), "public-data", "live", "manifest.json"), "utf8")).summary;
  const reader = page.getByRole("listitem", { name: /plain checks/ });
  await expect(reader).toContainText(`${m.heroPdfsThreeChecks.toLocaleString("en-US")} of ${m.heroPdfsChecked.toLocaleString("en-US")} yearly`);
  await expect(reader).toContainText(`Full PDF/UA test (very strict): ${m.heroPdfUaPassed} of ${m.heroPdfUaTested} pass.`);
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
  await expect(page.getByRole("link", { name: /Kelseyville Unified/ }).first()).toBeVisible();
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

test("live verdicts: Found, Not found online (non-Spanish) and Can't tell each show on their district page", async ({ page }) => {
  // Scoped to the language card, so the legend's words can't make it pass.
  await page.goto(SF);
  await expect(page.locator("#lang-chinese")).toContainText("Found");
  await expect(page.locator("#lang-chinese")).not.toContainText("Not found online");
  await page.goto(IRVINE);
  await expect(page.locator("#lang-chinese")).toContainText("Not found online");
  await page.goto(LAUSD);
  await expect(page.locator("#lang-spanish")).toContainText("Can't tell");
});

test("live district: Hear it and the request letter work", async ({ page }) => {
  await page.goto(IRVINE);
  await expect(page.getByRole("heading", { name: "What a screen reader does with these files" })).toBeVisible();
  await expect(page.getByText("This is not a recording.")).toBeVisible();
  const select = page.getByLabel("Language of the request");
  await expect(select).toBeVisible();
  const before = await page.locator("[lang][dir]").filter({ hasText: "Irvine Unified" }).first().innerText();
  const options = await select.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value));
  const other = options.find((v) => v !== options[0]);
  expect(other).toBeTruthy();
  await select.selectOption(other!);
  const after = await page.locator("[lang][dir]").filter({ hasText: "Irvine Unified" }).first().innerText();
  expect(after).not.toEqual(before);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copy the request" }).click();
  await expect(page.getByRole("status").filter({ hasText: /Cop/ })).toBeVisible();
});

test("live link-only Found says so in words", async ({ page }) => {
  await page.goto(LINK_ONLY);
  await expect(page.locator("main")).toContainText("Found (link only)");
  // The meaning is said once above the table, not on every row (judges round 3).
  await expect(page.locator("main")).toContainText("Found (link only) means a link on the district's page names the file; I did not open it.");
  await expect(page.locator("main")).not.toContainText("I did not find a 2026-27 or 2025-26 yearly parent rights notice");
});

test("live /method shows the blind accuracy check", async ({ page }) => {
  await page.goto("/method");
  await expect(page.getByRole("heading", { name: "How often is it right?" })).toBeVisible();
  await expect(page.locator("main")).toContainText(/Found: right \d+ of \d+/);
  await expect(page.locator("main")).toContainText(/I re-scored the same pairs \(not a fresh blind test\): Found right \d+ of \d+, Not found online right \d+ of \d+ \(\d+%\)/);
  await expect(page.locator("#fresh-test")).toContainText(/fresh blind test on \d+ new pairs/);
});

test("live home names the most common Can't tell reasons, with counts", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("#cant-tell-causes")).toHaveText(/^Can't tell means my tool could not settle it, not that the district failed\. Most common reasons: [^()]+ \(\d[\d,]*\), [^()]+ \(\d[\d,]*\), [^()]+ \(\d[\d,]*\)\.$/);
});

test("district page: compared-with-the-state line, right-of-reply link and data-checked date (en + es)", async ({ page }) => {
  for (const [prefix, compare, reply, checked] of [
    ["", /Across the districts I checked, I found the notice online for \d+% of required languages \([\d,]+ of [\d,]+\)/, "Is something here wrong? Tell me", /Data checked /],
    ["/es", /En los distritos que revisé, encontré el aviso en internet para el \d+% de los idiomas requeridos/, "¿Hay algo equivocado aquí? Dígamelo", /Datos revisados el /],
  ] as const) {
    await page.goto(`${prefix}${SF}`);
    await expect(page.getByText(compare)).toBeVisible();
    await expect(page.getByRole("heading", { name: reply })).toBeVisible();
    await expect(page.getByText(checked)).toBeVisible();
    const href = await page.getByRole("link", { name: /Report a problem|Reportar un problema/ }).getAttribute("href");
    expect(href).toContain("https://github.com/Vedu-2011/fair-notice/issues/new?");
    expect(href).toContain("38684780000000");
    expect(href).not.toMatch(/@/);
  }
});

test("method page: questions people ask, corrections log and data downloads (en + es)", async ({ page, request }) => {
  await page.goto("/method");
  await expect(page.getByRole("heading", { name: "Questions people ask" })).toBeVisible();
  await expect(page.locator("#faq-heading ~ div").getByText("No.", { exact: false }).first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "What I changed after checking" })).toBeVisible();
  await expect(page.getByRole("table", { name: /changed/i })).toBeVisible();
  await expect(page.locator("#data-heading")).toBeVisible();
  for (const file of ["findings.csv", "findings.json", "districts.csv", "notices.csv", "DATA-DICTIONARY.md"]) {
    const res = await request.get(`/data/${file}`);
    expect(res.status(), file).toBe(200);
  }
  await page.goto("/es/method");
  await expect(page.locator("#faq-heading")).toBeVisible();
  await expect(page.locator("#corrections-heading")).toBeVisible();
  await expect(page.locator("#data-heading")).toBeVisible();
  await expect(page.locator("footer").getByRole("link", { name: "Descargar los datos (CSV)" })).toHaveAttribute("href", "/data/findings.csv");
});

test("live /method 'How sure I am' reads the 1,000-document re-check from rigor.json (en + es)", async ({ page }) => {
  const r = JSON.parse(readFileSync(join(process.cwd(), "public-data", "live", "rigor.json"), "utf8"));
  const { language: lang, schoolYear: year, kindOfDocument: kind } = r.fields;
  const n = (x: number) => x.toLocaleString("en-US");
  for (const [path, of, kindWord] of [["/method", " of ", "weak label"], ["/es/method", " de ", "clasificación débil"]] as const) {
    await page.goto(path);
    const sure = page.locator("#how-sure");
    await expect(sure.getByRole("heading", { level: 3 })).toBeVisible();
    await expect(sure).toContainText(`${n(r.n - r.notRead)}`);
    await expect(sure).toContainText(`${lang.bothAgreementPct.toFixed(1)}%`);
    await expect(sure).toContainText(`${n(lang.bothAgree)}${of}${n(lang.bothAnswered)}`);
    await expect(sure).toContainText(`${lang.agreementPct.toFixed(1)}%`);
    await expect(sure).toContainText(`kappa ${lang.kappa.toFixed(2)}`);
    await expect(sure).toContainText(`${year.agreementPct.toFixed(1)}%`);
    await expect(sure).toContainText(`${kind.agreementPct.toFixed(1)}%`);
    await expect(sure).toContainText(`kappa ${kind.kappa.toFixed(2)}`);
    await expect(sure).toContainText(kindWord);
  }
});

for (const locale of [
  { path: "/", district: IRVINE, button: "See the result for Irvine Unified", missing: "No Chinese version found online" },
  { path: "/es", district: `/es${IRVINE}`, button: "Vea el resultado de Irvine Unified", missing: "No se encontró una versión en chino en internet" },
]) {
  test(`live first screen ${locale.path}: one button opens the real result, and the picture says the same as that page`, async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto(locale.path);
    const button = page.getByRole("link", { name: locale.button });
    await expect(button).toBeInViewport({ ratio: 1 });
    // The top of the pictured notice, not just the edge of its box, is on the phone's first screen.
    await expect(page.locator("#example img").first()).toBeInViewport({ ratio: 0.3 });
    await expect(page.locator("#example")).toContainText(locale.missing);
    await button.click();
    await expect(page).toHaveURL(new RegExp(`${locale.district}#answer-heading$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Irvine Unified");
    await expect(page.locator("main")).toContainText(locale.missing);
  });
}

test("live: 'Find a district' and 'Back to search' land on the search box", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const [path, name] of [["/method", "Find a district"], [IRVINE, "Back to search"], ["/es/method", "Buscar un distrito"]]) {
    await page.goto(path);
    await page.getByRole("link", { name }).first().click();
    await expect(page).toHaveURL(/#find$/);
    await expect(page.getByRole("searchbox")).toBeInViewport({ ratio: 1 });
  }
});

test("live map: a click on a county opens the closed list and that county's row", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const row = page.locator("#county-list ~ ul details").filter({ hasText: "Irvine Unified" });
  await expect(row).toBeHidden();
  const id = await row.getAttribute("id");
  await page.locator(`main svg a[href="#${id}"]`).click();
  await expect(row).toHaveAttribute("open", "");
  await expect(row.getByRole("link", { name: "Irvine Unified", exact: false }).first()).toBeVisible();
  await expect(row.locator("summary")).toBeFocused();
});
