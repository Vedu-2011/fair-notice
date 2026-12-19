// Second pass for tests/bughunt/links.mjs --external. Many district sites answer 403/429 to a script, or fail Node's certificate chain.
// This asks again with curl (system certificate store, browser-like headers), one request at a time per website with a pause between,
// then sorts every URL that still fails into DEAD (no such site/file), BLOCKED (site refuses scripts) or SLOW.
//   node tests/bughunt/links-recheck.mjs <links.json> <out.json>
import { execFile } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { promisify } from "node:util";

const run = promisify(execFile);
const [inFile, outFile] = [process.argv[2], process.argv[3]];
const report = JSON.parse(readFileSync(inFile, "utf8"));
const UA = "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36";
const PAUSE_MS = 1200;

// The "report a problem" links differ only in the pre-filled text; check the issue page once.
const issueBase = "https://github.com/Vedu-2011/fair-notice/issues/new";
const all = report.externalResults;
const failing = all.filter((r) => r.error || r.status >= 400);
const issueLinks = failing.filter((r) => r.url.startsWith(issueBase));
const todo = failing.filter((r) => !r.url.startsWith(issueBase));
if (issueLinks.length) todo.push({ ...issueLinks[0], url: issueBase, from: issueLinks[0].from });

async function curl(url, method) {
  const args = ["-s", "-o", "/dev/null", "-L", "--max-time", "25", "--max-redirs", "8", "-A", UA, "-H", "Accept: text/html,application/pdf,*/*;q=0.8", "-H", "Accept-Language: en-US,en;q=0.9", "-w", "%{http_code} %{url_effective}"];
  if (method === "HEAD") args.push("-I");
  else args.push("-r", "0-0");
  args.push(url);
  try {
    const { stdout } = await run("curl", args, { timeout: 35000 });
    const [code, ...rest] = stdout.trim().split(" ");
    return { code: Number(code), finalUrl: rest.join(" ") };
  } catch (e) {
    // curl exit codes: 6 = cannot resolve host, 7 = connection refused, 28 = timed out, 35/51/60 = TLS problems
    return { code: 0, curlExit: e.code, finalUrl: url };
  }
}

async function recheck(r) {
  let a = await curl(r.url, "HEAD");
  if (a.code === 0 || a.code >= 400) {
    const b = await curl(r.url, "GET");
    if (b.code !== 0 || a.code === 0) a = b;
  }
  return a;
}

function classify(a) {
  if (a.code >= 200 && a.code < 400) return "OK";
  if (a.code === 206) return "OK";
  if (a.code === 404 || a.code === 410) return "DEAD";
  if (a.code === 0 && [6, 7].includes(a.curlExit)) return "DEAD"; // no such host / refused
  if (a.code === 0 && a.curlExit === 28) return "SLOW";
  if (a.code === 0) return "TLS_OR_NET";
  if ([401, 403, 429, 999].includes(a.code)) return "BLOCKED";
  if (a.code >= 500) return "SERVER_ERROR";
  return "OTHER";
}

const byHost = new Map();
for (const r of todo) {
  const h = new URL(r.url).host;
  if (!byHost.has(h)) byHost.set(h, []);
  byHost.get(h).push(r);
}
const out = [];
const hosts = [...byHost.entries()];
let next = 0;
await Promise.all(
  Array.from({ length: 32 }, async () => {
    while (next < hosts.length) {
      const [, list] = hosts[next++];
      for (const r of list) {
        const a = await recheck(r);
        out.push({ url: r.url, from: r.from, firstPass: r.status ?? r.error, code: a.code, curlExit: a.curlExit, class: classify(a), finalUrl: a.finalUrl !== r.url ? a.finalUrl : undefined });
        await new Promise((res) => setTimeout(res, PAUSE_MS));
      }
    }
  }),
);
const counts = {};
for (const o of out) counts[o.class] = (counts[o.class] ?? 0) + 1;
writeFileSync(outFile, JSON.stringify({ firstPassTotal: all.length, firstPassFailing: failing.length, issueLinksCollapsed: issueLinks.length, rechecked: out.length, counts, results: out }, null, 1));
console.log(JSON.stringify({ firstPassTotal: all.length, firstPassFailing: failing.length, rechecked: out.length, counts }));
