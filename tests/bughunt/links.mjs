// Link check for a running Fair Notice server.
//   node tests/bughunt/links.mjs <baseUrl> <outJson> [--external]
// 1. Fetches every route (home, languages, method, research, every district page and print view, en and es).
// 2. Internal links: every same-site href must answer 200 (or a redirect to a 200), and every #fragment must exist on its page.
// 3. With --external: HEAD (then a 1-byte GET if HEAD is refused) on every distinct external URL the pages cite.
// Writes a JSON report. docs/DEAD-LINKS.md is written from that report by tests/bughunt/dead-links-md.mjs.
import { readFileSync, writeFileSync } from "node:fs";

const base = process.argv[2] ?? "http://localhost:3034";
const outJson = process.argv[3] ?? "/tmp/fn7-links.json";
const doExternal = process.argv.includes("--external");
const dataSet = process.env.FN_LIVE ? "live" : "sample";
const districts = JSON.parse(readFileSync(`public-data/${dataSet}/districts.json`, "utf8"));

const STATIC = ["/", "/languages", "/method", "/research"];
const routes = [];
for (const prefix of ["", "/es"]) {
  for (const s of STATIC) routes.push(prefix === "/es" && s === "/" ? "/es" : prefix + s);
  for (const d of districts) routes.push(`${prefix}/district/${d.cds}`, `${prefix}/district/${d.cds}/print`);
}

const UA = "Mozilla/5.0 (compatible; FairNoticeLinkCheck/1.0; +https://fair-notice.vercel.app)";
const decode = (s) => s.replace(/&amp;/g, "&").replace(/&#x27;/g, "'").replace(/&quot;/g, '"').replace(/&#38;/g, "&");

async function pool(items, size, fn) {
  let i = 0;
  const out = new Array(items.length);
  await Promise.all(
    Array.from({ length: size }, async () => {
      while (i < items.length) {
        const k = i++;
        out[k] = await fn(items[k], k);
      }
    }),
  );
  return out;
}

const internal = new Map(); // path -> pages that link to it
const external = new Map(); // url -> pages that cite it
const fragmentProblems = [];
const routeProblems = [];

await pool(routes, 12, async (route) => {
  let res;
  try {
    res = await fetch(base + route, { redirect: "manual" });
  } catch (e) {
    routeProblems.push({ route, error: String(e) });
    return;
  }
  const html = await res.text();
  if (res.status !== 200) {
    routeProblems.push({ route, status: res.status });
    return;
  }
  const ids = new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => decode(m[1])));
  const body = html.replace(/<script[\s\S]*?<\/script>/g, "").replace(/<style[\s\S]*?<\/style>/g, "");
  for (const m of body.matchAll(/<a\s[^>]*?href="([^"]*)"/g)) {
    const href = decode(m[1]);
    if (href.startsWith("#") || href.startsWith("?")) {
      // same-page link: "#id" or "?query#id"
      const id = decodeURIComponent(href.includes("#") ? href.slice(href.indexOf("#") + 1) : "");
      if (id && !ids.has(id)) fragmentProblems.push({ route, href });
    } else if (/^https?:\/\//i.test(href)) {
      const u = href.split("#")[0];
      if (!external.has(u)) external.set(u, new Set());
      external.get(u).add(route);
    } else if (href.startsWith("/") && !href.startsWith("//")) {
      const p = href.split("#")[0].split("?")[0] || route;
      if (!internal.has(p)) internal.set(p, new Set());
      internal.get(p).add(route);
    } else if (!/^(mailto:|tel:|javascript:)/i.test(href) && href !== "") {
      fragmentProblems.push({ route, href, note: "relative or odd href" });
    }
  }
});

const internalRoutes = new Set(routes);
const internalBad = [];
await pool([...internal.keys()].filter((p) => !internalRoutes.has(p)), 12, async (p) => {
  try {
    const res = await fetch(base + p, { redirect: "follow" });
    await res.arrayBuffer();
    if (res.status !== 200) internalBad.push({ path: p, status: res.status, from: [...internal.get(p)].slice(0, 3) });
  } catch (e) {
    internalBad.push({ path: p, error: String(e), from: [...internal.get(p)].slice(0, 3) });
  }
});

async function checkExternal(url) {
  const attempt = async (method) => {
    const res = await fetch(url, {
      method,
      redirect: "follow",
      headers: { "user-agent": UA, ...(method === "GET" ? { range: "bytes=0-0" } : {}), accept: "*/*" },
      signal: AbortSignal.timeout(20000),
    });
    try {
      await res.body?.cancel();
    } catch {}
    return res.status;
  };
  try {
    let status = await attempt("HEAD");
    if (status >= 400) status = await attempt("GET"); // many servers refuse HEAD
    return { url, status };
  } catch (e) {
    const cause = e?.cause?.code ?? e?.name ?? String(e);
    return { url, error: String(cause) };
  }
}

let externalResults = [];
if (doExternal) {
  // The "report a problem" form differs per district only in its pre-filled text. Ask github.com for ONE of them, never ~1,900 (that got this Mac blocked on Dec 19).
  const ISSUE_FORM = "https://github.com/Vedu-2011/fair-notice/issues/new";
  const urls = [...external.keys()];
  const firstIssue = urls.find((u) => u.startsWith(ISSUE_FORM));
  const toCheck = urls.filter((u) => !u.startsWith(ISSUE_FORM) || u === firstIssue);
  externalResults = await pool(toCheck, 24, async (u) => {
    const r = await checkExternal(u);
    r.from = [...external.get(u)].slice(0, 3);
    return r;
  });
}

const report = {
  base,
  dataSet,
  routesChecked: routes.length,
  routeProblems,
  internalLinksChecked: internal.size,
  internalBad,
  fragmentProblems: fragmentProblems.slice(0, 200),
  fragmentProblemCount: fragmentProblems.length,
  externalDistinct: external.size,
  externalChecked: externalResults.length,
  externalResults,
};
writeFileSync(outJson, JSON.stringify(report, null, 1));
const bad = externalResults.filter((r) => r.error || r.status >= 400);
console.log(
  JSON.stringify({
    routes: routes.length,
    routeProblems: routeProblems.length,
    internalLinks: internal.size,
    internalBad: internalBad.length,
    fragmentProblems: fragmentProblems.length,
    externalDistinct: external.size,
    externalBad: bad.length,
  }),
);
