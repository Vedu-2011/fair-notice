# E2E-BUGHUNT — end-to-end tests and bug hunt (fn7, Sat Dec 19, 2026)

Branch `lane-fn7-r2`, off `origin/next` at c9f2609. Only tests, scripts and docs changed. No app code was changed.
The earlier hunt (Dec 17) is in docs/BUGHUNT.md. Link results are in docs/DEAD-LINKS.md.

## What the new tests cover
`tests/ui/e2e-sweep.spec.ts` (runs in `FN_DATA=sample` and in `FN_DATA=live`; `FN_LIVE=1` picks the live district list):
- Every static route (`/`, `/languages`, `/method`, `/research`), English and Spanish, at 375 and 1440 px: one h1, right `lang`, no console errors, no failed or 4xx/5xx
  requests, no "NaN / undefined / [object Object] / 0 of 0", none of the banned words (illegal, noncompliant, violates and the Spanish ones), every image has alt.
- 20 random districts (live set; seeded, `FN_SEED=<number>` changes the draw, default 20261219. The sample set only has 5): the district page and the one-page print sheet in
  English and Spanish. All four have the district name, the "posting online is not the only way" line and no sideways scroll at 375 px. Only on the district page (not the
  print sheet): axe at 375 px (en and es); title, canonical and 3 hreflang alternates that load (English page; the Spanish page gets the title check); no English UI words on
  the Spanish page; every internal link answers 200; every same-page `#id` link has its target (English page; `links.mjs` does links and `#id` for all four variants).
- Search (English and Spanish): full name, UPPER CASE, double spaces, no punctuation, nonsense gives "no matches", odd input (quotes, markup, emoji, 3,000 characters),
  Enter opens the first result, 5 more random districts, `/search-index/en` and `/es`.
- Language switch on 4 static pages, 2 district pages and 1 print page. Only the print sheet may skip; a missing switch anywhere else fails.
- Print view: 6 random districts per language; header and Print button are visible on screen and hidden under print media; the PDF is exactly 1 page.
- Unknown routes (`/nope`, `/district`, `/es/nope`, `/methods`) are all 404 (the friendly heading is checked on `/nope`). Unknown district: friendly page + noindex.

## What the scripts cover (`tests/bughunt/`, run by hand, not part of the 5-minute suite)
- `links.mjs` — fetches all 3,872 pages (4 static + 966 districts x page/print x en/es), follows every internal link, checks every `#id`. `--external` also checks each cited web address.
- `links-recheck.mjs` (curl, slow, one request per site at a time) and `links-browser.mjs` (real Chromium; `RETRY429=1 PAUSE_MS=6000` tries the 429s again slowly) — second and third pass on what failed.
- `dead-links-md.mjs` — writes docs/DEAD-LINKS.md from those passes.
- `all-districts.mjs` — opens every district page and print sheet (3,864) at 375 px: errors, overflow, one h1, lang, bad text, banned words, name present, alt text, axe on every 6th district, print = 1 page.

## Results (all on production builds, `next start` on port 3034)
| Check | Result |
|---|---|
| e2e-sweep, live data | 231 passed, 1 skipped (the strict soft-404 `test.fixme`, see Bug 1), 0 failed. Same with `FN_SEED=7` and `FN_SEED=424242` |
| Whole Playwright suite, live | 269 passed, 33 skipped (sample-only specs), 0 failed, 1.7 min |
| Playwright, sample data | e2e-sweep: 81 passed, 1 skipped (25 s). Whole suite after the last change: 192 passed, 33 skipped (live-only specs), 0 failed, 37 s |
| `all-districts.mjs`, live | 3,864 pages, 0 problems (the print-page check was `> 1 page` in that run; it is `!== 1` now, and the spec's `toBe(1)` on 12 sheets passes), axe on 322 pages, 0 violations, every print sheet 1 page |
| Internal links, live | 3,872 pages, 3,878 distinct internal links, 0 broken, 0 missing `#id` |
| External links | see docs/DEAD-LINKS.md |

## Bugs
**Bug 1 — first request for an unknown district answers HTTP 200 (soft 404). NOT FIXED, on purpose.**
`/district/<14 digits that are not a district>` (and `/print`, and `/es/...`) shows the friendly "Page not found" page with `noindex`, but the very first request returns
status 200; later requests return 404. Cause: with Cache Components the page shell streams before the district lookup finishes, so the status is already sent. The Next docs
(loading.md, "Status codes") say a Proxy check is the only fix. Why I left it: a `proxy.ts` would need the district list bundled with it (file tracing on Vercel is risky),
it would break the bilingual not-found page, and I cannot test it on Vercel this late. Search engines see `noindex` and the 404 on the second hit. Real visitors see the right page.
The strict test stays as `test.fixme` in e2e-sweep.spec.ts so it turns on the day someone fixes it.

Weak spot because of Bug 1: a link to a district that does not exist would also answer 200 on its first fetch, so "0 broken internal links" means every link answered 200, not that each page was read for a not-found heading.

No other app bug was found in 3,864 page loads, 3,878 internal links and the 231 sweep tests.

## Open item for a person (data, not code)
- Yuba City Unified, Spanish annual notice: the finding is **Found** (crawler opened it Dec 12-17), but `drive.google.com/file/d/1J20wNIaULp6qK9OOLjdUqRudLVyzLCIx/view`
  now shows Drive's "you need access" page when Chromium opens it signed out. Open it in a private window. If it asks for access there too, the district changed its sharing and the verdict needs a re-crawl.
  I did not change the verdict. The other 5 "needs access" Drive links are not behind a Found verdict.
- Google Drive behind Found verdicts: the findings cite 66 distinct Drive/Docs files. Only the ones that failed the earlier passes had been opened and read (see DEAD-LINKS.md), so I opened
  all 66 in Chromium, slowly. **13 loaded fine; 53 got HTTP 429 (Google is rate limiting this Mac), so those 53 are NOT checked.** A person should open the 53 (or this script should be run
  from another network, `/tmp/fn7-found-drive.json` was built from `findings.json` with verdict Found and a drive.google.com / docs.google.com evidence url). Nothing says they are broken; nothing says they are fine.

## Not bugs, worth knowing
- Canonical and hreflang links are relative (`/district/...`). They resolve, but Google prefers absolute. The og:image is absolute on production and `http://localhost:3000` on a local build.
- Per-district meta descriptions are generic (same sentence, different name).
- About 1,200 cited district web addresses answer 403 to scripts and to headless Chromium (Cloudflare). They cannot be called dead or alive from here. See docs/DEAD-LINKS.md.
- My first external link run asked github.com for ~1,900 "report a problem" links in a few minutes and github.com web then answered 403 to this Mac. SSH and the API kept working. `links.mjs --external` now asks github.com for only one of those links.

## How to run
```
FN_DATA=live npm run build && FN_DATA=live npx next start -p 3034      # or plain npm run build for the 5-district sample
FN_LIVE=1 BASE_URL=http://localhost:3034 npx playwright test             # drop FN_LIVE=1 on a sample build
FN_SEED=7 FN_LIVE=1 BASE_URL=http://localhost:3034 npx playwright test tests/ui/e2e-sweep.spec.ts
FN_LIVE=1 node tests/bughunt/links.mjs http://localhost:3034 /tmp/p1.json --external
node tests/bughunt/links-recheck.mjs /tmp/p1.json /tmp/recheck.json
node tests/bughunt/links-browser.mjs /tmp/recheck.json /tmp/browser.json
RETRY429=1 PAUSE_MS=6000 node tests/bughunt/links-browser.mjs /tmp/browser.json /tmp/browser-429.json
node tests/bughunt/dead-links-md.mjs /tmp/p1.json /tmp/recheck.json /tmp/browser.json docs/DEAD-LINKS.md /tmp/browser-429.json
FN_LIVE=1 node tests/bughunt/all-districts.mjs http://localhost:3034 /tmp/all.json
```
Live and sample builds write to the same `.next`, so build one at a time.
