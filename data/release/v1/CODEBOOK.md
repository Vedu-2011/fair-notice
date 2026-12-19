# Fair Notice open data v1: codebook

Release 1.0.0, made 2026-12-19. Data published 2026-12-18. Written by `scripts/data-release/run.mjs` from the same column list the CSV headers come from. Do not edit by hand.

## Read this first

A verdict only says whether a copy is posted on the district's website. Posting online is not the only way a district can send notices, so Not found online and Can't tell are not findings that a district broke the law.

Never read a verdict as "this district broke the law". Never read "Can't tell" as "not posted".

## The files

| File | Rows | What it is |
| --- | --- | --- |
| `verdicts.csv` | 803 | One row per district and language that the 15% rule says needs a translated notice. The main file. |
| `pairs.csv` | 6,511 | One row per school and language that reaches 15%. This is where the 15% rule is worked out. |
| `evidence_urls.csv` | 294 | One row per web address that backs a verdict: a document I checked, or a district page I looked at. |
| `CODEBOOK.md` | | This file. |
| `DATASHEET.md` | | Why the data was made, how, its limits (the "datasheets for datasets" questions). |
| `LICENSE` | | CC BY 4.0, with a note about the sources. |
| `CITATION.cff` | | How to cite it. |
| `zenodo.json` | | Upload details for an archive. Not uploaded yet. |
| `MANIFEST.sha256` | | SHA-256 checksum of every other file. |

## How the files join

- `pairs.csv` joins to `verdicts.csv` on `district_cds` + `language`. Many schools can sit under one verdict.
- `evidence_urls.csv` joins to `verdicts.csv` on `district_cds` + `language`.
- A district's 14-digit CDS code always ends in 0000000. A school's 14-digit CDS code does not.

## Verdicts

- **Found**: a notice for that language and school year 2025-26 or 2026-27 is posted. 227 rows. For 140 of them I opened the file and read it (`evidence_basis` = opened). For 87 I did not: the district's own page links to a file for that language and year, but I did not open the file (`evidence_basis` = link-only), because robots.txt asked robots not to, or because it is a web page.
- **Not found online**: I found a current English notice on the district's site but none in that language. 20 rows.
- **Can't tell**: not enough to say. My crawler found no current notice in any language, or found a copy in that language that was not clearly for a current school year, or could not read the language of a current notice, or could not open a page or file. 556 rows.

## File format

CSV: UTF-8, comma separated, one header row, fields with commas or quotes wrapped in double quotes, lines end with CRLF. Booleans are `true` or `false`. A blank cell means no value. A text cell that would start with `=`, `+`, `-` or `@` gets a leading apostrophe so a spreadsheet does not run it as a formula. Rows are sorted by CDS code, then language.

## verdicts.csv

| Column | What it means |
| --- | --- |
| `district_cds` | The district's 14-digit CDS code (California's school id). Always 14 characters, ending in 0000000. |
| `district_name` | District name, as in the CDE and NCES district lists. |
| `county` | County the district is in. |
| `language` | A language the district owes a translated notice in, because 15% or more of students at one of its schools speak it (English learners plus fluent former learners). |
| `verdict` | Found, Not found online, or Can't tell. Only about whether a copy is posted on the district's website. Not a legal finding. |
| `evidence_basis` | Found rows only. opened = I opened the file and read it. link-only = the district's own page links to it for that language and year, but I did not open the file. Blank for the other verdicts. |
| `reason` | One plain sentence saying why this verdict. |
| `ai_dependent` | true if an AI model's label (which language, which year, which kind of notice) decided this row. Code applied the rules; the AI only proposed the label. false means the answer is the same with no AI label. |
| `schools_at_15_percent` | How many schools in this district have 15% or more students in this language. These schools are the rows of pairs.csv for this district and language. |
| `enrollment_of_those_schools` | Total enrollment of those schools. This is all students at the school, not only the students who speak the language. |
| `notice_school_year` | School year printed on or around the notice that backs a Found verdict, for example 2026-27. Blank when there is no such notice. |
| `date_checked` | Date and time (Pacific) my crawler checked the notice that backs a Found verdict. Blank when there is none. The whole crawl ran between the dates in DATASHEET.md. |
| `evidence_count` | How many pieces of evidence exist for this row. The ones with a web address are in evidence_urls.csv. |

## pairs.csv

Counts are CDE's public school-level counts for 2025-26. A language counts for a school when the English learners plus the fluent English proficient students who speak it are 15% or more of the school's enrollment. Only rows at or above 15% are in this file. Schools below 15% in every language are not here. The file has 6,346 schools. No row here has a hidden count.

| Column | What it means |
| --- | --- |
| `school_cds` | The school's 14-digit CDS code. |
| `school_name` | School name, as in the CDE enrollment file. |
| `district_cds` | The district's 14-digit CDS code. Joins to verdicts.csv. |
| `district_name` | District name. |
| `county` | County the district is in. |
| `language` | The language, named the way CDE's files name it (CDE groups some languages, for example Chinese). |
| `english_learners` | Students at this school who are English learners and speak this language (CDE English learners by school file). |
| `fluent_english_proficient` | Students at this school who speak this language and are fluent English proficient (CDE fluent English proficient file). |
| `school_enrollment` | All students at the school (CDE Census Day enrollment). |
| `percent_speaking_language` | (english_learners + fluent_english_proficient) / school_enrollment * 100, rounded to two places. Every row in this file is 15 or more. |
| `district_verdict` | The verdict for this district and language, from verdicts.csv. Blank when the district was not crawled. |
| `data_year` | School year of the CDE files, for example 2025-26. |

## evidence_urls.csv

Rows with no web address (for example "no current notice in any language" notes) are left out; their sentence is in `reason` in verdicts.csv.

| Column | What it means |
| --- | --- |
| `district_cds` | The district's 14-digit CDS code. Joins to verdicts.csv. |
| `language` | The language of the verdict this evidence belongs to. Joins to verdicts.csv. |
| `verdict` | The verdict this evidence belongs to. |
| `evidence_kind` | notice = a document I found. Its text was read only when check_skipped is blank. page-checked = a district page I looked at that had no copy in the language. |
| `url` | Web address, on the district's own site or a site it links to. This file holds web addresses only. It does not hold the documents. |
| `notice_kind` | For notice rows: annual-parent-rights (the EC 48980 notice), handbook, or uniform-complaint. |
| `notice_language_detected` | Language I detected from the file's text. Blank when I could not read it or did not open it. |
| `notice_language_claimed` | Language the link or file name says. Blank when it does not say. |
| `notice_school_year` | School year for the document. Blank when not found. |
| `format` | pdf or html (a web page). |
| `found_via` | How my crawler reached it (district-page, school-page, site-search, sitemap, web-search or hand-check). |
| `date_checked` | Date and time (Pacific) my crawler checked it. |
| `check_skipped` | robots when the district's robots.txt asked robots not to download it, so I did not open it. Blank otherwise. |
| `ai_labeled_fields` | Which labels came from an AI model, separated by semicolons. Blank = none. |
| `note` | A short plain sentence about this piece of evidence. |

## Checking the files

`MANIFEST.sha256` is in the format `shasum -a 256 -c` reads. Put all the files from this release in one folder, then run this inside it: `shasum -a 256 -c MANIFEST.sha256`. It lists eight other files, so a missing file shows as FAILED.
