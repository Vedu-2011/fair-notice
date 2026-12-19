// Writes docs/DEAD-LINKS.md from the three link-check passes.
//   node tests/bughunt/dead-links-md.mjs <pass1.json> <recheck.json> <browser.json> <out.md> [<browser-429-retry.json>]
import { readFileSync, writeFileSync } from "node:fs";

const [p1f, rcf, brf, outFile, retryFile] = process.argv.slice(2);
const pass1 = JSON.parse(readFileSync(p1f, "utf8"));
const recheck = JSON.parse(readFileSync(rcf, "utf8"));
const browser = JSON.parse(readFileSync(brf, "utf8"));
const districts = Object.fromEntries(JSON.parse(readFileSync("public-data/live/districts.json", "utf8")).map((d) => [d.cds, d.name]));
const findings = JSON.parse(readFileSync("public-data/live/findings.json", "utf8"));
const foundUrls = new Set(findings.filter((f) => f.verdict === "Found").flatMap((f) => f.evidence.map((e) => e.url)));
const districtOf = (from) => {
  const m = (from ?? []).map((r) => r.match(/district\/(\d{14})/)).find(Boolean);
  return m ? districts[m[1]] ?? m[1] : "(site page)";
};
const short = (u) => (u.length > 110 ? u.slice(0, 107) + "..." : u);

const all = pass1.externalResults;
const issueBase = "https://github.com/Vedu-2011/fair-notice/issues/new";
const issueLinks = all.filter((r) => r.url.startsWith(issueBase)).length;
const firstOk = all.filter((r) => r.status && r.status < 400 && !r.url.startsWith(issueBase)).length;
const failingFirst = all.filter((r) => (r.error || r.status >= 400) && !r.url.startsWith(issueBase)).length;
const recheckOk = recheck.results.filter((r) => r.class === "OK").length;

// Final verdict per URL that failed the first pass: the browser pass has the last word, then curl.
const byUrl = new Map();
for (const r of recheck.results) byUrl.set(r.url, { url: r.url, from: r.from, curl: r.code, curlClass: r.class, curlExit: r.curlExit });
for (const b of browser.results) Object.assign(byUrl.get(b.url) ?? {}, { browser: b.browser });
// Slow second try of the ones Chromium got a 429 for: the later answer replaces the earlier one.
if (retryFile) for (const b of JSON.parse(readFileSync(retryFile, "utf8")).results) Object.assign(byUrl.get(b.url) ?? {}, { browser: b.browser });
const rows = [...byUrl.values()];
const finalOf = (r) => {
  const b = r.browser;
  if (r.curlClass === "OK") return "ok";
  // Drive answers HTTP 200 even for a missing or private file, so its note comes before the status.
  if (b?.note === "drive: file does not exist") return "dead";
  if (b?.note === "drive: needs access or sign-in") return "restricted";
  if (b?.status && b.status < 400) return "ok";
  if (b?.error === "ERR_NAME_NOT_RESOLVED" || r.curlClass === "DEAD") return "dead";
  if (b?.status === 404 || b?.status === 410) return "dead";
  if (b?.status >= 500) return "server-error";
  if (b?.status === 403 || b?.status === 401) return "blocked";
  if (b?.status === 429) return "rate-limited";
  return "unclear";
};
const tally = {};
for (const r of rows) tally[finalOf(r)] = (tally[finalOf(r)] ?? 0) + 1;
const list = (kind) => rows.filter((r) => finalOf(r) === kind);

const table = (items, why) =>
  items.length
    ? [
        "| District | Link | What happened | Behind a Found verdict? |",
        "|---|---|---|---|",
        ...items.map((r) => `| ${districtOf(r.from)} | ${short(r.url).replace(/\|/g, "%7C")} | ${why(r)} | ${foundUrls.has(r.url) ? "**yes**" : "no"} |`),
      ].join("\n")
    : "_none_";

const blockedHosts = {};
for (const r of [...list("blocked"), ...list("rate-limited")]) {
  const h = new URL(r.url).host;
  blockedHosts[h] = (blockedHosts[h] ?? 0) + 1;
}
const topHosts = Object.entries(blockedHosts).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([h, n]) => `${h} (${n})`).join(", ");

const md = `# DEAD-LINKS — link check of the live site (fn7, Sat Dec 19, 2026)

Run on a production build of \`next\` (FN_DATA=live) at c9f2609 + lane-fn7-r2. $0. Scripts (re-runnable): \`tests/bughunt/links.mjs\`, \`links-recheck.mjs\`,
\`links-browser.mjs\`, \`dead-links-md.mjs\`. A district's own notice file can be gone or moved after the crawler saw it (Dec 12-17), so this is a
snapshot of Dec 19. Nothing here changes a verdict by itself: the finding says what the crawler saw on the day it checked.

## Internal links
- ${pass1.routesChecked.toLocaleString("en-US")} pages fetched (home, languages, method, research, every district page and one-page summary, English and Spanish).
- ${pass1.internalLinksChecked.toLocaleString("en-US")} distinct internal links followed: **${pass1.internalBad.length} broken**.
- Same-page links (\`#id\` and \`?lang=xx#id\`): **${pass1.fragmentProblemCount} point at an id that is missing**.

## External links cited on the pages
${pass1.externalDistinct.toLocaleString("en-US")} distinct web addresses (district notice files, district pages, state files, the "report a problem" form).
The "report a problem" link differs per district only in its pre-filled text (${issueLinks.toLocaleString("en-US")} links); the form page is on a public repository (github.com/Vedu-2011/fair-notice) and opened once in Chromium with HTTP 200.
Not checked one by one, on purpose: my first run asked github.com for about 1,900 of them in a few minutes and github.com then answered 403 to this Mac for a while, so scripts here get 403 from that address. That 403 says nothing about the link.

| Pass | What | Result |
|---|---|---|
| 1 | Node fetch, HEAD then 1-byte GET, 24 at a time | ${firstOk.toLocaleString("en-US")} answered 2xx/3xx, ${failingFirst.toLocaleString("en-US")} did not |
| 2 | Those again with curl, browser-like headers, one request at a time per website, 1.2 s pause | ${recheckOk} more answered fine |
| 3 | Those still failing opened in a real Chromium (PDFs count as fine when a download starts; Google Drive pages are read) | ${browser.checked.toLocaleString("en-US")} opened (the 73 that Chromium got a 429 for were tried again, 6 s apart: all 73 answered 429 again); see the table below |

Final sort of the ${rows.length.toLocaleString("en-US")} addresses that did not pass the first time (${failingFirst.toLocaleString("en-US")} failed on their own, plus the one "report a problem" link that was opened once and failed with 403 because of the GitHub block):

| Sort | Count | Meaning |
|---|---|---|
| OK after retry | ${tally.ok ?? 0} | The first failure was rate limiting or a flaky connection |
| **Dead** | ${tally.dead ?? 0} | Site name does not exist, or Google Drive says the file does not exist |
| Server error | ${tally["server-error"] ?? 0} | The site answered 5xx |
| Needs access | ${tally.restricted ?? 0} | Google Drive file that asks you to sign in or request access |
| Blocked (403) | ${tally.blocked ?? 0} | The site refuses scripts AND headless Chromium (almost all sit behind Cloudflare). **Cannot tell** if the file is there; I did not call these dead |
| Rate limited (429) | ${tally["rate-limited"] ?? 0} | Too many asks; cannot tell |
| Unclear | ${tally.unclear ?? 0} | |

Blocked / rate-limited websites with the most addresses: ${topHosts}.

### Dead
${table(list("dead"), (r) => (r.browser?.note ?? r.browser?.error ?? `curl exit ${r.curlExit}`))}

### Server error
${table(list("server-error"), (r) => `HTTP ${r.browser?.status ?? r.curl}`)}

### Google Drive files that need sign-in or access
${table(list("restricted"), () => "Drive asks for access")}
${list("restricted").some((r) => foundUrls.has(r.url)) ? "\n**A \"yes\" in the last column matters:** the finding says Found and the crawler opened that file on its crawl date, but today Drive asks for access (it may have been shared with \"anyone with the link\" then and changed since, or Drive treats this Mac differently). Only a person opening it signed out can tell. I did not change any verdict.\n" : ""}

### The statutes and the paper the site cites
| Link | Script | What it is |
|---|---|---|
| leginfo.legislature.ca.gov (EC 48980, EC 48985) | 403 to scripts and to headless Chromium | The state's own law site refuses automated visits. It opens for people. Same text: california.public.law/codes/education_code_section_48985 (HTTP 200) |
| doi.org/10.1145/2993420 | 403 | doi.org forwards to dl.acm.org, which refuses scripts. The DOI is the ACM one for the CACM paper |
| law.cornell.edu 5 CCR 11316, auditor.ca.gov 2005-137.pdf, verapdf.org | 200 | fine |

## What to do about it
1. The **dead** list above: each is a notice or handbook file that did not load on Dec 19 (the file or the whole site name is gone; 3 are a site name that no longer resolves, which could also be a DNS problem on this Mac, so check those from another network). The finding rows say what the crawler saw on its date, so the
   verdicts stay. If one of them sits behind a Found verdict (last column), the district page still says "Found" on the crawl date; re-run the crawler for that district before any re-publish.
2. The blocked sites are almost all Cloudflare-fronted district sites. A real person can open them; a script cannot. If the owner wants those checked, it takes a person or a residential-IP browser run.
`;
writeFileSync(outFile, md);
console.log(JSON.stringify(tally));
