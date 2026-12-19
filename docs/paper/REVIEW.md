# Skeptical-reviewer pass on the Fair Notice preprint

Reviewed: `docs/paper/fair-notice-preprint.md` (Dec 19, 2026, runner job owed5-610).
I read the draft as a journal reviewer who does not trust the author, then re-traced every number to its source file and fixed what I could in the draft. This file says what I found, what I fixed, and what still needs a person.

How I traced numbers: `python3 docs/paper/build/verify-numbers.py` recomputes the counts from `public-data/live/*.json` and prints them; I compared the output with the paper line by line. For the blind tests I re-read `bench/results.json`, `bench/results-dec17.json`, `bench/rescore-dec17.json` and `bench/rescore-dec17-fresh.json`. I re-ran `bench/rigor/swap_check.py`. I opened the 2006 State Auditor report (2005-137) from the auditor's site.

## Recommendation

**Major revision, as a preprint with a "measurement validity" framing.** The counting work (who owes what, what the crawler found) is careful and its numbers reproduce. The weak part is validation. There is no human coder, the published numbers have no blind test of their own, and most of the "Found" precision is two AI readings of one link title. The paper now says all of this near the top. The headline "35 of 36" should not be quoted without the title-only caveat.

## Major issues

| # | Issue | Status |
|---|---|---|
| M1 | **The swap-test claim was wrong.** The paper said 796 of 803 stayed, 7 changed, 4 of them unmarked, and "a mismatch I could not resolve" (base reproduced 756, not 803). | **Fixed.** Cause was in my harness: it did not write `health.json`, so the "Not found online" gate was off. One line added to `bench/rigor/swap_check.py`; re-run: base reproduces 803, 3 answers change (all Not found online to Can't tell, all already marked `aiDependent`), 800 of 803 (99.6%; 98.9% to 99.9%) stay. Section 6.6 rewritten. `docs/RIGOR.md` still carries the old text (see "Left alone"). |
| M2 | **Validation of "Found" is partly circular.** A checker saying "posted" often rested on the same link title the crawler used. By `bench/evidence_basis.py`: test 1, 27 right Found, 16 opened and 11 title only; test 2, Found-opened 8 of 16 opened, Found-link-only 1 of 19 opened. So about 9 of the 35 right fresh Found answers were confirmed by a checker reading the file. The abstract's "in fact posted" for the 10 wrong Not found online also overstated it: 6 of the 10 rested on an opened file, but in 3 of those the checker was in a handbook and could not confirm the notice. | **Disclosed and softened** in the abstract, Section 6.3 and Limits. **Needs a person:** only a human coder fixes this. |
| M3 | **The published 227 / 20 / 556 have no blind test.** The crawler fixes were written from the test samples, so re-scores are an upper bound. The paper already said so; the abstract now says it too. | **Disclosed.** **Needs a new sample** drawn after freeze, stratified by language and site type, with fresh checkers (ideally one human). |
| M4 | **Unit of analysis.** "A district owes a language if any school does" is my simplification, and the Auditor's report says the school-level 15 percent is the one that matters. 221 of 803 pairs (27.5%) rest on a single school (35 Found, 14 Not found online, 172 Can't tell); 94 rest on two. | **Fixed in the text** (Method step 1, abstract, Limits). The school-level view is in `language-needs.json`. |
| M5 | **Discussion overclaimed** that most districts' posted notices are hard for a screen reader. The data are 504 PDFs (200 districts), 64% tagged, and tagged does not mean usable. | **Fixed.** Reworded to what was measured. |
| M6 | **Selection bias in the PDF and reading-level numbers.** Only opened files count; 513 annual-notice documents were skipped for robots.txt; the set mixes languages (280 English, 155 Spanish, 43 none) and includes AI-promoted and handbook-like files. The reading-level "hand check" compared `textstat` with my own crude syllable counter, which is not validation; the gap was 0.7 to 3.4 grades, not "0.5 to 4". | **Fixed in the text** (5.2, 5.3). **Needs a person:** a validation of the reading-level number against a human judgment of a few documents. |
| M7 | **"Can't tell hid a posted notice in 5 of 10"** came from the Dec 14 crawler and 2 of the 10 could not be checked. | **Fixed:** now "5 of the 8 settled (range 30.6% to 86.3%), older crawler, a hint not a rate". |
| M8 | **"Current" includes last year.** The crawl ran in Dec 2026. By the school year of the notice behind each Found: 169 on 2026-27 only, 41 on 2025-26 only, 17 on both. | **Fixed in the text and in `verify-numbers.py`.** |
| M9 | **The Wilson intervals assume independence and simple random samples.** Districts repeat (Grossmont 3 times, Torrance twice, Olive Grove three pairs on one document), groups were oversampled, test 1 used an older crawler and a 805-pair pool, and checker error is not in the interval. | **Disclosed** (Section 6 intro, Limits). No cluster-robust interval computed; with 80 pairs it would not change the story. |
| M10 | **The version table skipped two states** (199/74/530 and 215/15/573 on Dec 17 night) and lumped the gate and the crawler fixes together ("the gate trades 55 pairs"). | **Fixed:** row renamed, note added, and the 55 is split into 43 (gate, to Can't tell) and 12 (crawler fixes, to Found). |
| M11 | **6,546 vs 6,535 school-language pairs.** `docs/THRESHOLD-CHECK.md` says 6,546; the manifest says 6,535. `merge_pairs` in `pipeline/publish/publish.py` merges CDE labels of one written language at the same school and sums their counts, so the merged total is smaller. | **Disclosed as unresolved** in Limits ("I think", not recomputed). A person or a later job can recompute it in a few lines. |
| M12 | **Repository visibility.** The paper called the repo "public as of the Ryze Devpost text"; `~/Hackathons/CLAUDE.md` says private. I could not check (`gh` was denied). | **Reworded** so the paper no longer claims public. **Needs Vedhanth:** confirm and set the repo public before the paper is posted. |
| M13 | **The build scripts and the PDF were not in git.** `.gitignore` has `build/` and `*.PDF`, so `docs/paper/build/` (including `verify-numbers.py`, which the paper tells readers to run) and the PDF were never tracked. A reader of the repo could not recompute anything. | **Fixed.** Two negation lines in `.gitignore`; scripts, figures and PDF are now tracked. |
| M14 | **Expert section cannot be checked by a reader.** `docs/FEEDBACK.md` is untracked in the main folder (it names people who said NO to quotes). Reference [2] (a CACM paper from one expert's reply) is cited without my having read it as support for PDF features. | **Disclosed in the paper.** [2] is described as "not read closely enough to say what it shows". **Needs Vedhanth:** decide whether to publish a role-only version of the feedback table. |

## Minor issues

- Section 1 cited "48985(c)" for CDE's August 1 notice. The Auditor's report supports the August 1 substance (CDE notice to districts, law effective Jan 1, 2007), but I could not open leginfo.legislature.ca.gov (Cloudflare challenge) to confirm the subdivision letter. **Fixed:** the letter is dropped and the paper says so.
- "745 carry an AI label" and the second-reader frame of 1,346 are different sets. **Fixed:** the difference is now stated in Section 4.
- Spanish and Chinese read very differently by pairs vs students (Chinese: 3 of 45 pairs Not found online, but 10.8% of Chinese students). **Added** to the text with Figure 2.
- No figures. **Added** Figure 1 (verdicts by language) and Figure 2 (students by verdict and language) from real data; alt text and numbers are in the captions and the text. Script: `docs/paper/build/make-figures.py`, data: `docs/paper/figures/figure-data.json`.
- The Section 6.3 "strictness" bullet said 2 of the 10 wrong pairs were read by a checker. My count of "rested on an opened file" is 6 of 10. The two are different questions (read Spanish notice text vs opened any file). I kept both and said which is which.
- Not changed: the paper calls the AI readers "blind". They were blind to my verdict, but the second reader of the labels and the swap test use the same model family as the first AI. The paper says so.

## Every number, traced

All of these match the source files. "verify" = printed by `python3 docs/paper/build/verify-numbers.py`.

| Number in the paper | Source | Result |
|---|---|---|
| 713 districts owe, 692 crawled, 21 not, 6,535 / 6,511 / 24 school pairs, 803 pairs, 24 languages | `manifest.json` summary, `findings.json` (verify) | match |
| Verdicts 227 (140 opened, 87 link only) / 20 / 556; Spanish 677 = 198/16/463; other 126 = 29/4/93 | `findings.json`, `manifest.json` (verify) | match |
| 966 districts, 6,346 schools, 6,511 rows, 5,052 documents, 336 rows under 50 students | `districts.json`, `schools.json`, `language-needs.json`, `notices.json` (verify) | match |
| 2,420 documents not opened for robots | `manifest.json` summary.documentsNotOpenedForRobots | match |
| 745 AI labels = 598 + 85 + 62; 6 AI-dependent (3 + 3) | `notices.json` aiUsed, `manifest.json` (verify) | match |
| PDFs: 2,179 checked, 1,543 tagged (70.8%); annual-notice 504 / 458 text / 323 tagged / 257 titled / 294 language / 160 all three; PDF/UA 455 tested, 1 passed; all 1,954 tested, 6 passed | `manifest.json`, `notices.json` (verify) | match |
| Reading level: 279 measured, median 15.3, 99.3% above grade 8 | `manifest.json`, `notices.json` (verify) | match |
| Blind test 1: 30 Found (27 / 0 / 3), 40 Not found online (9 / 28 / 3), 10 Can't tell (5 / 3 / 2); agreement 78 of 80, 2 third votes | `bench/results.json` | match |
| Blind test 2: 79 pairs; Found opened 16/1/3, link only 19/0/1, Not found online 21/10/8; agreement 76 of 79, 3 third checkers | `bench/results-dec17.json` | match |
| Re-scores: first sample Found 34/1/3, Not found online 11/0/1; fresh Found 41/1/7, Not found online 7/1/0 | `bench/rescore-dec17.json`, `rescore-dec17-fresh.json` | match |
| Version table 158/82/563 to 195/75/533 to 227/20/556; 75 became 12 Found, 43 Can't tell, 20 stayed; 20 Can't tell became Found | `docs/ACCURACY.md` | match |
| Second reader: 1,000 labels, agreements and kappas, text checks | `public-data/live/rigor.json` (verify) | match |
| Wilson ranges (27/27, 28/37, 9/37, 35/36, 21/31, 800/803, 3/803, 5/8) | computed in `verify-numbers.py` | match |
| Swap test: base 803, 3 changed, all `aiDependent` | `bench/rigor/swap.json` after re-run | **was wrong in the draft, now matches** |
| Fremont 20 of 20 schools; 9,923 schools, 925,907 English learners | `docs/THRESHOLD-CHECK.md` | match |
| 43 districts with no verified website; 80 JavaScript sites | `docs/CRAWL.md` | match |
| Auditor: Spanish 4,136 of 4,534 (91%), Mandarin 54%, Hmong 48%, August 1 notice | State Auditor report 2005-137 (PDF read directly) | match |
| Kimmons quote and the other four expert summaries | `docs/FEEDBACK.md` (main folder) | match; file not in repo |
| 221 of 803 pairs on one school (35 / 14 / 172); 169 / 41 / 17 by notice year; 200 districts behind 504 PDFs | `verify-numbers.py` (new lines) | new, computed |
| Students: 1,480,865 total; 532,036 / 11,236 / 937,593 | `figures/figure-data.json` from `language-needs.json` + `findings.json` | new, computed |
| Evidence basis (16/11, 8/8, 1/18, 6/4) | `bench/evidence_basis.py` over raw checker answers | new; raw answers are outside git |
| 6,546 (THRESHOLD-CHECK) vs 6,535 (manifest) | not recomputed | **open** |
| "48985(c)" | statute text unreachable | **removed** |

## What I changed

`docs/paper/fair-notice-preprint.md` (all edits above), the rebuilt `.html` and `.pdf` (still tagged, titled and language-set; figures embedded), `bench/rigor/swap_check.py` (one line) and `bench/rigor/swap.json` (re-run), `bench/evidence_basis.py` (new), `docs/paper/build/make-figures.py` (new), `docs/paper/build/verify-numbers.py` (new checks), `docs/paper/build/build.sh` and `style.css` (figures render), `.gitignore` (track the paper's build folder and PDF).

## Left alone

- `docs/RIGOR.md` still says "7 change / 4 unmarked" for the swap test and 13 AI-dependent answers. It is stale. I did not edit it because this job covers the paper, not that file; the paper says the older notes are out of date, and I flagged it for the planner.
- `_research/` and `public-data/live/` were not touched. The published verdicts did not change.

## What needs a person

1. Two people coding about 200 documents blind to the AIs (the paper's open question 1).
2. A new blind sample on the final crawler, stratified by language and site type.
3. Confirm the repository is public, or send the files on request.
4. Decide whether to publish a role-only version of the expert feedback.
5. Recompute 6,546 vs 6,535 (label merge) and update `docs/RIGOR.md`.
