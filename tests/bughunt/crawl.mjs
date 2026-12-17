// Bug hunt crawler: requests every route on a running server, saves HTML, records status/size/time, greps for bad strings.
// Usage: node tests/bughunt/crawl.mjs <baseUrl> <outDir>
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
const base = process.argv[2] ?? "http://localhost:3032";
const out = process.argv[3] ?? "/tmp/fn-bh";
mkdirSync(`${out}/html`, { recursive: true });
const districts = JSON.parse(readFileSync("public-data/live/districts.json", "utf8"));
const routes = ["/", "/languages", "/method", "/es", "/nope", "/district/", "/district/abc", "/district/00000000000000",
  "/district/%00", "/district/' OR 1=1--", "/district/<script>alert(1)</script>", "/district/" + "9".repeat(5000),
  "/languages/", "/method/", "/district/" + districts[0].cds + "/", "/district/" + districts[0].cds + "?q=%22'%3Cb%3E",
  "/?q=%22quote%22", "/?q=%F0%9F%98%80", "/?q=" + "a".repeat(5000), "/?q=" + encodeURIComponent("洛杉矶联合"),
  "/?q=" + encodeURIComponent("Thành phố"), "/languages?q=%27%22", "/method?q=%F0%9F%98%80", "/?q=%00", "/?q=%E0%A4%A", "/robots.txt", "/sitemap.xml", "/favicon.ico"];
for (const d of districts) routes.push("/district/" + d.cds);
const bad = [/\bNaN\b/, /\bundefined\b/, /\bnull\b/, /\[object Object\]/, /\b0 of 0\b/, /Infinity/];
const results = [];
let i = 0;
async function worker() {
  while (i < routes.length) {
    const r = routes[i++];
    const t0 = performance.now();
    try {
      const res = await fetch(base + r, { redirect: "manual" });
      const buf = Buffer.from(await res.arrayBuffer());
      const ms = Math.round(performance.now() - t0);
      const html = buf.toString("utf8");
      const text = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
      const visible = text.replace(/<[^>]+>/g, " ");
      const hits = bad.filter((b) => b.test(visible)).map(String);
      results.push({ r: r.slice(0, 80), status: res.status, bytes: buf.length, ms, hits });
      if (r.startsWith("/district/") && /^\/district\/\d{14}$/.test(r)) writeFileSync(`${out}/html/${r.slice(10)}.html`, buf);
      else if (!r.startsWith("/district/")) writeFileSync(`${out}/html/_${results.length}.html`, buf);
    } catch (e) {
      results.push({ r: r.slice(0, 80), status: "ERR", err: String(e), ms: Math.round(performance.now() - t0) });
    }
  }
}
await Promise.all(Array.from({ length: 4 }, worker));
writeFileSync(`${out}/crawl.json`, JSON.stringify(results, null, 1));
const by = {};
for (const x of results) by[x.status] = (by[x.status] ?? 0) + 1;
console.log("routes", results.length, "status counts", by);
console.log("5xx/ERR:", results.filter((x) => x.status === "ERR" || x.status >= 500));
console.log("slow >2s:", results.filter((x) => x.ms > 2000));
console.log(">1MB:", results.filter((x) => x.bytes > 1e6).map((x) => [x.r, x.bytes]));
const maxB = results.filter((x) => /^\/district\/\d{14}$/.test(x.r)).sort((a, b) => b.bytes - a.bytes);
console.log("district pages max/median bytes", maxB[0], maxB[Math.floor(maxB.length / 2)]?.bytes);
console.log("bad strings:", results.filter((x) => x.hits?.length).slice(0, 40));
console.log("non-district routes:", results.filter((x) => !/^\/district\/\d{14}$/.test(x.r)));
