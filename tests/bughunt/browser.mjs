// Bug hunt: open a sample of pages in Chromium, record console errors/warnings, page errors, failed requests, horizontal overflow at 375px.
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3032";
const live = (f) => JSON.parse(readFileSync(`public-data/live/${f}.json`, "utf8"));
const districts = live("districts"), findings = live("findings"), notices = live("notices"), needs = live("language-needs");
const byD = (xs) => { const m = new Map(); for (const x of xs) { const k = x.districtCds ?? x.cds; (m.get(k) ?? m.set(k, []).get(k)).push(x); } return m; };
const F = byD(findings), N = byD(notices);
const sortedEnr = [...districts].sort((a, b) => b.enrollment - a.enrollment);
const pick = new Set();
const add = (arr, n) => arr.slice(0, n).forEach((d) => pick.add(d.cds));
add(sortedEnr, 6); add([...sortedEnr].reverse(), 6);
add(districts.filter((d) => !N.has(d.cds)), 8);
add(districts.filter((d) => (F.get(d.cds) ?? []).some((f) => f.evidenceBasis === "link-only")), 8);
add(districts.filter((d) => (F.get(d.cds) ?? []).length > 0 && (F.get(d.cds) ?? []).every((f) => f.verdict === "Can't tell")), 8);
add(districts.filter((d) => (F.get(d.cds) ?? []).some((f) => f.verdict === "Not found online")), 8);
add(districts.filter((d) => (F.get(d.cds) ?? []).length === 0), 6);
add(districts.filter((d) => (F.get(d.cds) ?? []).length >= 4), 6);
const rnd = (() => { let s = 17; return () => (s = (s * 1103515245 + 12345) % 2147483648) / 2147483648; })();
while (pick.size < 60) pick.add(districts[Math.floor(rnd() * districts.length)].cds);
const pages = ["/", "/languages", "/method", "/nope", "/district/abc", "/district/00000000000000", "/?q=%22%27%F0%9F%98%80", ...[...pick].map((c) => "/district/" + c)];
const browser = await chromium.launch();
const out = [];
for (const width of [1440, 375]) {
  const ctx = await browser.newContext({ viewport: { width, height: 900 } });
  for (const p of pages) {
    if (width === 375 && p.startsWith("/district/") && !/^\/district\/\d{14}$/.test(p) ) continue;
    const page = await ctx.newPage();
    const errs = [];
    page.on("console", (m) => { if (["error", "warning"].includes(m.type())) errs.push(`${m.type()}: ${m.text().slice(0, 200)}`); });
    page.on("pageerror", (e) => errs.push("pageerror: " + String(e).slice(0, 200)));
    page.on("requestfailed", (r) => errs.push("requestfailed: " + r.url().slice(0, 120)));
    page.on("response", (r) => { if (r.status() >= 400 && new URL(r.url()).origin === base) errs.push(`http ${r.status()}: ${r.url().slice(0, 120)}`); });
    let status = null, overflow = false, text = "";
    try {
      const r = await page.goto(base + p, { waitUntil: "networkidle", timeout: 20000 });
      status = r?.status();
      overflow = await page.evaluate(() => document.documentElement.scrollWidth > window.innerWidth + 1);
      text = await page.evaluate(() => document.body.innerText);
    } catch (e) { errs.push("goto: " + String(e).slice(0, 150)); }
    const bad = text.match(/\b(NaN|undefined|null|\[object Object\]|0 of 0)\b/g) ?? [];
    const h1 = await page.locator("h1").count().catch(() => -1);
    out.push({ p: p.slice(0, 60), width, status, errs, overflow, bad, h1, textLen: text.length });
    await page.close();
  }
  await ctx.close();
}
await browser.close();
writeFileSync("/tmp/fn-bh/browser.json", JSON.stringify(out, null, 1));
console.log("pages checked", out.length);
console.log("with console/page/network problems:", out.filter((x) => x.errs.length).map((x) => [x.p, x.width, x.status, x.errs.slice(0, 3)]));
console.log("overflow:", out.filter((x) => x.overflow).map((x) => [x.p, x.width]));
console.log("bad strings:", out.filter((x) => x.bad.length).map((x) => [x.p, x.width, x.bad]));
console.log("no h1:", out.filter((x) => x.h1 !== 1).map((x) => [x.p, x.width, x.h1, x.status]));
console.log("empty text:", out.filter((x) => x.textLen < 200).map((x) => [x.p, x.width, x.status]));
