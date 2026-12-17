# BUGHUNT — Fair Notice, live data (owed3, Thu Dec 17, 2026)

Build: `FN_DATA=live next build` + `next start -p 3032`, lane-c on top of next c76fd65/cdfb53c. $0 spent.
Scripts (re-runnable, in `tests/bughunt/`): `crawl.mjs` (every route), `district-check.mjs` (page vs published rows),
`browser.mjs` (console/network/overflow), `search.mjs` (search box), `axe.mjs`. Data recount: `tests/schema/bughunt-data.test.ts`.

## What was checked, and the counts
| Check | Result |
|---|---|
| Routes requested | 994: `/`, `/languages`, `/method`, all 966 `/district/<cds>`, unknown codes, odd inputs (quotes, emoji, 5,000 characters, Chinese, Vietnamese, NUL bytes, `<script>`, SQL text), trailing slashes, `/es`, `/robots.txt`, `/sitemap.xml` |
| 5xx / crashes | **0** |
| Status counts | 983 × 200, 4 × 308 (trailing slash redirects), 7 × 404 (unknown routes) |
| Slowest page | 150 ms (limit 2 s). Largest district page 392 KB (LAUSD); median 59 KB |
| Pages over 1 MB HTML | 2 route types: `/` 1.68 MB (152 KB gzipped) and `/languages` 987 KB (50 KB gzipped, just under) — see bug 4 |
| Server log errors | 1: ENAMETOOLONG on a 5,000-digit district code (bug 3). Nothing else |
| Browser (Chromium) | 133 page loads (home, languages, method, 404s, 60 sampled districts at 1440 and 375 px). **0** console errors, **0** page errors, 0 failed requests, 0 sideways scroll, exactly one h1 on every page. Sample = 6 largest, 6 smallest, 8 with no files found, 8 link-only, 8 all-Can't-tell, 8 with Not found online, 6 with no required language, 6 with 4+ languages, rest random |
| axe (WCAG 2.0/2.1/2.2 A + AA) | 44 pages × 2 widths = 88 loads: **0 violations** |
| Bad text in rendered HTML | `NaN`, `undefined`, `null`, `[object Object]`, `0 of 0`, `Infinity`: **0** on all 994 routes |
| Banned words (illegal, noncompliant, violates) | **0** on all 966 district pages |
| Every district page vs published rows | 966 of 966: name, county, every required language, every verdict word, the "Posting online is not the only way" line, one h1, no image without alt; all 187 "Found" file links appear exactly as published |
| "and N more schools" + "Required because N schools are at 15 %" | 803 of 803 (district, language) pairs match the published school rows |
| Home numbers vs manifest | 438, 449, 282, 384, 803, 158, 82, 563 all equal the manifest; 225 untitled and 140/677, 18/126 recounted from rows |
| /languages table | per-language counts and student totals recounted: sum 1,480,865 = manifest `studentsInRequiredPairs` |
| /method numbers | 966 / 701 / 4,296 / 1,996 / 1,971 / 329 recounted from notices.json; accuracy 27 of 27, 28 of 37, 5 of 10 equal docs/ACCURACY.md |
| Empty tables | none: all 803 required pairs have exactly one finding and show a row |
| Data recount (vitest, 8 tests) | pairs ↔ findings 1:1, verdict counts = manifest, found = opened + link-only, reasons clean, all URLs well-formed, Found links to a same-district notice, percent = (EL+FEP)/enrollment and meetsThreshold agrees with 15 %, no zero enrollment, student totals add up |
| Dates | all 4,296 `checkedAt` fall inside the manifest window (Dec 12–13) |

## Bugs
| # | Where | Bug | Status |
|---|---|---|---|
| D1 | data / publish | 55 notice URLs and 4 evidence URLs held raw spaces (`.../Williams UCP Complaint Form_Chinese.pdf`); 21 district pages printed `href` with spaces | **FIXED** (0b13cde): `safe_url()` in `pipeline/publish/publish.py` percent-encodes whitespace; `public-data/live` notices + findings patched with the same function (ids and verdicts unchanged); tests `tests/pipeline/publish/test_safe_urls.py` + `tests/schema/bughunt-data.test.ts` |
| 1 | UI search | "mt diablo", "aromas san juan" (no period / no dash) and "los  angeles" (two spaces) show "No matches" though Mt. Diablo Unified etc. exist. 4 district and 559 school names have a period; 60 district names have a hyphen | **FIXED by owed1 in e9340fc** (re-tested on the merged build: "los  angeles" and punctuation now match) |
| 2 | UI `/district/<unknown>` | First request returns HTTP 200 with the not-found page (noindex); the second returns 404. Visible text is right | still open on merged build; on BOARD for owed1 |
| 3 | server log | 5,000-digit district code: HTTP 200, log line `ENAMETOOLONG` (same cause as 2) | still open on merged build |
| 4 | UI home | 1.68 MB HTML because every district and school is inlined for search (152 KB gzipped, 62 ms). **On the merged redesign `/languages` grew to 1.74 MB** (was 987 KB) | open; on BOARD for owed1 |
| 5 | info | `/robots.txt`, `/sitemap.xml` are 404 | not a bug for the demo |
| 6 | info | Enter in the search box does nothing (results show as you type) | **FIXED by owed1** ("Enter opens the first one"; re-tested) |
| 7 | UI reading level | 11 notices print "reads at college level (about grade 25–72)"; grade 72, 46, 40 come from text with no sentence breaks (grade 72 = Romoland handbook). 94 notices say "about grade 20" | **FIXED by owed1** (821b7ce, merged into lane-c 1afb67b; vitest 130 pass) |
| 8 | UI title | 10 district names exist in two counties (Pioneer Union Elementary: Butte + Kings, …) so their `<title>` is identical | **FIXED by owed1** (821b7ce, merged into lane-c 1afb67b; vitest 130 pass) |

## Re-run on the merged build (lane-c + next daf7052, the redesign)
Same sweep again after merging origin/next: 994 routes, 0 five-hundreds, slowest page 156 ms, 0 bad strings, 966 of 966 district pages match
the published rows, 133 browser loads with 0 console/page errors and no sideways scroll, axe 88 loads 0 violations, vitest 121 + pytest 43 pass.
The home page lead story (Irvine Unified: 20 schools Chinese, 1 school Spanish, yearly notice only in English, 80 pages, no tags) was
checked against the numbers (Chinese 20, Spanish 1, English 2026-27 PDF, 80 pages, untagged) and against the live district page on Dec 17:
iusd.org's Annual Notification page links one English PDF only. That page also has a Google Translate drop-down, which is not a translated notice.

## Not bugs, but good to know (for the planner / the demo)
- **Tiny schools set the rule off.** 83 required school rows are at schools with 10 or fewer students, and 135 have 5 or fewer
  speakers. Hindi, Khmer and Turkish each rest on 1 student (schools of 4–6). That is exactly what the 15 % rule says, and the site
  says "Students who speak it … 1", but a judge may ask. Honest line if asked: "I follow the law's arithmetic; CDE does not suppress these counts."
- **Link-only and shared files.** 101 file URLs were found by more than one district (Google Drive, shared school sites). 6
  "Found" results use such a file: SF Unified + SF County Office of Education (Drive), Santa Cruz City Elementary + High (one shared site). They look legitimate.
- **LAUSD** includes charter schools LAUSD authorizes (Alliance, Ararat, High Tech LA…). The 15 % list is by CDE district code, so that follows CDE.
- Not checked: the Vercel preview (this was the local build), screen-reader audio, print view, Spanish/Vietnamese UI (`/es` is 404 on this site: no Spanish UI is built).

## Server build note
`next build` fails in this worktree because `node_modules` is a symlink into the home folder (Turbopack root). I built with a temporary
`turbopack.root` in `next.config.ts` and reverted it; nothing about that is committed. owed1 builds from the home folder, where it is not needed.
