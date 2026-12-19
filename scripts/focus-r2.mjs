import { chromium } from "playwright";
const out = process.argv[2];
const b = await chromium.launch();
for (const [w, h] of [[375, 812], [1440, 900]]) {
  const ctx = await b.newContext({ viewport: { width: w, height: h } });
  const p = await ctx.newPage();
  for (const [name, path, tabs] of [["home-skip-link", "/", 1], ["home-nav", "/", 4], ["district-summary", "/district/19645680000000", 0]]) {
    await p.goto("http://localhost:3041" + path, { waitUntil: "networkidle" });
    if (tabs === 0) { await p.locator("summary").first().focus(); await p.keyboard.press("Shift+Tab"); await p.keyboard.press("Tab"); }
    else for (let i = 0; i < tabs; i++) await p.keyboard.press("Tab");
    const box = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); return { y: r.y + scrollY, tag: document.activeElement.tagName, text: document.activeElement.textContent.trim().slice(0, 40) }; });
    await p.screenshot({ path: `${out}/${name}-${w}.png`, clip: { x: 0, y: Math.max(0, box.y - 120), width: w, height: 360 }, fullPage: true });
    console.log(w, name, box.tag, JSON.stringify(box.text));
  }
  await ctx.close();
}
await b.close();
