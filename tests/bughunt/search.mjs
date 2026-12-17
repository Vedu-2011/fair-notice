// Bug hunt: type odd things into the home search box and the /languages page, watch for errors.
import { chromium } from "@playwright/test";
const base = process.argv[2] ?? "http://localhost:3032";
const inputs = ["", " ", "los", "LOS ANGELES", "los  angeles", "'", '"', '"quoted"', "<script>alert(1)</script>", "😀", "洛杉矶", "Thành phố", "Hồ Chí Minh", "a".repeat(3000), "%", "\\", "(?)", "[", ".*", "ñ", "Cañon", "01100170000000", "19647330000000", "Alameda County", "unified", "'; DROP TABLE x;--", "\u0000", "\u202e", "zzzzzzzz"];
const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const errs = [];
page.on("console", (m) => { if (m.type() === "error") errs.push(m.text().slice(0, 150)); });
page.on("pageerror", (e) => errs.push("pageerror " + String(e).slice(0, 150)));
await page.goto(base + "/", { waitUntil: "networkidle" });
const box = page.getByRole("searchbox").or(page.getByRole("textbox")).first();
console.log("input found:", await box.count());
for (const v of inputs) {
  await box.fill(v);
  await page.waitForTimeout(80);
  const n = await page.locator("main li a, [role=listbox] a, [role=option]").count();
  const msg = await page.locator("text=/No (district|match|result)/i").count();
  console.log(JSON.stringify(v.slice(0, 24)), "results:", n, "nomatch msg:", msg);
}
// click first result of "unified" and check navigation
await box.fill("alameda unified");
await page.waitForTimeout(150);
const first = page.locator("main li a").first();
console.log("first result:", await first.textContent().catch(() => null));
await first.click().catch((e) => errs.push("click " + e.message.slice(0, 100)));
await page.waitForLoadState("networkidle");
console.log("landed on:", page.url());
// keyboard-only: tab to input, type, ArrowDown/Enter
await page.goto(base + "/");
await box.fill("fremont");
await box.press("Enter");
await page.waitForTimeout(500);
console.log("after Enter url:", page.url());
console.log("errors:", errs);
await browser.close();
