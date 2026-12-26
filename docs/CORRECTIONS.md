# CORRECTIONS — text for the /method "What I changed after checking" box (fn4, job 520, Thu Dec 17, 2026)

For owed1 to show on /method (and /es/method once translated). IMPROVE-RESEARCH.md §3 item 11: a dated log of what the checks
changed, like the corrections note GSA posts on its Section 508 assessment. Every line below is traced to a file in this repo
(source in the right column). Numbers in **bold** must be read from the named file at build time, not typed, if the page allows it;
if they are typed, `npm run script:check` does not cover /method, so re-check them by hand against the source after any republish.

## Text to show (English, plain, past tense, "I")

**What I changed after checking**

| Date | What I found | What I changed |
|---|---|---|
| Dec 13, 2026 | I had cited the wrong law for the translation rule. The yearly notice law (Education Code 48980) says nothing about language. | The site now says the translation rule is Education Code 48985, and 48980 is only the notice I look for. |
| Dec 14, 2026 | My first blind test: "Not found online" was wrong **9 of 37** times the checkers could settle. Most misses were handbooks, Google Drive files and translation links my crawler did not follow. | I taught the crawler to follow translation links, read long handbooks, read Google Drive file titles, and use the school year in a heading. Then I crawled those districts again. |
| Dec 17, 2026 | After those fixes, a code review showed the crawler was lending a heading's words to unrelated links, like a brochure under "Annual Notices". | Headings now lend only their school year. I crawled again and republished. With both rounds of fixes, from Dec 15 to Dec 17: Found **158 → 195**, Not found online **82 → 75**, Can't tell **563 → 533**. |
| Dec 17, 2026 | A fresh blind test, on pairs the fixes never saw: "Not found online" was still wrong **10 of 31** settled times, about one in three. | I report the fresh number, not the better one from the old sample, and "Not found online" now only means my crawler did not find it. |
| Dec 17, 2026 | I checked how much the answers lean on AI. **13 of 803** answers would come out differently without an AI label. With a second AI reader's labels, **7** of those 13 changed and no other answer did. | Each of the 13 is marked on its district page: "This answer relies on an AI label". |
| Dec 25, 2026 | AI checkers looked again at all **20** "Not found online" answers, and **two were wrong**. Saugus Union's Spanish notice is on two of its schools' own websites. The Los Angeles County Office of Education's Spanish notice is on its schools page; my Dec 17 check had already caught that one, and I had not fixed it. No person has checked these two. | Both answers now say Found, with links to the files. Found **227 → 229**, Not found online **20 → 18**, Can't tell **556** (same). |

Short intro line above the table (optional): "Checking my own work changed my answers. Here is what changed and when."

## Sources for each line
| Line | Source in this repo |
|---|---|
| Dec 13 law fix | docs/SOURCES.md item 3 ("FIX (Dec 13): EC 48980 has NO translation duty. The duty is EC 48985(a)") |
| Dec 14 test, 9 of 37, causes | bench/results.json (`table["Not found online"]`: YES 9, settled 37); docs/ACCURACY.md "Every Not found online miss" and "Crawler gaps this test points to" |
| Four crawler fixes | docs/ACCURACY.md "After fixing the gaps (Dec 17)", items 1–4; tests/pipeline/crawl/test_gaps.py |
| Both fix rounds, 158/82/563 → 195/75/533 (the four fixes alone gave 199/74/530) | docs/ACCURACY.md table "Before (Dec 15)" and "Update after a code review"; public-data/live/manifest.json `found`, `notFoundOnline`, `cantTell` (published 2026-12-17T16:30:45-08:00) |
| Fresh test 10 of 31 | bench/results-dec17.json `groups["Not found online"]` (wrong 10, right 21); docs/ACCURACY.md "Fresh blind test (Dec 17)" |
| 6 of 803 AI-dependent (was 13 on Dec 17), 7 changed, 4 of them unmarked | manifest `aiDependent`, `pairsRequired`; bench/rigor/swap.json `changed`; docs/RIGOR.md "Swap test" |
| Dec 25 second look, 2 of 20 wrong | bench/recheck-dec25/RESULT.md; the files and links in pipeline/publish/corrections-dec25.json; docs/ACCURACY.md F62 (Los Angeles County Office of Education, known since Dec 17); "before" counts from the Dec 18 publish (docs/ACCURACY.md "Statewide"), "after" counts from public-data/live/manifest.json |

## Notes for owed1
- Don't add "illegal", "noncompliant" or "violates" (fn-rules 3). Nothing above says a district did anything wrong.
- The 158 / 82 / 563 "before" numbers are from Dec 15 (ACCURACY.md); they are not in the manifest. If the page reads numbers
  from files, read the "after" numbers from the manifest and keep the "before" ones as text with the ACCURACY.md source.
- If owed2's overnight republish changes Found / Not found online / Can't tell, the "after" numbers in line 3 must follow the new
  manifest (fn4 re-checks this file after 6 AM Fri).
- Spanish: needs the same AI-helped translation and "not reviewed by a professional translator" note as the rest of /es.
