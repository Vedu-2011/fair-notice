import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

test.skip(!!process.env.FN_LIVE, "sample-data checks: run against an FN_DATA=sample server");

const PAGES = ["/", "/district/99000010000000", "/district/99000050000000", "/district/99000020000000", "/languages", "/method"];
const SIZES = [
  { name: "phone", width: 375, height: 812 },
  { name: "desktop", width: 1440, height: 900 },
];
const FOOTER = "Posting online is not the only way a district can send notices.";

for (const size of SIZES) {
  for (const path of PAGES) {
    test(`${path} at ${size.width}px: axe has 0 serious/critical, one h1, footer note, no sideways scroll`, async ({ page }) => {
      await page.setViewportSize({ width: size.width, height: size.height });
      const res = await page.goto(path);
      expect(res?.status()).toBe(200);
      await expect(page.locator("h1")).toHaveCount(1);
      await expect(page.locator("footer")).toContainText(FOOTER);
      await expect(page.locator("footer")).toContainText("Data published");
      const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]).analyze();
      const bad = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(bad.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });
  }
}

test("200% zoom at 1280px (= 640px wide) keeps everything on screen", async ({ page }) => {
  await page.setViewportSize({ width: 640, height: 800 });
  for (const path of PAGES) {
    await page.goto(path);
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
    expect(overflow, path).toBeLessThanOrEqual(0);
  }
});

test("keyboard only: skip link, search, open a district", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to main content" });
  await expect(skip).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByLabel("Find your school district").focus();
  await page.keyboard.type("valley high");
  await expect(page.getByText("1 match.")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByRole("link", { name: /Sample Valley High/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/district\/99000010000000$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Sample Valley Unified");
});

test("search finds a district by city", async ({ page }) => {
  await page.goto("/");
  await page.getByLabel("Find your school district").fill("exampleville");
  await expect(page.getByRole("link", { name: /Example Hills Elementary/ }).first()).toBeVisible();
});

test("district page shows verdicts, PDF checks and the parent box", async ({ page }) => {
  await page.goto("/district/99000010000000");
  await expect(page.getByRole("heading", { name: "Spanish", level: 3 })).toBeVisible();
  await expect(page.getByText("Not found online", { exact: true }).locator("visible=true").first()).toBeVisible();
  await expect(page.getByText("Not readable", { exact: true }).locator("visible=true").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "What I found", level: 2 })).toBeVisible();
  await expect(page.locator("body")).not.toContainText(/illegal|noncompliant|violat/i);
});

test("method page explains how the numbers fit together", async ({ page }) => {
  await page.goto("/method");
  await expect(page.locator("#counts-heading")).toHaveText("How the numbers fit together");
});

test("hear it: side by side, measured vs explained, robots note", async ({ page }) => {
  await page.goto("/district/99000010000000");
  await expect(page.getByRole("heading", { name: "What a screen reader does with these files" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Harder to hear" })).toBeVisible();
  await expect(page.getByText("The pages are pictures.")).toBeVisible();
  await expect(page.getByText("It has tags.")).toBeVisible();
  await page.goto("/district/99000040000000");
  await expect(page.getByText("From another district").first()).toBeVisible();
  await page.goto("/district/99000030000000");
  await expect(page.getByText(/asked automated tools not to download/).locator("visible=true").first()).toBeVisible();
});

test("what you can do: request in required languages, lang attribute, copy", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/district/99000010000000");
  await expect(page.getByRole("heading", { name: "What you can do" })).toBeVisible();
  const select = page.getByLabel("Language of the request");
  // The letter opens on a required language that was not found online (Vietnamese here), not on the found Spanish one.
  await expect(select).toHaveValue("vi");
  await select.selectOption("es");
  await expect(page.locator('.print-letter[lang="es"]')).toContainText("Sample Valley Unified");
  await select.selectOption("vi");
  await expect(page.locator('[lang="vi"]')).toContainText("Sample Valley Unified");
  await expect(page.getByText("Machine-translated. Code checked")).toBeVisible();
  await page.getByRole("button", { name: "Copy the request" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Copied" })).toBeVisible();
  // The site forbids scripts from reading the clipboard, so paste with the keyboard, like a person would.
  await page.evaluate(() => document.body.prepend(Object.assign(document.createElement("textarea"), { id: "paste-here" })));
  await page.locator("#paste-here").press("ControlOrMeta+v");
  const copied = await page.locator("#paste-here").inputValue();
  expect(copied).toContain("48985");
  await expect(page.getByRole("button", { name: "Print the letter" })).toBeVisible();
});

test("method shows counts, AI section, robots rule and the 48980 point", async ({ page }) => {
  await page.goto("/method");
  await expect(page.getByRole("heading", { name: "What code measures vs what AI decided" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Robots rule" })).toBeVisible();
  await expect(page.getByText("1 file is marked that way.", { exact: false })).toBeVisible();
  await expect(page.getByText("§ 48980 itself says nothing about translation", { exact: false })).toBeVisible();
  await expect(page.getByText("1 document has at least one AI-suggested label", { exact: false })).toBeVisible();
});

test("home numbers are computed and the sample banner shows", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("note")).toContainText("Made-up sample data");
  await expect(page.locator("#fact-reader")).toHaveText("2 of 6 yearly parent rights PDFs pass all three plain checks a screen reader needs.");
  const reader = page.getByRole("listitem", { name: /plain checks/ });
  await expect(reader).toContainText("Has tags (reading order)4 of 6");
  await expect(reader).toContainText("Has a title3 of 6");
  await expect(reader).toContainText("Says its language3 of 6");
  await expect(reader).toContainText("Full PDF/UA test (very strict): 1 of 6 pass.");
  await expect(page.locator("#fact-language")).toHaveText("4 of 7 required languages: notice found online.");
  const split = page.getByRole("listitem", { name: /required languages/ });
  await expect(split).toContainText("Spanish100%3 of 3 found");
  await expect(split).toContainText("Every other language25%1 of 4 found");
});

// With Cache Components the shell streams first, so the status stays 200; Next adds noindex instead (docs: loading.md "Status codes").
test("unknown district gives a friendly not-found page", async ({ page }) => {
  await page.goto("/district/12345678901234");
  await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
  await expect(page.locator('meta[name="robots"][content*="noindex"]')).toHaveCount(1);
});

test("district page: languages this district must use, answer first", async ({ page }) => {
  await page.goto("/district/99000010000000");
  const answer = page.getByRole("region", { name: "What I found" });
  await expect(answer).toContainText("1 of 2 required languages: notice found online.");
  const table = page.getByRole("region", { name: "Languages this district must use" }).getByRole("table");
  await expect(table.getByRole("row")).toHaveCount(3);
  const viet = table.getByRole("row", { name: /Vietnamese/ });
  await expect(viet).toContainText("Not found online");
  await expect(viet).toContainText("None found");
  const spanish = table.getByRole("row", { name: /Spanish/ });
  await expect(spanish).toContainText("Found");
  await expect(spanish.getByRole("link", { name: /Spanish Yearly/i })).toBeVisible();
});

test("phone: the language table becomes stacked cards, nothing cut off", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/district/99000010000000");
  await expect(page.getByRole("region", { name: "Languages this district must use" })).toBeHidden();
  const answer = page.getByRole("region", { name: "What I found" });
  await expect(answer.getByRole("listitem").filter({ hasText: "Vietnamese" }).first()).toContainText("Not found online");
});

test("Can't tell says why and what a parent can do", async ({ page }) => {
  await page.goto("/district/99000030000000");
  const card = page.locator("#lang-hmong");
  await expect(card).toContainText("Why I can't tell:");
  await expect(card).toContainText("Ask the school office for this year's notice in Hmong.");
  const go = card.getByRole("link", { name: "Get the letter" });
  await expect(go).toHaveAttribute("href", "#letter-hmn");
  // Following it opens the request box on the Hmong letter, not the first one in the list.
  await go.click();
  await expect(page).toHaveURL(/#letter-hmn$/);
  await expect(page.locator("#do-heading ~ * select, section:has(#do-heading) select").first()).toHaveValue("hmn");
});

test("Mandarin shows as Chinese, with the state's name for it", async ({ page }) => {
  await page.goto("/district/99000020000000");
  await expect(page.getByRole("rowheader", { name: "Chinese" })).toBeVisible();
  await expect(page.locator("#lang-chinese")).toContainText("The state counts it as Mandarin");
});

test("/languages: each language, which districts, by county", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "By language" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("By language");
  const table = page.getByRole("region", { name: "Each language" }).getByRole("table");
  await expect(table.getByRole("row", { name: /Spanish/ })).toContainText("3");
  await page.getByText("Vietnamese (1 district)").click();
  await page.getByRole("link", { name: "Sample Valley Unified" }).click();
  await expect(page).toHaveURL(/\/district\/99000010000000$/);
});

test("reading level shows in plain words; Spanish gets a score, not a grade", async ({ page }) => {
  await page.goto("/district/99000020000000");
  const answer = page.getByRole("region", { name: "What I found" });
  await expect(answer).toContainText("20 pages, reads at about grade 12.");
  await expect(answer).toContainText("21 pages, has a Spanish reading ease score of 54 out of 100 (higher is easier).");
  await expect(page.locator("main")).not.toContainText(/grade 8|most adults/);
});

test("/method lists the most common failed PDF/UA rules in plain words", async ({ page }) => {
  await page.goto("/method");
  const list = page.locator("ol").filter({ hasText: "4 of 6 files:" });
  await expect(list.getByRole("listitem")).toHaveCount(3);
  await expect(list.getByRole("listitem").first()).toContainText("4 of 6 files: Some text or pictures are neither tagged nor marked");
  await expect(list.getByRole("listitem").last()).toContainText("1 of 6 files: A made-up rule with no plain wording yet");
  // veraPDF's own rule text sits in a closed "Show the exact rule text" box under the plain list.
  const exact = page.locator("#pdf-heading ~ div details").filter({ hasText: "veraPDF rule 7.1-3" });
  await expect(exact.locator("summary")).toHaveText("Show the exact rule text");
  await expect(exact.getByText("veraPDF rule 7.1-3")).toBeHidden();
  await exact.locator("summary").click();
  await expect(exact.getByText("veraPDF rule 7.1-3")).toBeVisible();
});

test("home: one-line summary under the title, then the search, then the story; screen readers hear whole sentences", async ({ page }) => {
  await page.goto("/");
  const summary = page.locator("#site-summary");
  await expect(summary).toHaveText(/^Fair Notice checks whether each California school district posts its yearly parent rights notice/);
  // Order on the page: title, summary, search box, then the district story.
  const order = await page.evaluate(() => {
    const at = (el: Element | null) => (el ? [...document.querySelectorAll("*")].indexOf(el) : -1);
    return {
      h1: at(document.querySelector("h1")),
      summary: at(document.querySelector("#site-summary")),
      search: at(document.querySelector("main input")),
      intro: at([...document.querySelectorAll("main p")].find((p) => p.textContent?.includes("Read what I found")) ?? null),
    };
  });
  expect(order.h1).toBeLessThan(order.summary);
  expect(order.summary).toBeLessThan(order.search);
  if (order.intro >= 0) expect(order.search).toBeLessThan(order.intro);
  await expect(page.locator("#cant-tell-causes")).toContainText("Can't tell means my tool could not settle it, not that the district failed.");
  await expect(page.locator(".sr-only", { hasText: "Spanish: 3 of 3 found (100%)" })).toHaveCount(1);
  await expect(page.locator(".sr-only", { hasText: "Found: 4 languages (57%)" })).toHaveCount(1);
});

test("/method leads the PDF section with the three plain checks and quotes one expert word for word", async ({ page }) => {
  await page.goto("/method");
  await expect(page.locator("#plain-counts")).toHaveText(
    "Of the 6 yearly parent rights PDFs I opened, 4 have tags, 3 have a title and 3 say their language. 2 have all three.",
  );
  const quote = page.locator("#expert-quote");
  await expect(quote.locator("blockquote")).toHaveText(
    "“Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective”",
  );
  await expect(quote.locator("blockquote")).toHaveAttribute("lang", "en");
  await expect(quote.locator("figcaption")).toHaveText(
    "Royce Kimmons, PhD, Brigham Young University (email to me, Dec 17 2026, quoted with permission)",
  );
  // The quote sits in the AI section, and it is the only quote from a person on the page.
  await expect(page.locator("#ai-heading ~ #expert-quote")).toHaveCount(1);
  await expect(page.locator("figure#expert-quote")).toHaveCount(1);
});

test("district page: each opened file leads with the plain checks; the strict test is a smaller second line", async ({ page }) => {
  await page.goto("/district/99000010000000");
  await expect(page.locator("#plain-summary")).toContainText(/\d+ of \d+ PDFs? below pass(es)? all 3 plain checks/);
  await expect(page.getByText(/Passes (all 3|\d of 3|none of the 3) plain checks/).first()).toBeVisible();
  await expect(page.getByText(/^Full PDF\/UA test \(very strict\):/).first()).toBeVisible();
});
