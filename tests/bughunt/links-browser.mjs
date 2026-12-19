// Third pass: URLs that scripts cannot check (site answers 403/429 to curl, TLS oddities) are opened in a real Chromium, the way a person would.
// PDFs show up as a download starting (= the file is there). Google Drive pages are read for "does not exist" / "need access".
//   node tests/bughunt/links-browser.mjs <links-recheck.json> <out.json>
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync } from "node:fs";

const [inFile, outFile] = [process.argv[2], process.argv[3]];
// RETRY429=1: input is a previous output of this script; open again, slowly, only the ones answered 429 (rate limited).
const retry429 = !!process.env.RETRY429;
const pauseMs = Number(process.env.PAUSE_MS ?? 1500);
const input = JSON.parse(readFileSync(inFile, "utf8")).results;
const todo = retry429 ? input.filter((r) => r.browser.status === 429).map((r) => ({ url: r.url, from: r.from, code: r.curlCode })) : input.filter((r) => r.class !== "OK");
const byHost = new Map();
for (const r of todo) {
  const h = new URL(r.url).host;
  if (!byHost.has(h)) byHost.set(h, []);
  byHost.get(h).push(r);
}
const hosts = [...byHost.values()];
const browser = await chromium.launch();
const results = [];
let next = 0;

async function check(page, url) {
  let download = false;
  const onDl = () => (download = true);
  page.on("download", onDl);
  try {
    const resp = await page.goto(url, { timeout: 30000, waitUntil: "domcontentloaded" });
    const status = resp?.status() ?? 0;
    let note;
    if (/drive\.google\.com/.test(url)) {
      const body = (await page.locator("body").innerText({ timeout: 4000 }).catch(() => "")).slice(0, 4000);
      if (/does not exist|can't be found|couldn.t be found/i.test(body)) note = "drive: file does not exist";
      else if (/You need access|Request access/i.test(body)) note = "drive: needs access or sign-in";
    }
    return { status, download, note };
  } catch (e) {
    const msg = String(e);
    if (/Download is starting/.test(msg) || download) return { status: 200, download: true };
    const code = (msg.match(/net::(ERR_[A-Z_]+)/) ?? [])[1];
    return { status: 0, error: code ?? msg.slice(0, 100) };
  } finally {
    page.off("download", onDl);
  }
}

async function worker() {
  const ctx = await browser.newContext({ acceptDownloads: true, viewport: { width: 1280, height: 800 } });
  const page = await ctx.newPage();
  while (next < hosts.length) {
    const list = hosts[next++];
    for (const r of list) {
      const a = await check(page, r.url);
      results.push({ url: r.url, from: r.from, curlCode: r.code, browser: a });
      await new Promise((res) => setTimeout(res, pauseMs));
    }
  }
  await ctx.close();
}
await Promise.all(Array.from({ length: retry429 ? 2 : 6 }, worker));
await browser.close();
writeFileSync(outFile, JSON.stringify({ checked: results.length, results }, null, 1));
const tally = {};
for (const r of results) {
  const k = r.browser.error ?? r.browser.note ?? String(r.browser.status);
  tally[k] = (tally[k] ?? 0) + 1;
}
console.log(JSON.stringify({ checked: results.length, tally }));
