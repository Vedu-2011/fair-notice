// Dev helper: screenshots of a page at given scroll positions, and whether anything spills sideways.
// usage: PORT=3124 node scripts/look.mjs <out prefix> [path=/] [width=1440] [height=900] [scrollY,scrollY,...] [reduced]
import { chromium } from "playwright";
const [prefix = "/tmp/look", path = "/", w = "1440", h = "900", ys = "0", reduced] = process.argv.slice(2);
const PORT = process.env.PORT ?? "3124";
const browser = await chromium.launch({ args: ["--use-angle=metal", "--enable-gpu", "--ignore-gpu-blocklist"] });
const page = await browser.newPage({ viewport: { width: Number(w), height: Number(h) }, reducedMotion: reduced ? "reduce" : "no-preference" });
page.on("pageerror", (e) => console.log("PAGE ERROR:", e.message));
page.on("console", (m) => { if (m.type() === "error") console.log("console error:", m.text()); });
await page.goto(`http://localhost:${PORT}${path}`, { waitUntil: "networkidle" });
await page.waitForTimeout(3500);
console.log(path, w, JSON.stringify(await page.evaluate(() => ({
  docH: document.documentElement.scrollHeight,
  overflowX: document.documentElement.scrollWidth - document.documentElement.clientWidth,
  search: document.querySelector("main input")?.getBoundingClientRect().bottom ?? null,
}))));
for (const y of ys.split(",")) {
  await page.evaluate(async (to) => {
    const from = window.scrollY, steps = Math.max(1, Math.round(Math.abs(to - from) / 150));
    for (let i = 1; i <= steps; i++) { window.scrollTo(0, from + ((to - from) * i) / steps); await new Promise((r) => setTimeout(r, 25)); }
  }, Number(y));
  await page.waitForTimeout(1200);
  await page.screenshot({ path: `${prefix}-${y}.jpg`, type: "jpeg", quality: 80 });
}
await browser.close();
