// Builds docs/gallery/*.png (1500x1000, 3:2) from the running live-data site: FN_DATA=live next start -p 3035, then node scripts/gallery.mjs
import { chromium } from "@playwright/test";
import { readFileSync } from "node:fs";
const B = "http://localhost:3035";
const W = 1500, H = 1000;
// Caption numbers come from the manifest, so a republish only needs a rerun.
const m = JSON.parse(readFileSync("public-data/live/manifest.json", "utf8")).summary;
const shots = [
  ["1-irvine-story", "/", "text:Irvine Unified", 8, `Irvine owes Chinese at ${m.spotlightChineseSchools} schools. I found only English online.`],
  ["2-district-report", "/district/30736500000000", "#answer-heading", 70, "Each district's report: the languages it owes, and what I found."],
  ["3-by-language", "/languages", "#by-language-heading", 50, `I found the notice online for ${m.found} of ${m.pairsRequired} required languages.`],
  ["4-screen-reader", "/district/30736500000000", "#hear-heading", 40, `${m.heroPdfUaPassed} of ${m.heroPdfUaTested} yearly notices passed the strict PDF/UA test; ${m.heroPdfsThreeChecks} passed three plain checks.`],
  ["5-request-letter", "/district/30736500000000", "#do-heading", 40, "A request any parent can send, in their own language."],
  ["6-accuracy", "/method", "#accuracy-heading", 50, "How often is it right? A blind check, misses included."],
];
const b = await chromium.launch();
const raw = await b.newPage({ viewport: { width: 1100, height: 612 }, deviceScaleFactor: 2 });
const out = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: 1 });
await out.goto(B + "/method", { waitUntil: "networkidle" });
const compose = async (html) => {
  await out.evaluate((h) => { document.body.innerHTML = h; document.body.style.margin = "0"; window.scrollTo(0, 0); }, html);
  await out.evaluate(() => document.fonts.ready);
  await out.waitForTimeout(300);
};
const kicker = `font-family:var(--font-sans);font-weight:700;font-size:20px;letter-spacing:.08em;text-transform:uppercase;color:#0b5650`;
for (const [name, path, sel, pad, caption] of shots) {
  await raw.goto(B + path, { waitUntil: "networkidle" });
  await raw.evaluate(([s, pad]) => { const e = s.startsWith("text:") ? [...document.querySelectorAll("main strong")].find((x) => x.textContent === s.slice(5)).closest("div") : document.querySelector(s); window.scrollTo(0, e.getBoundingClientRect().top + scrollY - pad); }, [sel, pad]);
  await raw.waitForTimeout(300);
  const png = (await raw.screenshot()).toString("base64");
  await compose(`<div style="width:${W}px;height:${H}px;background:#efeae0;position:relative;overflow:hidden">
    <div style="position:absolute;left:56px;top:40px;right:56px">
      <div style="${kicker}">Fair Notice</div>
      <div style="font-family:var(--font-serif);font-weight:600;font-size:46px;line-height:1.15;color:#1d1b18;margin-top:10px;white-space:nowrap" id="cap">${caption}</div>
    </div>
    <img alt="" src="data:image/png;base64,${png}" style="position:absolute;left:56px;top:180px;width:1388px;height:772px;border-radius:14px;box-shadow:0 10px 30px rgba(29,27,24,.14),0 2px 6px rgba(29,27,24,.08)">
    <div style="position:absolute;left:56px;top:${180 + 772 - 120}px;width:1388px;height:120px;border-radius:0 0 14px 14px;background:linear-gradient(rgba(248,245,238,0),#f8f5ee 85%)"></div>
  </div>`);
  await out.evaluate(() => { const c = document.getElementById("cap"); let f = 46; while (c.scrollWidth > c.clientWidth && f > 30) { f -= 1; c.style.fontSize = f + "px"; } if (c.scrollWidth > c.clientWidth) throw new Error("caption too long"); });
  await out.screenshot({ path: `docs/gallery/${name}.png` });
  console.log("wrote", name);
}
// Cover: project name + one real number (manifest found / pairsRequired).
await compose(`<div style="width:${W}px;height:${H}px;background:#f8f5ee;position:relative;overflow:hidden">
  <div style="position:absolute;left:110px;top:120px;right:110px">
    <div style="font-family:var(--font-serif);font-weight:700;font-size:64px;color:#1d1b18">Fair Notice</div>
    <div style="height:6px;background:#1d1b18;margin-top:22px"></div>
    <div style="font-family:var(--font-serif);font-weight:600;font-size:60px;line-height:1.12;color:#1d1b18;margin-top:56px;max-width:1120px">Can every California parent read the notice of their rights?</div>
    <div style="margin-top:64px;display:flex;align-items:baseline;gap:28px">
      <span style="font-family:var(--font-serif);font-weight:700;font-size:190px;line-height:.9;color:#0b5650">${m.found}</span>
      <span style="font-family:var(--font-serif);font-weight:600;font-size:46px;line-height:1.2;color:#1d1b18">of ${m.pairsRequired} required languages:<br>notice found online.</span>
    </div>
    <div style="font-family:var(--font-sans);font-size:26px;color:#4b4a45;margin-top:44px">${m.districtsCrawled} California school district websites checked, December 2026.</div>
  </div>
</div>`);
await out.screenshot({ path: "docs/gallery/cover.png" });
console.log("wrote cover");
await b.close();
