# FACTCHECK — every source, law quote and number on Fair Notice (fn5, job 460, Thu Dec 17, 2026)

Checked against `next` a230cb1 and `public-data/live/manifest.json` (publishedAt 2026-12-15T12:23:02-08:00).
Verdicts: **OK** = matches the primary source (or a mirror, named) · **FIX** = wrong or overstated, owner listed · **UNVERIFIED** = I could
not read the primary source; nothing in it contradicts the claim.

## How I read the sources
- **leginfo.legislature.ca.gov** (official California codes): blocked. Plain request = HTTP 403; a headless Chrome waited 4 s and then
  15 s on its "Performing security verification" page and stayed blocked (2 tries, then stopped). FindLaw and Justia also return 403 now.
  I used **california.public.law**, which republishes the leginfo text, links its leginfo source, and says "Up to date · Verified: Dec. 10, 2026".
  48985 page: "updated Jul. 1, 2019". 48980 page: "updated Jan. 1, 2026".
- **5 CCR 11316**: Cornell LII (official regulation text republished; the official CCR is on Westlaw).
- **State Auditor 2005-137**: the official PDF. `www.bsa.ca.gov` no longer resolves; `https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf`
  redirects to `https://information.auditor.ca.gov/pdfs/reports/2005-137.pdf` (64 pages, PDF metadata: created 2006-10-25, author "California State Auditor").
- **cde.ca.gov**: bot check ("your activity and behavior on this site made us think that you are a bot") for both curl and headless
  Chrome. I did not try to get around it. CDE page text is UNVERIFIED; the CDE files themselves were checked by recount (below).
- **veraPDF rule texts**: veraPDF's own PDF/UA-1 profile,
  `https://raw.githubusercontent.com/veraPDF/veraPDF-validation-profiles/integration/PDF_UA/PDFUA-1.xml`.
- **Font**: Google Fonts' own files for the family (`github.com/google/fonts/tree/main/ofl/atkinsonhyperlegiblenext`). brailleinstitute.org timed out.
- **Readability formulas**: textstat's README (the library the pipeline calls), `https://raw.githubusercontent.com/textstat/textstat/main/README.md`.
- The Vercel preview needs a Vercel login, so I could not read the live pages over the web. I read the page code and recounted every number
  the pages print from `public-data/live/*.json` with the app's own functions (a throwaway vitest file, not committed) and with a separate
  Python recount.

## 1. Law text

| # | Claim | Where | Source | Exact quote from the source | Verdict |
|---|---|---|---|---|---|
| L1 | EC 48985(a), quoted word for word | /method "The law"; lib/content/law.ts | california.public.law/codes/education_code_section_48985 (mirror of leginfo) | The site's (a) text is found character for character in the mirror: "(a) If 15 percent or more of the pupils enrolled in a public school that provides instruction in kindergarten or any of grades 1 to 12, inclusive, speak a single primary language other than English, as determined from the census data submitted to the department pursuant to Section 52164 in the preceding year, all notices, reports, statements, or records sent to the parent or guardian of any such pupil … shall, in addition to being written in English, be written in the primary language …" | OK (mirror; leginfo blocked) |
| L2 | EC 48985(c), quoted word for word (CDE tells districts by August 1) | /method | same | Exact match: "(c) Based on census data submitted to the department pursuant to Section 52164 in the preceding fiscal year, the department shall notify a school district, by August 1 of each year, of the schools within the school district, and the primary language other than English, for which the translation of documents is required pursuant to subdivision (a). The department shall make that notification using electronic methods." | OK (mirror) |
| L3 | "Text copied December 12, 2026 from california.public.law, which republishes the official text." | /method note under L1 | same | Mirror page: "Source: Section 48985, https://leginfo.legislature.ca.gov/… (updated Jul. 1, 2019; accessed Dec. 10, 2026)" | OK |
| L4 | 5 CCR 11316 quoted word for word, with history | /method | law.cornell.edu/regulations/california/5-CCR-11316 | "All notices and other communications to parents required or permitted by these regulations must be provided in English and in the parents' primary language to the extent required under Education Code section 48985." History: "Amendment of section heading, section and NOTE filed 5-18-2018; operative 7-1-2018 (Register 2018, No. 20)." | OK (quote and history) |
| L5 | "The translation duty comes from § 48985(a) and 5 CCR § 11316: the yearly notice is sent to every family…" | /method "The law" paragraph | Cornell LII 11316 page | 11316 sits in "Title 5 › Division 1 › Chapter 11 - Special Programs › Subchapter 4 - Multilingual and English Learner Education" and covers notices "required or permitted by **these regulations**". The yearly EC 48980 notice is required by the Education Code, not by those English learner regulations. Its text also says "to the extent required under Education Code section 48985", so it points back to 48985. It is not an independent source of the 48980 duty; 48985(a) ("all notices … sent to the parent") is. | **FIX → owed1.** Say: "The translation duty comes from § 48985(a): the yearly notice is sent to every family, so where a school is at 15%, it is one of the notices that must also be in that language. (5 CCR § 11316 says the same for notices under the state's English learner rules.)" |
| L11 | Request letter (all 14 languages): "Education Code 48985 and … title 5, section 11316 say that when 15 percent or more of a school's students speak one language other than English, notices to parents must also be written in that language"; district page "What you can do" cites both | lib/content/request-letters.ts; app/district/[cds]/page.tsx ("What you can do") | public.law 48985; Cornell LII 11316 | Both texts do state the 15% rule for notices to parents (11316: "to the extent required under Education Code section 48985"). The letter states the general rule; it does not say 11316 is what requires the 48980 notice. | **OK** (with L5 in mind). Not changed on deadline day: the letter is in 14 languages and the sentence is true as a general rule. If the planner wants it tighter after judging, drop 11316 from the letter. |
| L6 | "§ 48980 itself says nothing about translation." | /method; SOURCES | california.public.law/codes/education_code_section_48980 | Full text of (a)–(o) has no "translat", "primary language" or "48985". | OK |
| L7 | The yearly notice is sent "at the start of the school year" by every district (EC 48980) | /method; home "Every school district must send families a yearly notice of their rights" | same | "(a) At the beginning of the first semester or quarter of the regular school term, the governing board of each school district shall notify the parent or guardian of a minor pupil regarding the right or responsibility of the parent or guardian under Section 35291, 46014, …" | OK |
| L8 | "The counts come from the 2025-26 school year. The law uses the year before the notice goes out." / "The 15% list uses last year's counts." | /method | EC 48985(a) | "as determined from the census data submitted to the department pursuant to Section 52164 in the preceding year" | OK |
| L9 | 15% rule in plain words ("When 15% of a school's students speak one language other than English, the notice must be in that language too.") | home; DEVPOST Inspiration; SCRIPT §1 | EC 48985(a) | see L1 | OK (SCRIPT §1 drops "other than English" and "or more"; fine for speech) |
| L10 | "A district owes a language if at least one of its schools does." | /method step 5; /languages intro | EC 48985(a) applies per school; the 48980 notice is sent by the district board | — | OK as stated: the site labels it as its own reasoning ("The yearly notice goes to every family, so the district needs that language version"), not as law text |

## 2. How the 15% is counted (CDE method)

| # | Claim | Where | Source | Exact quote | Verdict |
|---|---|---|---|---|---|
| C1 | Add English learners and fluent-English-proficient students who speak the language, divide by enrollment, ≥ 15% | /method formula; DEVPOST "How I built it" | State Auditor 2005-137, PDF p.14 and p.23 (printed pp. 9 and 18) | p.14: "Regardless of whether a student is classified as fluent in English or as an English learner, the law requires the primary language spoken at his or her home to be part of the calculation for each school to determine which languages meet the 15 percent threshold". p.23: "districts should add both the number of students who are not fluent in English and the number of students who are fluent in English that speak a single primary language other than English and divide the sum by the school's total enrollment." | OK (new source; added to SOURCES.md) |
| C2 | "CDE counts both groups by the language spoken at home." | /method step 2 | Auditor p.14 ("using the information from the home language surveys to report the primary language of each student … and … whether students whose primary language is not English are fluent in English or are English learners"); CDE file layout `elsch25.txt` (LC, LANGUAGE, TOTAL_EL) and `fepsch25.txt` (LC, LANGUAGE, TOTAL) | — | OK (CDE page text UNVERIFIED: bot check) |
| C3 | Mandarin and Cantonese counted separately; "This is the same way CDE counts" | /method step 3 | CDE files list "Mandarin Chinese (Putonghua, Guoyu)" and "Yue Chinese (Cantonese)" as separate rows (docs/THRESHOLD-CHECK.md §2). Auditor Table 1 (PDF p.19, built from CDE 2004-05 data, the Auditor's own grouping, so it does not show how CDE counts today) lists "Cantonese 131" and "Mandarin (Putonghua) 76" as separate languages. | I could not read how CDE builds its own August 1 notice (cde.ca.gov bot check). | **FIX → owed1 (small).** "the same way CDE counts" is more than I can show. Say: "CDE's files list Mandarin and Cantonese as separate languages, and Fremont's own list came out the same way (20 of 20 match)." |
| C4 | Fremont's own list: 20 of 20 match | /method step 3; SOURCES #7 | docs/THRESHOLD-CHECK.md §3 (local copy of Fremont's table, `_research/cde/fremont-threshold.csv`) | "Result: 20 of 20 schools on Fremont's list match the engine exactly (same counts)." The saved page's links point to fremontunified.org. | OK (internal check; Fremont's live page not re-fetched) |
| C5 | Language files are 2025-26 | /method; manifest `languageDataYear` | THRESHOLD-CHECK.md §1: elsch25.txt equals the 2025-26 enrollment file's EL rows for all 9,923 schools (925,907 students) | — | OK |
| C6 | Every school row: percent = (EL + FEP) ÷ enrollment × 100, and meetsThreshold = percent ≥ 15 | language-needs.json | My recount of all 6,511 rows; enrollment also matches schools.json | 0 rows differ | OK |

## 3. State Auditor 2005-137 (in SOURCES.md and THRESHOLD-CHECK.md; NOT on the site, SCRIPT or DEVPOST)

| # | Claim | Source page | Exact quote | Verdict |
|---|---|---|---|---|
| A1 | Spanish 91% (4,136 of 4,534 notices) | PDF p.19 (also p.6) | p.19: "our survey indicates that schools are providing Spanish translations for 4,136, or 91 percent, of the 4,534 notices for which we received responses". p.6 words it "providing required Spanish translations for 4,136 of 4,534, or 91 percent". | OK (SOURCES said "same sentence" on p.7; it is p.6–7 and worded a little differently. Fixed in SOURCES.) |
| A2 | Mandarin 54%, Hmong 48% | PDF p.19 and p.7 | "schools are providing Mandarin and Hmong translations for only 54 percent and 48 percent, respectively, of the notices for which we received a response." | OK |
| A3 | 2004-05: 5,721 school-language pairs; Spanish 5,165 (90.3%), Cantonese 131, Vietnamese 126, Mandarin 76, Hmong 61 | PDF p.19, Table 1 | "Spanish 5,165 90.3% … Cantonese 131 … Vietnamese 126 … Mandarin (Putonghua) 76 … Hmong 61 … Totals 5,721 100.0%" | OK |
| A4 | EC 48985 enacted 1976 | PDF p.6 | "Legislature responded to these federal guidelines in 1976 by adding …" | OK |
| A5 | Survey covered 359 schools, 292 answered | PDF p.6 | "a survey we sent to 359 schools, to which 292 schools responded" | OK (new detail, added to SOURCES) |
| A6 | URL `www.bsa.ca.gov/pdfs/reports/2005-137.pdf` | — | host no longer resolves | **FIX → fn5 (done in SOURCES.md)**: now information.auditor.ca.gov |

## 4. PDF / screen reader claims

| # | Claim | Where | Source | Exact quote | Verdict |
|---|---|---|---|---|---|
| P1 | veraPDF is "a free, open-source checker" | /method | verapdf.org | "veraPDF is a purpose-built, open source, file-format validator covering all PDF/A and PDF/UA parts and conformance levels." | OK |
| P2 | PDF/UA-1 is "the international standard for accessible PDFs" | /method | veraPDF PDFUA-1.xml (every rule is `specification="ISO_14289_1"`); iso.org page returned 403 | — | OK (ISO 14289-1; ISO page itself UNVERIFIED) |
| P3 | The 10 veraPDF rule texts shown on /method ("veraPDF rule 5-1: …") | /method; public-data/live/pdfua-rules.json | veraPDF PDFUA-1.xml | All 10 (5-1, 7.1-3, 7.18.5-2, 7.18.1-2, 7.1-10, 6.2-1, 7.3-1, 7.2-34, 7.21.4.2-2, 7.1-9) match veraPDF's description word for word | OK |
| P4 | DEVPOST quotes rule 5-1 as "The PDF/UA version and conformance level of a file shall be specified" | DEVPOST "What it does" | same | veraPDF's text goes on: "… shall be specified using the PDF/UA Identification extension schema" | **FIX → fn4 (small)**: add "…" or the full text, since it is in quotation marks |
| P5 | "Even veraPDF cannot check everything PDF/UA asks for, such as whether alt text is accurate." | /method limits | General PDF/UA knowledge (machine checks can see that alt text exists, not that it is right) | — | OK |
| P6 | Untagged PDF → "The reader guesses the order"; picture-only pages → "says nothing, or 'blank'"; no title → file name read; no language → default voice | district page "What a screen reader does" (hear-it.tsx) | General screen reader behaviour; matches the veraPDF rules 7.1-10 ("DisplayDocTitle") and 7.2-34 ("Natural language … shall be determined") | — | OK |
| P7 | "A blind parent's screen reader turns an untagged PDF into a jumble or silence." | home, "Why it matters" | The site's own hear-it lines: untagged = "The reader guesses the order"; silence only when "The pages are pictures" | Overstated, and it does not match the site's own explanation: an untagged PDF with real text is usually read, just in a guessed order. | **FIX → owed1.** Say: "A screen reader can turn an untagged PDF into a jumble, and a scanned one into silence." |

## 5. Readability claims

| # | Claim | Where | Source | Exact quote | Verdict |
|---|---|---|---|---|---|
| R1 | Flesch-Kincaid gives a US school grade from sentence length and syllables per word | /method; DEVPOST | textstat README (pipeline calls `textstat.flesch_kincaid_grade`) | "Returns the Flesch-Kincaid Grade of the given text. This is a grade formula in that a score of 9.3 means that a ninth grader would be able to read the document." | OK |
| R2 | "Grade 13 and up is college-level text." | /method; lib/content/readability.ts | The US grade scale (grade 12 = last year of high school) | — | OK |
| R3 | Fernández-Huerta: "a number from 0 to 100 where higher is easier. It is not a grade" | /method | textstat README | "Reformulation of the Flesch Reading Ease Formula specifically for spanish. The results can be interpreted similarly" (Flesch Reading Ease: higher = easier, about 0–100) | OK |
| R4 | Middle English notice ≈ grade 15.3; 99.2% above eighth grade; 256 measured (was 254 before the Dec 17 13:45 republish) | DEVPOST | manifest + my recount from notices.json | 1 PM recount 254 / 15.3 / 99.2 matched the Dec 15 manifest; Dec 17 manifest says 256 / 15.3 / 99.2 (DEVPOST uses tags, script:check PASS) | OK |
| R5 | Any "most adults read at grade X" line | searched app/, components/, lib/, docs/ | — | No such line anywhere. Nothing to check. | OK (not present) |

## 6. Accuracy check (bench)

| # | Claim | Where | Source | Verdict |
|---|---|---|---|---|
| B1 | 80 pairs picked at random before checking; two separate Claude Sonnet agents, no person; a third broke ties | /method; SCRIPT §4; DEVPOST | docs/ACCURACY.md: "two separate Claude Sonnet AI agents … There is no human checker"; "a third checker (c) broke the tie. This happened for 2 of 80 pairs". Sample is stratified by verdict (quotas), drawn at random. | OK |
| B2 | Found right 27 of 27; Not found online right 28 of 37 (76%), wrong in 9 ("about one in four"); Can't tell posted in 5 of 10 | /method; SCRIPT; DEVPOST | bench/results.json via the app's getAccuracy(): found 27 yes / 0 no / 3 can't check; not found 9 yes / 28 no / 3; can't tell 5 / 3 / 2. 9 ÷ 37 = 24%. | OK |
| B3 | Why "Not found online" missed: "Most were inside handbooks, on Google Drive, or in translation links my search tool did not follow." | /method | ACCURACY.md: "6 of 9 misses are handbooks …, 5 are Google Drive or other off-site file hosts, 2 are translations listed under an English notice. Fair Notice found the English notice and stopped, without following the translation links, the handbook pages or the off-site files." | OK |
| B4 | DEVPOST: "about one in four was wrong, mostly files the crawler could not open" | DEVPOST "What it does" | same as B3: the crawler did not *follow* them; it was the checkers that could not open 6 of the 9 files | **FIX → fn4.** Say: "mostly handbooks, Google Drive files or translation links the crawler did not follow" |
| B5 | "I ran this before I added the link-only rule, so it does not cover those pairs." | SCRIPT; DEVPOST | ACCURACY.md scored against "the verdicts that were published when the sample was drawn"; link-only rule is job 440 (Dec 15) | OK |

## 7. AI use, build and event claims

| # | Claim | Where | Source | Verdict |
|---|---|---|---|---|
| I1 | AI (Claude Haiku, headless, subscription) only proposes a language label; 698 items | SCRIPT §3; DEVPOST; /method | manifest.ai: model "claude-haiku (headless, subscription)", labeled 698 at 1 PM, 707 after the Dec 17 13:45 republish (methodCounts() agrees), note "language labels only". Recount of notices.json: aiByField = {language: 698}, no other field. | OK |
| I2 | "The AI never decides a verdict." / "Code decides." | DEVPOST; SCRIPT §3 | /method: "Verdicts are worked out by code, but AI labels can feed into them … For language, code checks the suggestion against the text itself and wins when they disagree." | OK (true as worded: code makes the call; /method gives the full detail) |
| I3 | "A 'Hear it' box" (DEVPOST) / "A Hear it button" (SCRIPT §2) | DEVPOST; SCRIPT | components/district/hear-it.tsx: a section headed "What a screen reader does with these files". No button and no "Hear it" label anywhere on the site ("Hear it" is only the internal file/function name, lib/data/hear-it.ts and hear-it.tsx). | **FIX → fn4 (DEVPOST)** and **→ planner (SCRIPT §2)**: call it what the page calls it, e.g. "A section called 'What a screen reader does with these files' explains…" |
| I4 | Crawler visited 966 districts | SCRIPT §3; DEVPOST | docs/CRAWL.md: "Start: the 966 districts that have a website I could verify (43 more are in the list but have no verified site …)"; districts.json has 966 rows | OK |
| I5 | First commit Dec 12, 2026 (inside Ryze's Dec 10–17 window) | DEVPOST | `git rev-list --max-parents=0 HEAD` → 8df2469, 2026-12-12 16:04:09 -0800. RULES.md quotes "All work must be started during the hackathon period (Dec 10-17, 2026)." | OK |
| I6 | Built with zod, shadcn/ui, NCES district list | DEVPOST | package.json has "zod" and "shadcn"; manifest source "NCES district list + crawl districts table" | OK |
| I7 | Atkinson Hyperlegible Next is a free font from the Braille Institute for readers with low vision | /method | Google Fonts METADATA.pb: designer "Braille Institute, Applied Design Works, …", license "OFL". Article: "developed specifically to increase legibility for readers with low vision" | OK |
| I8 | It draws capital I, small l and 1 differently on purpose | /method | Not in the Google Fonts article; brailleinstitute.org timed out | UNVERIFIED (well known about the font, but I could not read it today) |

## 8. Numbers: page and docs vs public-data/live/manifest.json

**Re-checked Thu Dec 17, 3:25–3:35 PM PT on next 68f6ec2** (owed2 republished: manifest `publishedAt` 2026-12-17T13:45:41-08:00;
the first check at 1 PM used the Dec 15 12:23 manifest, and many numbers changed, e.g. Found 158 → 195).
Recounted from `public-data/live/{findings,notices,districts}.json` with the app's own functions (FN_DATA=live) and a Python
recount of findings.json. `npm run script:check` PASSES on 68f6ec2 (every [m:]/[a:] tag in SCRIPT.md and DEVPOST.md is a
manifest/bench key, no stray numbers). README's NUMBERS block matches this manifest too.

| Number | Shown on | Manifest (Dec 17 13:45) | Recount | Verdict |
|---|---|---|---|---|
| Districts in the data set | home header, /method | districtsCrawled 966 | methodCounts(): 966 | OK |
| Required pairs / Found / opened / link only / Not found / Can't tell | home, /languages, SCRIPT §4, DEVPOST, README | 803 / 195 / 113 / 82 / 75 / 533 | findings.json: 803 / 195 / — / — / 75 / 533; languageFacts() same | OK |
| Can't tell "mostly because I found no current notice at all" | SCRIPT §4 | — | 481 of 533 reasons say "My crawler did not find a current notice in any language" | OK |
| Spanish found / other languages found | home, DEVPOST | 24.7% / 22.2% | 167 of 677 / 28 of 126 | OK |
| School-language pairs ≥ 15% / schools / districts owing | DEVPOST | 6,511 / 6,346 / 692 | unchanged from the 1 PM row recount (language data did not change) | OK |
| Students in Found / Not found / Can't tell pairs | SCRIPT §5, DEVPOST | 491,665 / 69,128 / 920,072 | sum = studentsInRequiredPairs 1,480,865 (per-verdict split not recounted at 3:30) | OK (sum only) |
| Yearly notice PDFs opened / tagged / PDF/UA tested / passed / robots-skipped / districts with a current notice | home, /method, SCRIPT §5, DEVPOST, README | 455 / 284 / 455 / **1** / 409 / 244 | countAccessFacts(): same | OK — note **1 now passes** (was 0); no hard-coded "none passed" text found in app/, components/, lib/content, SCRIPT, DEVPOST, README |
| Untitled PDFs / typical failed rules | home | — (counted from rows) | 226 of 455 / 7 | OK (data-driven) |
| All files: districts with files / files / PDFs / robots-skipped / AI-labeled | /method | pdfsChecked 2,013; documentsNotOpenedForRobots 2,052; ai.labeled 707 | 701 / 4,405 / 2,013 / 2,052 / 707 | OK |
| Top PDF/UA rules "294 / 294 / 288 of 438" | /method ("Out of 438 yearly parent rights PDFs that went through the full test"), DEVPOST | pdfUaRulesTested 438; pdfUaTopRule1–3Pdfs 294 / 294 / 288 | pdfua-rules.json `tested` 438, last changed Dec 14 (7e5765b) | **FIX → owed2** (see N1): the rest of the site now says 455 notices were PDF/UA tested |
| Irvine: Chinese at 20 schools, Spanish at 1; English 2026-27 notice, 80 pages, no tags | home story, SCRIPT §1 | spotlightChineseSchools 20, spotlightPages 80 | leadStory(): same; findings: Chinese and Spanish both Not found online | OK |
| Districts not crawled / their school pairs | DEVPOST | schoolPairsStatewide 6,535; schoolPairsInUncrawledDistricts 24 | unchanged | OK |
| Readability | DEVPOST | 256 / 15.3 / 99.2 | from manifest (tagged in DEVPOST; script:check PASS) | OK |
| Accuracy | /method, SCRIPT, DEVPOST | bench/results.json | see B2 (bench not re-run) | OK |

**N1 (new at 3:30 PM).** `public-data/live/pdfua-rules.json` still has `tested: 438` (Dec 14), while `heroPdfUaTested` is now 455.
So /method says "Out of 438 … PDFs that went through the full test" and the home page says 455 were tested. Not a wrong
number, but two different totals for the same thing. Fix: owed2 rebuilds pdfua-rules.json (and the pdfUaTopRule* keys) from
the current veraPDF reports; or, if there's no time, owed1 adds "(the first 438 tested, Dec 14)" to that /method line.

## 9. Small notes (no fix needed, for whoever edits next)
- SCRIPT §5 "Where I found no notice, [studentsInNotFoundPairs] students…" (83,076 at 1 PM; 69,128 after the 13:45 republish): the number is only the Not found online pairs; most Can't tell pairs also had
  no notice found. Clearer: "Where the answer is Not found online, …" (planner, optional).
- Home header says "966 California school districts"; the list includes county offices of education. Fine for a header.
- CDE Clearinghouse (SOURCES #5) is not cited anywhere on the site or in the docs being submitted, so its NOT VERIFIED status is harmless.

## FIX list by owner
| ID | Owner | File | Change |
|---|---|---|---|
| L5 | owed1 | app/method/page.tsx ("The law" paragraph) | Duty comes from § 48985(a); 5 CCR § 11316 only covers notices under the English learner regulations |
| C3 | owed1 | app/method/page.tsx (math step 3) | Drop "This is the same way CDE counts"; say CDE's files list Mandarin and Cantonese separately |
| P7 | owed1 | app/page.tsx ("Why it matters") | "turns an untagged PDF into a jumble or silence" → "can turn an untagged PDF into a jumble, and a scanned one into silence" |
| B4 | fn4 | docs/DEVPOST.md | "mostly files the crawler could not open" → "mostly handbooks, Google Drive files or translation links the crawler did not follow" |
| I3 | fn4 | docs/DEVPOST.md | "'Hear it' box" → the real section name |
| P4 | fn4 | docs/DEVPOST.md | Mark the shortened veraPDF quote with "…" |
| I3 | planner | docs/SCRIPT.md §2 | "A Hear it button" → the real section ("a section on each district page explains…") |
| N1 | owed2 (or owed1) | public-data/live/pdfua-rules.json (or app/method/page.tsx) | Top-rules section says 438 tested; rest of site says 455 (rebuild the rules file, or label the 438 as the Dec 14 set) |
| A6, L5 | fn5 | docs/SOURCES.md | Done in this job |
