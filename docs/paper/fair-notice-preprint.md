---
title: "Are California parent-rights notices posted online in the languages the law requires? A statewide check of district websites, with its own error rates"
author: "Vedhanth Mellamputi, Irvington High School"
date: "December 19, 2026"
lang: en-US
subject: "Fair Notice: California Education Code 48985 checked against district websites"
keywords: "California Education Code 48985, language access, parent notices, English learners, PDF accessibility, screen readers, measurement validity"
---

*Draft preprint, not peer reviewed. Written by a high school student working alone. Every number comes from a file in the public repository; the comment after each number in the Markdown source names that file. Section 11 lists the files and one script that recomputes the counts.*

# Abstract

California Education Code 48985 says that when 15 percent or more of a school's students speak one language other than English, notices to their parents must also be written in that language. I used the California Department of Education's (CDE) 2025-26 files to work out which districts owe which languages: 713 districts owe at least one, and 692 of those were in my crawl of district websites. Across their 803 district-language pairs, my crawler found a current Annual Notification of Parent Rights (Education Code 48980) or a handbook holding it for 227 pairs (28.3%). It did not find one, while finding a current English notice, for 20 pairs (2.5%). It could not tell for 556 pairs (69.2%). I also opened every PDF I could: 70.8% of 2,179 were tagged for screen readers, and 1 of 455 annual-notice PDFs passed the full PDF/UA-1 test. I tested my own answers with two blind checks by AI checkers, a second AI reader of 1,000 AI-made labels, and a swap test. "Found" held up (35 of 36 settled pairs right in a fresh sample). "Not found online" did not at first (10 of 31 settled pairs were in fact posted), and I changed the crawler after seeing why. Those changes were scored against the same samples, so the improved numbers are an upper bound and not a new test. **No trained person has coded any document, and no verdict here says a district broke the law.** I list questions where a researcher could help.

# 1. Background

**The duty.** Education Code section 48985(a) says that if 15 percent or more of the pupils enrolled in a public school speak a single primary language other than English, notices, reports, statements or records sent to the parent or guardian must also be written in that language. Section 48985(c) has CDE tell each district, by August 1 each year, which schools and languages need translation. The State Auditor's 2006 report (2005-137) explained that the 15 percent counts students who speak the language at home, whether they are still English learners or already fluent, and it told districts to add both groups and divide by the school's enrollment [1].

**The regulation.** Title 5 of the California Code of Regulations, section 11316, says notices to parents "required or permitted by these regulations" must be provided in English and in the parents' primary language to the extent required under Education Code section 48985. It points back to 48985. I treat it as the same duty, not a second source of it.

**The notice I looked for.** Section 48980 requires each district to notify parents of their rights and responsibilities at the start of the term. Its text does not mention translation. The translation duty reaches it through 48985(a), because it is a notice sent to parents. Many districts publish it as a stand-alone file; others place it inside a parent or student handbook. I counted both.

**Why look.** In 2006 the State Auditor surveyed schools and found Spanish translations for 4,136 of 4,534 notices (91 percent) but Mandarin and Hmong translations for only 54 and 48 percent of the notices asked about [1]. That was a survey of schools that answered. I could not find a statewide check from the parent's side: what a family can find on the district's own website today. This is a first attempt at one, and it also asks a second question the survey did not: can a screen reader read what is posted?

**What this paper does not claim.** Posting online is not the only way to send a notice. A district can mail it, send it home, or hand it out at registration. Nothing below is a finding that a district is out of compliance.

# 2. Research questions

1. For each district and each language it owes, can a current notice be found on the district's website?
2. How often is each of my three answers (Found, Not found online, Can't tell) right, judged by an independent check?
3. How much do the answers depend on labels made by an AI model, and do those labels hold up under a second reader?
4. Can a screen reader read the posted PDFs, judged by a few plain checks and by the stricter PDF/UA-1 test?

# 3. Data

| Source | Used for | Year |
|---|---|---|
| CDE Census Day enrollment (`cdenroll2526.txt`) | Total students per school | 2025-26 |
| CDE English learners by school and language (`elsch25.txt`) | English learners per language | 2025-26 |
| CDE fluent English proficient (FEP) students by school and language (`fepsch25.txt`) | Fluent former learners per language | 2025-26 |
| NCES district list and my crawl's district table | District names, websites, enrollment | 2024-25 |
| Districts' own public websites | Notices and handbooks | read Dec 12 to Dec 18, 2026 |

<!-- src: public-data/live/manifest.json: sources[], checkedFrom 2026-12-12, checkedTo 2026-12-18 -->

CDE's download page sits behind a bot check, so I downloaded the three CDE files by hand in a browser. The English-learner file does not name its year, so I checked it: I summed it by school and compared it with the English-learner rows inside the 2025-26 enrollment file. All 9,923 schools matched exactly (925,907 English learners statewide). The FEP file has the same school codes and layout, but I did not check its year a second way. <!-- src: docs/THRESHOLD-CHECK.md section 1 -->

The published data set has 966 districts with a verified website, 6,346 schools at or above 15 percent, 6,511 school-language rows, 803 district-language pairs, and 5,052 documents. <!-- src: public-data/live/districts.json, schools.json, language-needs.json, findings.json, notices.json (row counts); docs/paper/build/verify-numbers.py -->

# 4. Method

**Step 1. Who owes what (code only).** For each school and each non-English language, I added English learners and FEP students in that language and divided by Census Day enrollment. A school owes the language at 15 percent or more, compared with whole numbers: (EL + FEP) × 100 ≥ enrollment × 15, so a school at exactly 15.00 percent counts. A district owes a language when at least one of its schools does. CDE writes some languages in several labels (for example Mandarin and Cantonese); I merged these into one written language. Statewide, 713 districts owe at least one language and 6,535 school-language pairs are at or above the line. 692 of those districts had a website I could crawl, with 6,511 school-language pairs and **803 district-language pairs** across 24 written languages. The other 21 districts (24 pairs) are not in the results. <!-- src: public-data/live/manifest.json summary: districtsStatewide 713, districtsOwingALanguage 692, districtsNotCrawled 21, schoolPairsStatewide 6535, schoolLanguagePairs 6511, schoolPairsInUncrawledDistricts 24, pairsRequired 803; languages counted in findings.json by verify-numbers.py -->

*Check of the counting code.* Fremont Unified publishes its own list of schools at 15 percent. All 20 schools on that list match my code exactly, with the same English-learner, FEP and enrollment counts, and my code lists no Fremont pair that Fremont's list lacks. <!-- src: docs/THRESHOLD-CHECK.md section 3 --> This tests one district, so it shows the arithmetic is right, not that CDE's inputs are.

**Step 2. Crawl (code only).** For each of the 966 districts, the crawler started at the home page and the sitemap, then followed links that looked relevant (words like "annual notice," "parent rights," "handbook," a language name, a year). It went three clicks deep for ordinary pages and five for a page that looked like a notice or translation page, up to 250 pages per district in the final run (60 in the first). Handbooks longer than 60 pages were re-read up to 400 pages for the notice text. About 80 sites that show a blank page until JavaScript runs got a second pass in a headless browser. <!-- src: docs/CRAWL.md "What is crawled", "Gap fixes", "Dec 18 additions" -->

*Ethics.* The crawler said who it was (`FairNoticeResearch/0.1 (student project)`), waited one second between requests to a site, logged in nowhere, filled in no forms, and **honored robots.txt**. When a site's robots.txt told robots to stay out of a file, I did not open it. I kept only the link text, file name and page address. 2,420 documents were left unopened for this reason. In an older comparison run (Dec 13, not the published data), ignoring robots.txt raised the districts with at least one Found pair from 451 to 527. I chose to honor it, and it is the main reason "Can't tell" is large. <!-- src: public-data/live/manifest.json summary.documentsNotOpenedForRobots 2420; docs/CRAWL.md "The robots.txt rule" table -->

**Step 3. The verdict (code decides).** The same rules apply to every pair:

- **Found:** a notice or handbook for that language and school year 2025-26 or 2026-27 is posted. 140 of the 227 rest on a file the crawler opened and read. 87 rest on a link only: the link's title names the language and year, but robots.txt or the host stopped the crawler from opening the file (for example a Google Drive file). I label those "listed, not opened." <!-- src: manifest.json summary foundOpened 140, foundLinkOnly 87 -->
- **Not found online:** the crawler found a current English notice on the district's site but none in this language, and a rule I call the gate says the site was read fully with nothing left unopened that could be a copy in that language. The gate was added after the first blind tests (Section 6.3). <!-- src: docs/CRAWL.md "The gate" -->
- **Can't tell:** anything else. Examples: no current notice in any language, a copy in the language that could not be dated, a file the crawler could not open, or a district whose site hit the page limit.

Each finding keeps the district, language, evidence links, year seen, how it was found and the date checked.

**Step 4. Where an AI label is used.** An AI model (Claude Haiku, run headless on a subscription, no paid API) suggested labels for documents where code could not settle the language, school year or kind. 745 of 5,052 documents carry an AI label: 598 for language only, 85 for language and school year, 62 for language and kind. The rules for using them:

- *Language.* Code checks the AI's language against the document's text. If they disagree, the answer is "Can't tell." The AI can only make a language answer less sure, never change it.
- *School year.* Used only when code found no year, and only if it is a real school year like 2026-27.
- *Kind.* Used only to promote a document code called "other" to an annual notice or a handbook holding it.
- Whether a text holds the parent-rights notice is decided by phrase rules, never by the AI.

<!-- src: public-data/live/notices.json aiUsed.fields counted by verify-numbers.py (745 = manifest.ai.labeled; 598 / 85 / 62); manifest summary.aiChangedKind 62, aiChangedSchoolYear 85; docs/RIGOR.md section 1 table -->

I re-ran the verdict rules with every AI label removed. **6 of 803 answers (0.7%) come out differently** (3 Found and 3 Not found online), and each is marked `aiDependent` in the data. <!-- src: public-data/live/manifest.json summary.aiDependent 6, aiDependentFound 3, aiDependentNotFoundOnline 3; findings.json aiDependent flags -->

**Step 5. PDF checks (code only).** Each PDF is opened and checked for: tagged (marked as tagged and has a structure tree), a real text layer, a language set, a title set, and page count. veraPDF checks the stricter PDF/UA-1 standard (ISO 14289-1). I also measured English reading level with the Flesch-Kincaid grade (`textstat` 0.7.13). <!-- src: docs/CRAWL.md "What the code decides", "Can a parent read it?" -->

# 5. Results

## 5.1 Verdicts

| Verdict | Pairs | Share of 803 |
|---|---|---|
| Found | 227 (140 opened, 87 link only) | 28.3% |
| Not found online | 20 | 2.5% |
| Can't tell | 556 | 69.2% |

<!-- src: public-data/live/findings.json (803 rows) counted by verify-numbers.py; manifest.json summary found 227, notFoundOnline 20, cantTell 556 -->

| Language group | Pairs | Found | Not found online | Can't tell | Found share |
|---|---|---|---|---|---|
| Spanish | 677 | 198 | 16 | 463 | 29.2% |
| 23 other languages | 126 | 29 | 4 | 93 | 23.0% |

<!-- src: manifest.json summary.byLanguage.*, foundRateSpanishPercent 29.2, foundRateNonSpanishPercent 23.0; recounted from findings.json -->

I read these with the validation in mind. The 227 is a floor for notices posted on sites the crawler could read, not a ceiling. The 20 are places worth asking about, not gaps. The 556 are unknown, and the checkers found a notice posted in half of a small group of earlier "Can't tell" pairs (5 of 10, Section 6.1), so I cannot say how many of the 556 are posted, only that the number is not zero. The near-equal Found shares for Spanish and the other languages are not evidence that districts treat languages alike: both blind tests were mostly Spanish, and for the other languages "Can't tell" hides more than it shows.

The verdict also moved as I fixed the crawler. This is part of the result, not a footnote:

| Version | Found | Not found online | Can't tell |
|---|---|---|---|
| First publish (Dec 15) | 158 | 82 | 563 |
| After four crawler gap fixes (Dec 17) | 195 | 75 | 533 |
| After the "Not found online" fixes and the gate (Dec 18, published) | 227 | 20 | 556 |

<!-- src: docs/ACCURACY.md "After fixing the gaps" table (158/82/563 before, 195/75/533 after review fixes) and "After the 'Not found online' fixes" table (195/75/533 -> 227/20/556); bench/rescore-dec17-fresh.json statewide -->

Of the 75 earlier "Not found online" pairs, 12 became Found, 43 became Can't tell and 20 stayed. 20 earlier "Can't tell" pairs became Found, and no earlier Found was lost. <!-- src: docs/ACCURACY.md, "Statewide (803 school-language pairs)" paragraph --> The drop from 75 to 20 trades coverage for precision.

## 5.2 PDF accessibility

A parent who uses a screen reader can only use a notice if the PDF is built for it.

| Check | Result |
|---|---|
| PDFs opened and checked, all kinds | 2,179 |
| ...marked as tagged | 1,543 (70.8%) |
| Annual-notice PDFs | 504 |
| ...with real text | 458 (90.9%) |
| ...tagged | 323 (64.1%) |
| ...with a title set | 257 (51.0%) |
| ...with a language set | 294 (58.3%) |
| ...passing all three of tagged, title and language | 160 (31.7%) |
| Annual-notice PDFs tested against PDF/UA-1 | 455 |
| ...passing | 1 |
| All PDFs tested against PDF/UA-1 | 1,954, of which 6 passed |

<!-- src: manifest.json summary pdfsChecked 2179, pdfsTagged 1543, pdfsTaggedPercent 70.8, heroPdfsChecked 504, heroPdfsTagged 323, heroPdfsTitled 257, heroPdfsLangSet 294, heroPdfsThreeChecks 160, heroPdfUaTested 455, heroPdfUaPassed 1, pdfUaChecked 1954, pdfUaPass 6; "with real text" 458 and the percentages recomputed from notices.json by verify-numbers.py -->

The PDF check can only describe PDFs the crawler opened. 513 annual-notice documents were skipped because of robots.txt, and many notices are web pages or Google Docs, which this check does not cover. <!-- src: manifest.json summary.heroSkippedRobots 513 -->

PDF/UA is a very high bar, and a count of failed rules is not an accessibility score. A file can fail many rules and still be usable, and one can pass the rules and still have a bad reading order. veraPDF cannot judge whether alternate text means anything or whether reading order is sensible. That is why the three plain checks lead here and PDF/UA is a second view. A researcher in accessibility pointed me to [2] as background on this question. I list it for readers and draw no specific claim from it. The most common PDF/UA-1 failures across the 455 annual-notice PDFs were content not marked as an artifact or tagged (310 PDFs), no PDF/UA identifier in the metadata (307), links with no description (298), annotations without alternate text (297), and a viewer setting that shows the title (258). <!-- src: manifest.json summary.pdfUaTopRule1Pdfs..pdfUaTopRule5Pdfs; rule names in public-data/live/pdfua-rules.json -->

## 5.3 Reading level

Of 279 English annual notices where I could measure reading level, the median Flesch-Kincaid grade is 15.3, and 99.3% are above grade 8. <!-- src: manifest.json summary readabilityEnglishMeasured 279, readabilityMedianGrade 15.3, readabilityAbove8thGradePercent 99.3; recomputed from notices.json by verify-numbers.py --> The formula is built for ordinary prose. Legal text with long words and lists with no full stops push the grade up, and it measures the whole file, which for a handbook includes forms. I read it as "much harder than a typical parent letter," not as an exact grade. In a hand check of five English notices, the formula and my own rough syllable counter agreed on direction in all five and differed by 0.5 to 4 grades. <!-- src: docs/CRAWL.md "Hand check" -->

# 6. Validation

I wanted to know how often a verdict is right, how stable the AI labels are, and whether they change any answer. I computed every range as a 95 percent Wilson score interval.

## 6.1 Blind test 1 (Dec 14): 80 pairs

I drew 80 pairs at random before checking anything (seed 20261214) and wrote them to a file that I never edited. I oversampled the verdict that makes the strongest claim: 40 "Not found online," 30 "Found," 10 "Can't tell." Each pair was checked by two separate AI agents (Claude Sonnet) that were never told my verdict and could not see each other's answers. A third broke the 2 ties. They answered one question: is a 2025-26 or 2026-27 parent-rights notice, or a handbook holding it, posted online in this language? They browsed through one polite helper written separately from the crawler (robots.txt honored, one page per second, at most 15 page loads per pair). **There is no human checker.** <!-- src: docs/ACCURACY.md "What I tested", "How the checking was done"; bench/sample-seed.json; bench/results.json agreement: pairsWithBoth 80, agreed 78, thirdVoteNeeded 2 -->

| I said | Pairs | Checkers: posted | Checkers: not posted | Could not check |
|---|---|---|---|---|
| Found | 30 | 27 | 0 | 3 |
| Not found online | 40 | 9 | 28 | 3 |
| Can't tell | 10 | 5 | 3 | 2 |

<!-- src: bench/results.json table -->

- **Found** was right in 27 of 27 settled pairs (100%; 95% range 87.5% to 100%).
- **Not found online** was right in 28 of 37 settled pairs (75.7%; 59.9% to 86.6%). 9 of 37 (24.3%; 13.4% to 40.1%) were wrong.
- **Can't tell** hid a posted notice in 5 of 10 pairs.

<!-- src: ranges computed by verify-numbers.py (Wilson 27/27, 28/37, 9/37) and printed in docs/ACCURACY.md -->

Six of the nine wrong "Not found online" answers rested on a file title the checkers could not open (listed-only); three were opened and read. The causes were mostly handbooks instead of stand-alone notices, Google Drive or other off-site files, and translations listed under the English notice. <!-- src: docs/ACCURACY.md "Every 'Not found online' miss" -->

## 6.2 Fixing the crawler, and why that re-run is not a test

The nine misses showed four crawler gaps: translation links, handbook pages, Google Drive listings, and the year in a page heading. I fixed all four and re-crawled. Re-scoring the same 80 pairs against the checkers' saved answers gave 5 wrong "Not found online" of 33 settled. **That is not a fair test**, because the 80 pairs found the gaps. It is an upper bound. <!-- src: docs/ACCURACY.md "After fixing the gaps (Dec 17)"; bench/rescore.py -->

## 6.3 Blind test 2 (Dec 17): 79 pairs the fixes never saw

I drew a new sample (seed 20261217), committed it before checking, and left out the first 80 pairs. It has 79 pairs, not 80, because too few were left to fill every group: 39 "Not found online," 20 "Found, opened," 20 "Found, link only." The method was the same: two blind Sonnet checkers, a third on disagreement (needed for 3 pairs), scored once with `bench/score_dec17.py`. One batch of 18 answers was discarded and re-run before scoring because the helper rejected the new pair ids; the fix is one line. <!-- src: bench/sample-dec17.json; bench/results-dec17.json agreement: pairsWithBoth 79, aAndBAgreed 76, thirdCheckerNeeded 3; docs/ACCURACY.md "Fresh blind test (Dec 17)", "Disclosed incident" -->

| I said | Pairs | Right | Wrong | Could not settle | Right of settled | 95% range |
|---|---|---|---|---|---|---|
| Found, opened | 20 | 16 | 1 | 3 | 94.1% (16 of 17) | 73.0% to 99.0% |
| Found, link only | 20 | 19 | 0 | 1 | 100% (19 of 19) | 83.2% to 100% |
| Found, both | 40 | 35 | 1 | 4 | 97.2% (35 of 36) | 85.8% to 99.5% |
| Not found online | 39 | 21 | 10 | 8 | 67.7% (21 of 31) | 50.1% to 81.4% |

<!-- src: bench/results-dec17.json groups -->

- **Found held up.** The one wrong "Found" was a district whose two "annual notices" were really the yearly student insurance letter.
- **Not found online did not.** 10 of 31 settled pairs (32.3%; 18.6% to 49.9%) were in fact posted by the checkers' reading. If the 8 unsettled pairs count as not right, 53.8% were right.
- **The test is almost all Spanish.** After the first 80 pairs were removed, no non-Spanish "Not found online" pair and no non-Spanish "Found, opened" pair was left to draw. So this test says nothing about other languages for those two labels. Only 14 of the 79 pairs are not Spanish, and all 14 are "Found, link only."
- **Strictness.** In 2 of the 10 wrong pairs the checkers read Spanish notice text themselves. In the other 8 they relied on a file title, a handbook cover or contents, or a Spanish half they did not reach. A stricter reading would count fewer than 10 as wrong. I did not re-score.

<!-- src: docs/ACCURACY.md "Results (settled = ...)", "Every miss, with the reason" -->

I traced the causes of these misses and of the five still wrong in the first sample (`bench/notfound-causes.md`): Spanish titles missing from the link filter, a broken link address, a handbook whose notice heading was only known in English, a bilingual file exported as English only, a page the crawler never reached, a Spanish tag lost from the link text, Google Drive files blocked by robots.txt, a notice page with almost no text, and an Arabic-script mix-up in the language detector. I fixed what a rule could fix and added the gate for the rest: the verdict becomes "Can't tell" when the crawler hit its page limit, could not open a notice page, or left a file unopened that might be a copy in that language.

## 6.4 After those fixes, scored on the same two samples

I re-scored both samples against the checkers' saved answers. I ran no new checkers. The fixes were written from these same misses, so these figures are an upper bound. <!-- src: bench/rescore-dec17.json, bench/rescore-dec17-fresh.json; docs/ACCURACY.md "After the 'Not found online' fixes and the new gate" -->

| Sample | Verdict now | Right | Wrong | Could not settle |
|---|---|---|---|---|
| First (80 pairs) | Found | 34 | 1 | 3 |
| First (80 pairs) | Not found online | 11 | 0 | 1 |
| Fresh (79 pairs) | Found | 41 | 1 | 7 |
| Fresh (79 pairs) | Not found online | 7 | 1 | 0 |

Pooled over both samples, 1 of 19 settled "Not found online" pairs is wrong. The wrong one is Los Angeles County Office of Education in Spanish: the Spanish PDF sits on a page that draws its list with JavaScript, which the plain crawler cannot see. Two "Found" pairs are wrong across the samples (an insurance letter read as the notice, and a link to a file behind a bot check that the checkers found nothing behind). The "Not found online" number is a 19-pair figure from samples used to write the fixes. It does not support "100 percent precise." <!-- src: docs/ACCURACY.md "One wrong Not found online on the fresh sample", "Two wrong Found on the samples"; bench/rescore-dec17.json table; bench/rescore-dec17-fresh.json summary --> The cost is coverage: "Can't tell" rose to 556 pairs. I also tightened one rule (a file counts as a second-language copy when 30 percent or more of its text is in that language) after seeing a wrong Found in a 215-page bilingual file, so the fresh-sample Found figure is not independent of that choice. <!-- src: docs/ACCURACY.md "A near miss I tightened"; docs/CRAWL.md "Review fixes", "Not found online precision" -->

The 20 published "Not found online" pairs were not all reviewed by anyone. I looked at the ones that were new in the last crawl. <!-- src: docs/ACCURACY.md "Not checked by anyone" -->

## 6.5 A second reader on 1,000 AI labels

Because the first AI's labels could be wrong, a second AI re-read a sample. The frame is the 1,346 documents the first AI labeled that I had a saved copy of and that robots.txt did not block. I drew 1,000 at random, stratified by language (each of 21 languages got up to 5 documents first, the rest filled at random; seed 20261219). A separate Claude Sonnet reader, blind to the first AI's answers and given the same inputs and different instructions, labeled each document. 701 of the 1,000 readings come from an earlier 900-document run; the rest were read later. <!-- src: public-data/live/rigor.json howDrawn, frame 1346, n 1000, seed 20261219, secondReader -->

| Field | All 1,000: agree | 95% range | Cohen's kappa | Where both gave an answer |
|---|---|---|---|---|
| Language | 755 (75.5%) | 72.7% to 78.1% | 0.614 | 613 of 617 (99.4%; 98.3% to 99.7%), kappa 0.986 |
| School year | 931 (93.1%) | 91.4% to 94.5% | 0.814 | 178 of 181 (98.3%; 95.2% to 99.4%), kappa 0.978 |
| Kind of document | 696 (69.6%) | 66.7% to 72.4% | 0.513 | same as all |
| Holds the parent-rights notice | 844 (84.4%) | 82.0% to 86.5% | 0.467 | same as all |

<!-- src: public-data/live/rigor.json fields.language, fields.schoolYear, fields.kindOfDocument, fields.holdsParentRightsNotice -->

On language and school year, most disagreement is one reader saying "can't tell" where the other named a value; when both name one, they almost always agree. **On the kind of document they agree much less**, and less still for the 517 documents that appear in the published data (291, or 56.3%; 52.0% to 60.5%; kappa 0.423). The usual pattern: the first AI calls a file a handbook or annual notice because of a word in its title, and the second reader calls it "other." Examples from the disagreement list include a board governance handbook, a pesticide notice and an English learner master plan. The kind label is the weak spot, and it is the one that moves answers. <!-- src: public-data/live/rigor.json publishedDocuments.kindOfDocument; docs/RIGOR.md section 3 -->

I also checked both readers against the document's text where the text itself names a language or school year. For language (563 documents) the first AI matched the text in 538 (95.6%; 93.5% to 97.0%) and the second reader in 525 (93.3%; 90.9% to 95.0%). For school year (184 documents) they matched in 163 (88.6%; 83.2% to 92.4%) and 172 (93.5%; 88.9% to 96.2%). <!-- src: public-data/live/rigor.json textChecks -->

The pooled percentages describe this sample, not every labeled document, because the sample gives rare languages extra weight. Across the earlier 900 random documents, 43 percent had less than 50 characters of text, so both readers saw only the link text, file name and page address. <!-- src: docs/RIGOR.md section 2; public-data/live/rigor.json limits -->

## 6.6 Swap test: do the AI labels change any answer?

I re-ran the real export and publish code twice into a temporary folder: once with the first AI's labels and once with the second reader's labels in their place, for the 934 documents the second reader had read at that time (900 random plus 34 other documents whose label changed a published value). **796 of 803 answers (99.1%; 98.2% to 99.6%) stayed the same.** Seven changed: six moved from "Not found online" to "Can't tell" and one from "Can't tell" to "Not found online." Three of the seven are among the six marked AI-dependent and four are not marked, so the marks do not catch every answer the second reader would move. No "Found" answer changed. I have not changed any published answer because of this test. <!-- src: bench/rigor/swap.json changed 7, changedMoves, aiDependent 6, aiDependentKept 3, pairsChanged (4 with aiDependent false); docs/RIGOR.md section 3 "Swap test" -->

**A mismatch I could not resolve.** `docs/RIGOR.md` says the first-AI run of this test reproduced all 803 published answers exactly. The saved result file from the later re-run says `baseMatchesPublished: 756` of 803. I do not know whether the two differ because the data were republished after the first run, or because the re-run's base did not match. Until I re-run it, I only claim what the second-reader comparison itself shows: the 7 changes above are measured against the re-run's own base. <!-- src: docs/RIGOR.md line "this reproduced all 803 published answers exactly" vs bench/rigor/swap.json baseMatchesPublished 756 -->

# 7. Limits

- **The checkers are AI, and so is the second reader.** Two Claude models can share blind spots. Agreement between them shows the labels are stable, not that they are right. **No trained human coder has checked any label or verdict.**
- **"Not found online" means my crawler did not find it.** It is not a finding about the district. In a fresh test about 1 in 3 settled pairs were posted; after the fixes the same samples show 1 wrong of 19, but only because I used them to write the fixes.
- **The blind tests describe earlier versions of the crawler.** The published 227 / 20 / 556 are scored only on samples used to build it. A new blind sample is the next test.
- **Both samples are mostly Spanish,** and all of the fresh sample's "Not found online" and "Found, opened" pairs are Spanish. Sample sizes are small and the ranges wide.
- **Robots.txt.** I honored it. 2,420 documents were left unopened, and that choice is one reason "Can't tell" is the biggest group. I did not measure how much of the 556 it explains.
- **Link-only Found (87 of 227).** A title names the language and year, but nobody opened the file. A title can be wrong; one such pair is wrong in the samples.
- **Who owes what is approximate.** The 15 percent uses one year's Census Day enrollment. School boundaries and transfers make exact counts hard. CDE counts home language, and a district may count differently. The published data keep 336 school-language rows at schools under 50 students, flagged. <!-- src: language-needs.json rows with enrollment < 50, counted by verify-numbers.py (336 within the 692 crawled districts; docs/THRESHOLD-CHECK.md gives 344 statewide) -->
- **Where a notice may hide.** A notice may be in a handbook, a calendar, or only on school sites. I read district sites, not each school's site.
- **What the crawler cannot see.** Pages that draw their lists with JavaScript (a plain-HTTP crawl misses them), sites that need a login, search box or click-through form, and 43 districts without a verified website. 21 districts that owe a language were not crawled. <!-- src: docs/CRAWL.md "Known gaps" -->
- **PDF checks cover only PDFs the crawler could open,** and PDF/UA tests cannot judge reading order or the quality of alternate text.
- **Older notes in the repository quote earlier numbers.** The marks and counts in this paper come from the final published files. Some older notes in the repository (for example the first version of `docs/RIGOR.md`) quote earlier counts, such as 13 AI-dependent answers instead of 6.
- **A snapshot.** The data cover Dec 12 to Dec 18, 2026. Districts change their sites constantly.

# 8. Discussion

What I can stand behind: the arithmetic of who owes what (one district fully checked), the fact that most districts' posted notices are hard for a screen reader to use, and a "Found" verdict that was right in 35 of 36 settled pairs in a fresh sample. What I cannot: any claim that a district has no translated notice, any claim about how districts treat languages other than Spanish, and any claim that these notices are the only way families get the information.

Two choices cost the most coverage and I would make them again. Honoring robots.txt costs a lot of "Can't tell" but keeps the project to what the sites allow. The gate trades 55 "Not found online" pairs for "Can't tell" or Found, because a wrong "Not found online" is the claim most likely to be unfair to a district. The cost of those choices is that this method, as it stands, is better at showing where notices are than at showing where they are not.

On accessibility, the plain checks show about two in three annual-notice PDFs are tagged but only about one in three has a tag, a title and a language set together, and 1 of 455 passes PDF/UA-1. A tag is not the same as readable order, so none of these numbers says a screen-reader user can read the notice. Reading level is a separate barrier: the median English notice scores above grade 15.

# 9. Open questions a researcher could help with

1. **How accurate are the labels against trained human coders?** Two people coding the same random 200 documents from the already-drawn samples, with a written codebook and blind to both AIs, would give person-to-person agreement and each AI's agreement with them. This is the largest gap in the paper.
2. **Does a notice inside a handbook count as "posted"?** I counted it. A reader of the law might want a stand-alone, findable file. How should a future version define "posted online" for a family?
3. **What do school sites hold?** Crawling school websites, not only district sites, may change the picture. Does it?
4. **How do districts actually send the notice?** Interviews with district English learner staff, or a records request, could show how many send translated notices by mail or at registration, and how that relates to what is online.
5. **Does posting change over time?** A repeat crawl each August would show whether posting improves after CDE sends its yearly list of schools and languages.
6. **What would a fair test of "Not found online" look like?** A new sample stratified by language and site type, so non-Spanish and handbook-style pairs are not drawn out, scored on the final crawler.
7. **What should count as "readable" for a screen reader user?** Which few PDF features best predict whether a person can read a notice, and how should they be tested with real users?
8. **Is the 15 percent measured fairly?** CDE's home-language counts, transfers and school boundaries all move the line. How much of the 803 is sensitive to them?

# 10. What experts told me

I sent my results to researchers and practitioners. Replies were informal emails. They are not reviews, and nobody endorsed the numbers in this paper. I name one person, who gave written permission to be quoted. The others are described by role only.

**Royce Kimmons, PhD, Department Chair of Educational Leadership and Foundations at Brigham Young University,** wrote on December 17: "Great work... interesting and important." He said some checks are reliable (reading level, whether alt text exists) and others are subjective, and advised me to run random-subset checks of anything an AI decides, up to about 1,000 points, and to be humble in reporting AI results. **I changed the project in response:** the site now separates what code measured from what an AI decided, and the 1,000-label second reader in Section 6.5 follows his suggestion. <!-- src: docs/FEEDBACK.md row 1 (quote permission YES, Dec 17, in writing) -->

**A professor of information studies who researches accessibility** told me that PDF/UA is a very high bar and that I should pick a few key PDF features. I now lead with three plain checks and show PDF/UA second. **A university professor of education who studies English learners** found the research question and methods clear, confirmed that English learners and fluent former learners both count toward the 15 percent, and noted that school boundaries and transfers make exact counts hard; I added boundaries as a limit. **The head of a PDF standards organization** said the worst real-world failures are missing real text, reading order, structure, tables, alternate text, forms and links, that veraPDF cannot check most of those, and that a failure count is not an accessibility score; I stopped using the failure count as a score. **A policy researcher at a research institute on immigration and education** said the notice may be inside a handbook or calendar, or only on school sites, and suggested asking a district's English learner director and county or CDE monitoring staff; that is why Section 9 lists school sites and interviews. <!-- src: docs/FEEDBACK.md rows 2-5; quote permission NO or ASKED, so role-only paraphrase and no quotes -->

# 11. Data and code availability

All code, benchmarks and published data are in the public repository `github.com/Vedu-2011/fair-notice`, which is public as of the Ryze Devpost text (`docs/DEVPOST-RYZE-FINAL.md`, Dec 18). The site `fair-notice.vercel.app` offers the data files for download. Paths below are relative to the repository root.

- Published results: `public-data/live/` (`manifest.json`, `findings.json`, `districts.json`, `schools.json`, `language-needs.json`, `notices.json`, `pdfua-rules.json`, `rigor.json`).
- Every number in this paper: `python3 docs/paper/build/verify-numbers.py` recomputes the counts from those files and prints them.
- Blind test 1: `bench/sample-seed.json`, `bench/results.json`, `bench/score.py`, `bench/CHECKER-INSTRUCTIONS.md`.
- Blind test 2: `bench/sample-dec17.json`, `bench/results-dec17.json`, `bench/score_dec17.py`. Re-scores: `bench/rescore-dec17.json`, `bench/rescore-dec17-fresh.json`.
- Second reader and swap test: `bench/rigor/` (`results.json`, `swap.json`, `swap_check.py`, `READER-INSTRUCTIONS.md`) and `docs/RIGOR.md`.
- Method notes: `docs/ACCURACY.md`, `docs/CRAWL.md`, `docs/DATA-DICTIONARY.md`, `docs/THRESHOLD-CHECK.md`.

The data come from CDE files and districts' own public websites, and may be reused with credit. They hold no PDF text, staff names, emails or phone numbers. The CDE source files are not in the repository because CDE's download page blocks scripts. I am happy to share the crawl cache and the raw checker answers with a researcher who wants to repeat or extend this work.

# 12. Disclosure of AI use

An AI model, Claude, helped me write the code and the first drafts of the documents behind this paper. An AI model (Claude Haiku) made 745 of the document labels described in Section 4, and AI models (Claude Sonnet) acted as the blind checkers and the second reader. I wrote the research questions, chose the samples and rules, and read the results. The code, not an AI, decides each verdict.

# References

[1] California State Auditor. *California Public Schools: Compliance With Translation Requirements Is High for Spanish but Significantly Lower for Some Other Languages.* Report 2005-137, October 2006. https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf

[2] Lazar, J., Churchill, E. F., Grossman, T., van der Veer, G., Palanque, P., Morris, J. S., and Mankoff, J. Making the field of computing more inclusive. *Communications of the ACM* 60(3), 50-59, 2017. https://doi.org/10.1145/2993420

California Education Code sections 48980 and 48985. California Code of Regulations, title 5, section 11316.
