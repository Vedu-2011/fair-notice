# JUDGE SWEEP 3 — mock judges on the new look (Thu Dec 17, 2026, ~4 PM PT)

Method: six fresh Sonnet subagents, run in parallel. Each got only the site's page text, accessibility trees and screenshots
(first screen + full page in parts, 1440 px and 375 px) for /, /languages, /method and three district pages: Irvine Unified
(Chinese + Spanish Not found online), Glendale Unified (4 of 4 Found, all "link only") and Oakland Unified (4 of 4 Can't tell),
plus README.md and docs/DEVPOST.md. The engineer could also read the repo code. Build: next 92ac3a8, FN_DATA=live, port 3034.
Screenshots: docs/screenshots/judges3/ (first screen only; full pages were too big to push and are not in git) They are AI judges, not people: use the scores to rank fixes, not as a forecast.

My own checks on the same build (facts, not judge opinions): axe-core WCAG 2.2 AA 0 violations on all 6 pages; no sideways
scroll at 375 px on any of them; vitest 132 of 133 pass, 1 timed out (live-full "every finding shows on its district page"
took 5.4 s against a 5 s limit while the Mac's load average was 85; it was not a wrong value). pytest NOT RUN (no pytest in this lane's Python).

## Scores vs round 2

| Judge | Round 2 (Dec 15) | Round 3 (Dec 17, new look) | Change |
|---|---|---|---|
| (a) Ryze /100 | Innov 14 · Impact 19 · Tech 19 · Design 10 · Present 10 = **72** | Innov 16 · Impact 20 · Tech 21 · Design 13 · Present 11 = **81** | **+9** |
| (a) Ryze sub-scores | Use of AI 5/10 · Impact on students 6/10 | Use of AI 8/10 · Impact on students 6/10 | +3 / 0 |
| (b) Hack4Service /40 | Impact 8 · Creativity 7 · Execution 7 · Access 6 = **28** | Impact 8 · Creativity 8 · Execution 7 · Access 8 = **31** | **+3** |
| (c) Senior engineer (new) | — | Technical Execution **21/25**, "I'd hire this student" | new |
| (d) Blind screen-reader parent | Site 8 · Clarity 6.5 | Site 8 · Clarity 6 | 0 / −0.5 |
| (e) Spanish-speaking parent | Use 4 · Trust 6 · My language 3 | Use 4 · Trust 4 · My language 2 | 0 / **−2** / −1 |
| (f) Designer (new) | — | "Looks AI-made" **3/10** (0 = hand-made) · Design **12/15** | new |

What moved: the newsroom look (Design 10 → 13 for Ryze), the "code decides, AI proposes" story in README/DEVPOST (Use of AI
5 → 8), and Atkinson Hyperlegible + word-and-shape status (Hack4Service Accessibility 6 → 8).

What dropped: trust from the parent judges. Both the blind parent and the Spanish-speaking parent read Glendale's page as
contradicting itself (fix 1 below). This is a real page bug, not a judge mistake: I checked it on all 168 district pages that
have at least one Found, and **64 of them** say "N of N required languages: notice found online" and then "I did not find a
2026-27 or 2025-26 yearly parent rights notice on this district's website." All 64 have only "Found (link only)" answers.
42 of the 82 link-only Found pairs rest on a link that names a **family handbook**, not the yearly notice itself.

Judge claims I checked and threw out or changed:
- Ryze judge's suggested wording "I opened 12 pages on irvine's district site, including the parent-rights page and the site
  search…" is made up (no such count is in the data). Not used.
- Ryze/Hack4Service "explain the 533 Can't tell" — right idea, but their numbers ("409 behind robots") mix up two different
  counts (409 is yearly-notice files not opened, not Can't tell pairs). Fix 4 says to compute the split from lib/data/cant-tell.ts.
- Engineer: "133 vitest and 133 pytest look copy-pasted." vitest really is 133 (ran it). pytest: `def test_` count is 134 in
  tests/pipeline (parametrized cases change the total); not run here, so the README's 133 is unconfirmed by me.
- Designer looked at most but not all shots (said so itself); its findings were checked against the shots before use.

## What they agreed on

1. **Glendale-type pages contradict themselves** (d, e, f; a hints at it). "4 of 4 … found online" + "I did not find a … notice".
2. **Home's first screen does not say what the site is or let you act** (b, d, e, f). The H1 is a question, then three
   paragraphs about Irvine; the one-line purpose and the search box are below the fold, also at 1440 px.
3. **"Can't tell 533 (66%)" reads as "mostly unfinished"** (a, b). The why exists per pair on district pages but not on home.
4. **The request letter is hard to reach and defaults to the wrong language** (a, d, e). Irvine's letter defaults to Spanish
   for a Chinese-reading family; the "Go to the request" link (only on Can't tell cards) does not pre-pick that language.
5. **District pages repeat themselves** (a, b, d, f). Glendale says "Found (link only) / I could not open the file." 9 times;
   status appears in the table, the language cards and "Other versions found".
6. **/method is a wall** (b): ~13,500 characters, three statute quotes and ten veraPDF rule quotes up front. The 76% "Not found
   online" figure shows, but the Dec 17 re-score (28 of 33 settled, 85%; Found 32 of 32) is only in README/DEVPOST.
7. **Screen-reader jumbles on home stats** (d): the definition reads "25%167 of 677 found"; "Found 195 (24%)" has no unit.
8. **Small wording**: "a Armenian copy" (from pipeline/publish/publish.py:232, 1 live row); jargon "PDF/UA", "tags", "grade 17".
9. **README for engineers** (c): `{{DEMO_URL}}` placeholder (known; waits for the public link), no LICENSE, no plain note that
   rebuilding data needs raw CDE files + crawl cache not in git, no "start here" line among internal files.
10. **English-only site** (e, b). Only the letter is in Spanish. Still a big lift; not in the top 8 on freeze day.

## Ranked fixes (expected points ÷ effort) — top 8 go to owed1 on BOARD

| # | Page · element | Change | Who | Est. gain | Effort |
|---|---|---|---|---|---|
| 1 | District page, `app/district/[cds]/page.tsx` ~251-256 (the "I did not find…" paragraph) + "What I found" line | When there is no opened current notice but at least one "Found (link only)": replace the paragraph with "I could not open a 2026-27 or 2025-26 yearly parent rights notice on this district's website. The Found (link only) answers above rest on links on the district's own page that name the file." When the link names a family handbook, the language card adds: "The link names a family handbook, which may include the yearly notice. I did not open it to check." Under "N of N required languages: notice found online" add "All N rest on links I could not open." when that is true. 64 pages. | d e f a | +2 to +3 (trust, Execution) | S |
| 2 | Home, top | Right under the H1 add: "Fair Notice checks whether each California school district posts its yearly parent rights notice in the languages the law requires, and whether a screen reader can read it." Move "Find your school district" (search) directly under that line, above the Irvine story. | b d e f | +1 to +2 | S |
| 3 | District page, under "What I found" + request box (`components/district/request-box.tsx` line 18) | A button-style link right under "What I found": "Get a letter asking for this notice". The "Go to the request" link (today only on Can't tell cards, page.tsx:75) also goes on Not found online cards, and pre-picks that card's language (e.g. `?lang=zh#do-heading`, read in the request box). Default stays the first required language when nothing is picked. | a d e | +1 to +1.5 | S-M |
| 4 | Home, "What I found for the 803 required languages" | One line under the bars, numbers computed from lib/data/cant-tell.ts at build time (never typed by hand): "Can't tell means my tool could not settle it, not that the district failed. Most common reasons: <cause> (<n>), <cause> (<n>), <cause> (<n>)." | a b | +1 to +2 | S |
| 5 | /method, "How often is it right?" | After "Not found online: right 28 of 37 (76%)" add: "After I fixed the gaps this check showed, I re-scored the same pairs (not a fresh blind test): Found right 32 of 32, Not found online right 28 of 33 (85%)." Source bench/rescore-dec17.json (read it at build time). Also put the three statute quotes and the ten veraPDF rule quotes in `<details>` "Show the exact rule text", with a 3-line summary first: "1. Count languages from state files. 2. Search each district's website. 3. Test each PDF." | a b c | +1 to +1.5 | S |
| 6 | District page, table + language cards | Say "Found (link only) = a link on the district's page names the file; I did not open it" ONCE above the table; drop "I could not open the file." from each row and card (keep the badge). Put "What the words mean" in a closed `<details>`. | a b d f | +0.5 to +1 | S |
| 7 | Home, stat definitions (verdict-bars / Spanish vs other) | Screen-reader text in reading order: "Spanish: 167 of 677 found (25%)", "Every other language: 28 of 126 found (22%)", "Found: 195 languages (24%)" (visible layout can stay; use an sr-only span + aria-hidden on the visual bits). | d | +0.5 (Accessibility) | S |
| 8 | Wording, all pages | "a Armenian" → "an Armenian": fix the article in pipeline/publish/publish.py:232 (or render `reason` through the same a/an helper the page uses) and add a test. Plain jargon on district pages: "pass the full test for screen readers (PDF/UA)" stays on /method, but district file lines say "no reading-order tags" and "very hard to read (college level)" instead of "about grade 17". | d c | +0.5 | S |

Not in the top 8 (for fn4 / planner — docs, not app/):
- README.md:16 and DEVPOST `{{DEMO_URL}}` / `{{VIDEO_URL}}`: fill when the public link and video exist (already on SUBMIT-CHECKLIST).
- Add a LICENSE file (MIT) + `"license"` in package.json — Vedhanth's call (repo goes public). +1 (c).
- README "Run it locally": one boxed line: "Rebuilding the data needs the raw CDE files and the crawl cache, which are not in this
  repo. The checked output is in public-data/live/." + list veraPDF and the `claude` CLI as pipeline needs. +1 (c).
- README: "Start here: this README, app/, lib/schema/, pipeline/. Everything else is build notes." +0.5 (c).
- Run pytest and print the real count in README (c).
- Video (a): ~2:30, Irvine → what a screen reader does → the letter → 1 of 455 → limits. Presentation is the lowest Ryze score.
- Spanish UI, a Spanish line under each badge (e): needs a reviewed translation; past freeze.
- Designer extras (f): home search box as a plain underlined input; per-county "% found" in "All districts by county";
  /languages without zebra + rounded corners; "0 of 2" on one baseline. Nice-to-have, after 1-8.

## Copy the designer flagged as machine-sounding (optional, owed1's call)
- "Why it matters. A blind parent's screen reader can turn an untagged PDF into a jumble, and a scanned one into silence." →
  keep the fact-checked meaning (FACTCHECK P7); maybe drop "Why it matters." as a run-in label.
- "Both are right." (/method) → "They count different things."
- "Read what I found for Irvine Unified" → "See the Irvine Unified results".
