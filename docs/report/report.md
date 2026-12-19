---
title: "Are California parent-rights notices posted in the languages the law requires? A statewide check of 966 district websites"
author: "Vedhanth Mellamputi, Irvington High School"
date: "December 18, 2026"
lang: en-US
subject: "Fair Notice: a statewide check of California Education Code 48985 against district websites"
keywords: "California Education Code 48985, language access, parent notices, English learners, PDF accessibility, screen readers"
---

# Abstract

California Education Code 48985 says that when 15 percent or more of a school's students speak one language other than English, notices sent to their parents must also be written in that language. Using the California Department of Education's (CDE) 2025-26 files, I worked out which of 713 districts owe which languages. I then crawled the websites of 966 districts, looking for each district's yearly Annual Notification of Parent Rights (Education Code 48980) in each language it owes. Across 803 district-language pairs, I found a current notice online for 195 (24.3%), did not find one for 75 (9.3%), and could not tell for 533 (66.4%). I also opened the PDFs: 284 of the 455 annual-notice PDFs I opened are tagged for screen readers, and 1 of 455 passed the full PDF/UA-1 test.

I checked my own answers with two blind tests by AI checkers. "Found" held up (35 of 36 settled pairs were right in a fresh test). "Not found online" did not: in the fresh test, 10 of 31 settled pairs were in fact posted. So that verdict means only that my crawler did not find the notice. No trained person has coded any of this work yet, and no verdict here says a district broke the law. This report is a short account of method and limits, written so a researcher can decide whether to build on it.

# 1. Background

**The duty.** Education Code section 48985(a) says that if 15 percent or more of the pupils enrolled in a public school speak a single primary language other than English, all notices, reports, statements or records sent to the parent or guardian must also be written in that language. Section 48985(c) says CDE tells each district, by August 1 each year, which of its schools and languages need translation, using census data. The 15 percent is measured on all students who speak the language at home, whether they are classified as English learners or as fluent in English. The State Auditor explained this in a 2006 report (report 2005-137), which told districts to add the students who are not fluent in English and the students who are fluent, and divide by the school's enrollment [1].

**The regulation.** Title 5 of the California Code of Regulations, section 11316, says that notices and other communications to parents "required or permitted by these regulations" must be provided in English and in the parents' primary language "to the extent required under Education Code section 48985." It sits in the chapter on multilingual and English learner education, so it covers notices under those regulations and points back to section 48985. I treat it as the same rule for English learner notices, not as a second source of the duty for the annual notice.

**The notice I looked for.** Section 48980 requires each district to notify parents at the start of the school term of their rights and responsibilities. The text of section 48980 does not mention translation. The translation duty reaches this notice through section 48985(a), because it is a notice sent to parents. Many districts publish the notice as a stand-alone file; others place it inside a parent or student handbook. I counted both.

**Why look.** The State Auditor surveyed schools in 2006 and found Spanish translations for 4,136 of 4,534 notices (91 percent), but Mandarin and Hmong translations for only 54 percent and 48 percent of the notices asked about [1]. That was a survey of schools that answered, in 2006. I could not find a statewide check from the parent's side, meaning what a family can find on the district's own website today. This report is a first attempt at one.

**What this report does not claim.** Posting a notice online is not the only way a district can send it. A district can mail it, send it home, or give it out at registration. So nothing below is a finding that a district broke the law.

# 2. Data

All counts here were read from the published data files of the project (`public-data/live/manifest.json`, `findings.json`, `rigor.json`) and the benchmark files under `bench/`. Section 10 lists where they are.

| Source | What I used it for | Year |
|---|---|---|
| CDE Census Day enrollment (`cdenroll2526.txt`) | Total students per school | 2025-26 |
| CDE English learners by school and language (`elsch25.txt`) | Students who are English learners, by language | 2025-26 |
| CDE fluent English proficient (FEP) students by school and language (`fepsch25.txt`) | Fluent former learners, by language | 2025-26 |
| NCES district list and my crawl's district table | District names, websites, enrollment | 2024-25 |
| Districts' own websites | Notices and handbooks | read Dec 12 to Dec 17, 2026 |

CDE's data page sits behind a bot check, so I downloaded the three CDE files by hand in a browser and did not script that step. As a check on the year, I summed the English learner file by school and compared it with the English learner rows inside the 2025-26 enrollment file. All 9,923 schools matched exactly (925,907 English learners statewide).

# 3. Method

**Step 1: who owes what (code only).** For each school and each non-English language, I added English learners and FEP students in that language and divided by Census Day enrollment. A school owes the language at 15 percent or more. A district owes a language when at least one of its schools does. I merged some CDE labels into one written language (for example Mandarin and Cantonese into Chinese). The result: 713 districts owe at least one language statewide. I crawled 692 of them; 21 were not crawled, which leaves out 24 school-language pairs. In those 692 districts there are 6,511 school-language pairs and **803 district-language pairs**. Spanish is 677 of the 803 pairs (167 Found, 54 Not found online, 456 Can't tell). I checked the counting code against a table that Fremont Unified publishes itself: all 20 of its schools on that list matched the code's counts exactly.

**Step 2: crawl (code only).** For each of 966 districts with a verified website, the crawler started at the home page and the sitemap, then followed links that looked relevant (words like "annual notice," "parent rights," "handbook," a language name, a year), up to three clicks deep and 60 pages per district. Long handbooks were re-read up to 400 pages for the notice text. The crawler honored robots.txt, waited one second between requests to a site, and identified itself with a name and as a student project. Where robots.txt asked robots to stay out, I did not open the file. The crawler kept only the link text, file name and page address. That left 2,052 documents unopened for this reason.

**Step 3: the verdict (code decides).** For each pair, code applies the same rules to every district:

- **Found:** a notice or handbook for that language and school year 2025-26 or 2026-27 is posted. 113 of the 195 Found pairs rest on a file I opened and read. The other 82 rest on a link only: the link's title names the language and year, but I could not open the file (for example a Google Drive file blocked by robots.txt). I label these "listed, not opened."
- **Not found online:** I found a current English notice on the district's site but none in this language.
- **Can't tell:** my crawler found no current notice in any language, or found a copy in the language that was not clearly current, or could not read its language.

**Step 4: where an AI label is used.** Claude Haiku (run headless, no paid API) suggested labels for 707 documents where code could not settle the document's language, kind or school year. Code checks the language label against the text. For the kind of document (62 documents) and the school year (81 documents), the AI's answer is used only where code found nothing. I re-ran the verdict rules with every AI label removed. **13 of 803 answers (1.6%) come out differently without an AI label** (4 Found, 8 Not found online, 1 Can't tell); each is marked in the data.

**Step 5: PDF checks (code only).** Each PDF is opened and checked for: tagged (marked as tagged and has a structure tree), a real text layer, a language set, a title set, and the page count. I also ran veraPDF against the PDF/UA-1 standard (ISO 14289-1), which is a much stricter test. I measured the reading level of English notices with a standard readability formula.

# 4. Validation

I wanted to know three things: how often a verdict is right, how stable the AI labels are, and whether the AI labels change any answer. The first used two blind tests; the other two used a second AI reader and a swap test. I computed every range here as a 95 percent Wilson score interval.

## 4.1 Blind test 1 (December 14): 80 pairs

I drew 80 pairs at random before checking anything (seed 20261214) and wrote them to a file. I over-sampled the claim that matters most: 40 "Not found online," 30 "Found," 10 "Can't tell." Each pair was checked by two separate AI agents (Claude Sonnet), which were never shown my verdict and could not see each other's answers. They answered one question: is a 2025-26 or 2026-27 parent-rights notice (or a handbook that holds it) posted online in this language? They browsed through one polite helper written separately from the crawler (robots.txt honored, one page per second, at most 15 page loads per pair). A third checker broke the 2 ties out of 80. **There is no human checker.**

| I said | Pairs | Checkers: posted | Checkers: not posted | Could not check |
|---|---|---|---|---|
| Found | 30 | 27 | 0 | 3 |
| Not found online | 40 | 9 | 28 | 3 |
| Can't tell | 10 | 5 | 3 | 2 |

- **Found** was right in 27 of 27 settled pairs (100%; 95% range 87.5% to 100%).
- **Not found online** was right in 28 of 37 settled pairs (75.7%; 59.9% to 86.6%). 9 of 37 (24.3%; 13.4% to 40.1%) were wrong.
- **Can't tell** hid a posted notice in 5 of 10 pairs.

Six of the nine wrong "Not found online" answers rested on a file title that checkers could not open; three were opened and read. Most were handbooks rather than stand-alone notices, Google Drive or other off-site files, or translations listed under the English notice. I used these misses to fix four gaps in the crawler (translation links, handbook pages, Google Drive listings, and the year in a page heading) and re-ran it. **That re-run is not a fair test,** because the same 80 pairs found the gaps. It is an upper bound only: "Not found online" was then wrong in 5 of 33 settled pairs.

## 4.2 Blind test 2 (December 17): 79 pairs the fixes never saw

I drew a fresh sample after the fixes (seed 20261217), committed it before checking, and left out the first 80 pairs. It has 79 pairs, not 80, because there were not enough left to fill every group. The groups were 39 "Not found online," 20 "Found, opened," and 20 "Found, link only." Method as before: two blind Sonnet checkers, a third on disagreement (needed for 3 pairs), scored once.

| I said | Pairs | Right | Wrong | Could not settle | Right of settled | 95% range |
|---|---|---|---|---|---|---|
| Found, opened | 20 | 16 | 1 | 3 | 94.1% (16 of 17) | 73.0% to 99.0% |
| Found, link only | 20 | 19 | 0 | 1 | 100% (19 of 19) | 83.2% to 100% |
| Found, both | 40 | 35 | 1 | 4 | 97.2% (35 of 36) | 85.8% to 99.5% |
| Not found online | 39 | 21 | 10 | 8 | 67.7% (21 of 31) | 50.1% to 81.4% |

- **Found is holding up.** The one wrong "Found" was a district whose two "annual notices" were really the yearly student insurance letter.
- **Not found online is not.** 10 of 31 settled pairs (32.3%; 18.6% to 49.9%) were in fact posted by the checkers' reading. If I count the 8 unsettled pairs as not right, 53.8% (38.6% to 68.4%) were right.
- **The test is almost all Spanish.** After the first 80 were removed, no non-Spanish "Not found online" pair and no non-Spanish "Found, opened" pair was left to draw. So this test says nothing about other languages for those two labels. Only 14 of the 79 pairs are not Spanish, and all 14 are "Found, link only."
- **Strictness.** Only 2 of the 10 wrong pairs are cases where checkers read Spanish notice text themselves. The other 8 rest on a file title, a handbook cover, or a Spanish half they did not reach. A stricter reading would count fewer than 10 as wrong. I did not re-score, so the 10 stands.

## 4.3 A second reader on 1,000 AI labels

For the same reason that Haiku's labels could be wrong, I had a second AI re-read a sample of them. The frame is the 1,346 documents Haiku labeled that I had a saved copy of and that robots.txt did not block. I drew 1,000 at random, stratified by language (every one of 21 languages got up to 5 documents first, the rest filled at random; seed 20261219). A separate Claude Sonnet reader, blind to Haiku's answers and given the same inputs and different instructions, labeled each document. I compared its answers to Haiku's. 701 of the 1,000 readings came from an earlier 900-document run with the same instructions.

| Field | All 1,000: agree | 95% range | Cohen's kappa | When both gave an answer |
|---|---|---|---|---|
| Language | 755 (75.5%) | 72.7% to 78.1% | 0.614 | 613 of 617 (99.4%; 98.3% to 99.7%), kappa 0.986 |
| School year | 931 (93.1%) | 91.4% to 94.5% | 0.814 | 178 of 181 (98.3%; 95.2% to 99.4%), kappa 0.978 |
| Kind of document | 696 (69.6%) | 66.7% to 72.4% | 0.513 | same as all |
| Holds the parent-rights notice | 844 (84.4%) | 82.0% to 86.5% | 0.467 | same as all |

On language and year, most of the disagreement is one reader saying "can't tell" where the other named a value. When both name one, they almost always agree. **On the kind of document they agree much less**, and less still for the 517 documents that appear in the published data (56.3%; 52.0% to 60.5%; kappa 0.423). The usual pattern: Haiku calls a file a handbook or an annual notice because of a word in its title, and the second reader calls it "other." The pooled percentages describe this sample, not every labeled document, because the sample over-weights rare languages.

I also checked both readers against the document text itself where the text names a language or year. For language (563 documents), Haiku matched the text in 538 (95.6%; 93.5% to 97.0%) and the second reader in 525 (93.3%; 90.9% to 95.0%). For school year (184 documents), Haiku matched in 163 (88.6%; 83.2% to 92.4%) and the second reader in 172 (93.5%; 88.9% to 96.2%).

## 4.4 Swap test: do the AI labels change any answer?

I re-ran the real export code twice. First with Haiku's labels, which reproduced all 803 published answers exactly. Then with the second reader's labels in Haiku's place, for the 934 documents the second reader had read at that time (an earlier 900 random documents plus the 34 other documents whose label changed a published value). **796 of 803 answers (99.1%; 98.2% to 99.6%) stayed the same.** The 7 that changed were all among the 13 marked AI-dependent. No "Found" answer changed. Six moved from "Not found online" to "Can't tell," because the second reader could not confirm the year or kind of the district's current English notice, and one moved from "Can't tell" to "Not found online." I have not changed any published answer because of this test. I did not re-run the swap on the 1,000-document sample.

# 5. Results

| Verdict | Pairs | Share of 803 |
|---|---|---|
| Found | 195 (113 opened, 82 link only) | 24.3% |
| Not found online | 75 | 9.3% |
| Can't tell | 533 | 66.4% |

Of 966 districts crawled, 244 had a current notice I could identify. Spanish and the other languages look alike: I found a current notice for 24.7 percent of Spanish pairs and 22.2 percent of the pairs in other languages. That near-equality is not evidence that districts treat languages equally. Most of the 533 "Can't tell" pairs are Spanish (456), and the checkers' misses in section 4 were mostly Spanish too.

I read these results with the validation in mind. "Found" is the verdict I can stand behind: 35 of 36 settled pairs were right in a fresh test. The count of 195 is therefore close to a floor for notices posted on the sites I could read, not a ceiling. "Not found online" is a weak signal. In a fresh test about 1 in 3 settled pairs were in fact posted, so I read the 75 as "places worth asking about," not as gaps. "Can't tell" is the largest group because many sites hid files from robots, hosted notices on pages my crawler did not reach, or posted a copy I could not date. In the first blind test, checkers found the notice posted in 5 of 10 "Can't tell" pairs. So I cannot say from this data how many of the 533 are posted, only that the answer is not zero.

# 6. PDF accessibility

A parent who uses a screen reader can only use a notice if the PDF is built for it. I checked every PDF the crawler could open.

| Check | Result |
|---|---|
| PDFs opened and checked | 2,013 |
| ...marked as tagged | 1,420 (70.5%) |
| Annual-notice PDFs opened | 455 |
| ...marked as tagged | 284 |
| ...with a title set | 229 |
| ...with a language set | 257 |
| ...passing all three plain checks (tagged, title, language) | 138 |
| ...passing the full PDF/UA-1 test (veraPDF) | 1 of 455 (7 of 1,952 across all PDFs tested) |

The English notices are also hard to read. Of 256 English notices where I could measure reading level, the median is grade 15.3, and 99.2 percent are above grade 8.

The most common PDF/UA-1 failures across the 455 annual-notice PDFs were: content not marked as an artifact or tagged (310 PDFs), no PDF/UA identification in the file's metadata (307), links with no description (298), annotations with no text or alternate description (297), and a viewer setting that shows the title (258). PDF/UA is a very high bar, and the failure count is not an accessibility score. A file can fail many rules and still be usable, and a file can pass the rules and still have a bad reading order. veraPDF cannot judge many things that matter to a reader, such as whether alternate text is meaningful or whether the reading order is sensible. That is why the three plain checks are the headline here, and PDF/UA is the second view.

# 7. Limits

- **The checkers are AI, and so is the second reader.** Two Claude models can share blind spots. Agreement between them shows the labels are stable, not that they are right. **No trained human coder has checked any label or any verdict.**
- **"Not found online" means my crawler did not find it.** It is not a finding about the district. In a fresh test about 1 in 3 were posted.
- **Robots.txt.** I honored it, which left 2,052 documents unopened and made "Can't tell" the largest group. In an older comparison run (December 13), districts with at least one Found pair rose from 451 to 527 when robots.txt was ignored. I chose to honor it.
- **Link-only Found (82 of 195).** The title names the language and year, but nobody opened the file. A title can be wrong.
- **The two blind tests are mostly Spanish,** and in the second one all of the "Not found online" and "Found, opened" pairs are Spanish. The sample sizes are small, so the ranges are wide.
- **The first blind test was used to fix the crawler,** so its after-fix numbers are an upper bound. The fresh test is the one to quote.
- **Estimates of who owes what are approximate.** The 15 percent uses Census Day enrollment from one year. School boundaries and transfers mean exact counts are hard. CDE counts home language; some districts count differently. 344 school-language pairs are at schools under 50 students (kept and flagged).
- **Where a notice may hide.** A notice may sit in a handbook, a calendar, or only on school sites rather than the district's site. I read district sites, not each school's site.
- **PDF checks cover only PDFs I could open.** Many notices are web pages, Google Docs, or files blocked by robots.txt. PDF/UA tests cannot judge reading order or alternate text quality.
- **The swap test used the earlier 934 documents,** not the 1,000-document sample.
- **Data are a snapshot** of Dec 12 to Dec 17, 2026. Districts change their sites constantly, and they post new notices as the school year goes on.

# 8. Open questions

1. **How accurate are the labels against trained human coders?** Two people coding the same random 200 documents with a written codebook, blind to both AIs, would give person-to-person agreement and each AI's agreement with them.
2. **Does a notice posted in a handbook count?** I counted it. A reader of the law might read the duty differently. Should "posted online" mean a stand-alone, findable file?
3. **What do school sites hold?** Does crawling school websites, not just district sites, change the picture?
4. **How do districts actually send the notice?** Interviews or a records request could show how many send translated notices by mail or at registration, and how this relates to what is online.
5. **Do the numbers move over time?** A repeat crawl each August would show whether posting improves after CDE sends its yearly list of schools and languages.
6. **What would a fair test of "Not found online" look like?** The next sample should stratify by language and by site type so that non-Spanish and handbook-style pairs are not drawn out.
7. **Are parents better served by a findable page or by an accessible file?** The two are different goals. I measured both and did not rank them.

# 9. What experts advised

I sent my results to researchers and practitioners. Replies were informal emails. They are not reviews, and nobody endorsed the numbers in this report. I name one person, who gave written permission to be quoted. The others are described by role only.

**Royce Kimmons, PhD, Department Chair of Educational Leadership and Foundations at Brigham Young University,** wrote on December 17: "Great work... interesting and important." Kimmons also said some of the checks are reliable (reading level, whether alt text exists) and others are subjective, and he advised me to run random-subset checks of anything an AI decides, up to about 1,000 points, and to be humble in reporting AI results. **I changed the project in response:** the site now separates what code measured from what an AI decided, and the 1,000-label second reader in section 4.3 is that suggestion. Kimmons gave written permission on December 17 to quote this sentence.

**A professor of information studies who researches accessibility** told me that PDF/UA is a very high bar and that I should pick a few key PDF features rather than lean on it. I now lead with three plain checks (tagged, title, language) and show PDF/UA second.

**A university professor of education who studies English learners** found the research question and methods clear. They confirmed that English learners and fluent former learners both count toward the 15 percent, and that school boundaries and transfers make exact counts hard. I added boundaries as a limit.

**The head of a PDF standards organization** said the worst real-world failures are missing real text, bad reading order, structure, tables, alternate text, forms and links, that veraPDF cannot check most of those, and that a failure count is not an accessibility score. I now say so, and I stopped using the failure count as a score.

**A policy researcher at a research institute on immigration and education** said the notice should be online, but may be in a handbook or a calendar, or only on school sites, and suggested asking a district's English learner director and the county or CDE monitoring staff. That points to the crawl of school sites and the district interviews in section 8.

One further expert replied that the topic was outside their organization's scope. I do not list them.

# 10. Data availability

All code, benchmarks and published data are in the public repository `github.com/Vedu-2011/fair-notice`. The site `fair-notice.vercel.app` offers the data files to download from `/data/`: `findings.csv`, `findings.json`, `districts.csv`, `notices.csv`.

- Published results: `public-data/live/` (`manifest.json`, `findings.json`, `districts.json`, `notices.json`, `schools.json`, `language-needs.json`, `pdfua-rules.json`, `rigor.json`).
- Blind test 1: `bench/sample-seed.json`, `bench/results.json`, `bench/score.py`, `bench/CHECKER-INSTRUCTIONS.md`.
- Blind test 2: `bench/sample-dec17.json`, `bench/results-dec17.json`, `bench/score_dec17.py`.
- Second reader and swap test: `bench/rigor/` (`results.json`, `swap.json`, `swap_check.py`, `READER-INSTRUCTIONS.md`) and `docs/RIGOR.md`; the 1,000-document summary is `public-data/live/rigor.json`.
- Method notes: `docs/ACCURACY.md`, `docs/CRAWL.md`, `docs/DATA-DICTIONARY.md`, `docs/THRESHOLD-CHECK.md`.

The data come from CDE files and districts' own public websites. They are public records and may be reused with credit. The files hold no PDF text, no staff names, no emails and no phone numbers. Paths are relative to the repository's main branch. The CDE source files are not in the repository; CDE's download page blocks scripts.

I am happy to share the crawl cache and the raw checker answers with a researcher who wants to repeat or extend this work.

**About this PDF.** It is tagged, has a title, a language (English) and bookmarks, so it passes the three plain checks I use in section 6. It does not pass the full PDF/UA-1 test: veraPDF reports 4 failed rules (missing XMP metadata, non-standard structure types, list items, and page-number text not marked as an artifact). The Markdown source, `report.md`, is the accessible fallback.

# Reference

[1] California State Auditor. *California Public Schools: Compliance With Translation Requirements Is High for Spanish but Significantly Lower for Some Other Languages.* Report 2005-137, October 2006. https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf

Education Code sections 48980 and 48985; California Code of Regulations, title 5, section 11316.
