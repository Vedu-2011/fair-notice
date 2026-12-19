# Fair Notice open data: data dictionary

Written by `scripts/data-export/run.mjs` on every build. Do not edit by hand; change `scripts/data-export/columns.mjs`.

Download the files from `/data/`: `findings.csv`, `findings.json`, `districts.csv`, `notices.csv`.

## Where the data comes from

- **License note:** Data from the California Department of Education (CDE) and from district websites. Public records; reuse freely, and say where it came from.
- **Who owes which language:** CDE school files for 2025-26 (Census Day enrollment, English learners by school, fluent English proficient students by school). A language counts for a school when 15% or more of its students speak it. This is California Education Code 48985.
- **What districts posted:** my crawler read each district's own website between 2026-12-12T16:50:46-08:00 and 2026-12-19T11:11:41-08:00 (Pacific time). It followed each site's robots.txt. 2420 documents were not opened because robots.txt asked robots not to.
- **District list:** NCES district list and the crawl's districts table.
- **AI labels:** an AI model (claude-haiku) proposed language, school-year and notice-type labels for 745 documents where code could not settle it. Code applies the same rules to every verdict, but a few answers would come out differently with no AI label (6 of 803). Those rows have `ai_dependent` set to true; notices touched by an AI label list the fields in `ai_labeled_fields`.
- **Not in these files:** no PDF text, no staff names, no email addresses, no phone numbers.

## Read this before you use it

A verdict only says whether a copy is posted on the district's website. Posting online is not the only way a district can send notices, so Not found online and Can't tell are not findings that a district broke the law.

Verdicts:

- **Found**: a notice for that language and school year 2025-26 or 2026-27 is posted.
- **Not found online**: I found a current English notice on the district's site but none in that language.
- **Can't tell**: not enough to say. My crawler found no current notice in any language, or found a copy in that language that was not clearly for a current school year, or could not read the language of a current notice.

## Size of this release

- 803 rows in `findings.csv` and `findings.json` (228 Found, 17 Not found online, 558 Can't tell).
- 966 rows in `districts.csv`.
- 5,053 rows in `notices.csv`.
- Published 2026-12-18T06:36:39-08:00.

## File format

CSV: UTF-8, comma separated, one header row, fields with commas or quotes wrapped in double quotes, lines end with CRLF. Booleans are `true` or `false`. A blank cell means no value. A text cell that would start with `=`, `+`, `-` or `@` gets a leading apostrophe so a spreadsheet does not run it as a formula.

## findings.csv

One row per district and language that the 15% rule says needs a translated notice. This is the main file.

| Column | What it means |
| --- | --- |
| `district_cds` | The district's 14-digit CDS code (California's school id). Always 14 characters, ending in 0000000. |
| `district_name` | District name, as in the CDE and NCES district lists. |
| `county` | County the district is in. |
| `language` | The language the district owes a translated notice in, because 15% or more of students at one of its schools speak it. |
| `verdict` | Found, Not found online, or Can't tell. This is only about whether a copy is posted on the district's website. It is not a legal finding. |
| `evidence_basis` | Found rows only. opened = I opened the file and read it. link-only = the district's own page links to it for that language and year, but I did not open the file (robots.txt asked robots not to, or it is a web page). Blank for the other verdicts. |
| `found_where` | Found rows only. Where the notice was found: district page (the district's own notice page), handbook (a parent or student handbook), or school site (a school's own website). If more than one place has it, the district page is listed first. Blank for the other verdicts, and for older data. |
| `reason` | One plain sentence saying why this verdict. |
| `ai_dependent` | true if an AI model's label (which language, which year, which kind of notice) decided this row. Code applied the rules; the AI only proposed the label. |
| `notice_id` | id of the notice row in notices.csv that backs a Found verdict. Blank when there is none. |
| `notice_url` | Web address of the notice that backs a Found verdict. Blank otherwise. For Not found online rows, evidence_url below is the page I checked. |
| `notice_school_year` | School year printed on or around that notice, for example 2026-27. Blank when there is no notice. |
| `found_via` | How my crawler reached that notice (district-page, school-page, site-search, sitemap, web-search or hand-check). |
| `date_checked` | Date and time (Pacific) my crawler checked that notice. Blank when there is no notice; the whole crawl ran between checked_from and checked_to in findings.json. |
| `evidence_url` | Web address of the first piece of evidence: the notice, or the district page I checked. Blank for Can't tell rows with no page. |
| `evidence_count` | How many pieces of evidence are listed for this row (full list in findings.json). |
| `schools_at_15_percent` | How many schools in this district have 15% or more students in this language (English learners plus fluent former learners). |
| `enrollment_of_those_schools` | Total enrollment of those schools. This is all students at the school, not only the students who speak the language. |

## findings.json

The same rows as findings.csv, plus the full evidence list for each row. Wrapped with a short description of the data set. The `about` object holds the license note, the dates and the row counts. Each row also has an `evidence` list: `kind` (notice, page-checked or note), `url`, `notice_id` and `text`.

## districts.csv

One row per district my crawler looked at, with a count of its verdicts.

| Column | What it means |
| --- | --- |
| `district_cds` | The district's 14-digit CDS code. |
| `district_name` | District name. |
| `county` | County the district is in. |
| `enrollment` | Total students in the district. From the district list; see enrollment_year. |
| `enrollment_year` | School year of that enrollment number. |
| `languages_owed_count` | How many languages this district owes under the 15% rule (rows in findings.csv). |
| `languages_owed` | Those languages, separated by semicolons. |
| `found` | How many of those languages have a verdict of Found. |
| `not_found_online` | How many have a verdict of Not found online. |
| `cant_tell` | How many have a verdict of Can't tell. |
| `has_current_annual_notice` | true if I found an annual notice (or a handbook that holds one) for school year 2025-26 or 2026-27 in any language. false means I did not find one, not that none exists. |
| `documents_found` | How many documents of any kind my crawler found on this district's site. |

## notices.csv

One row per document my crawler found (annual notice, handbook or complaint policy), with its screen-reader and reading checks.

| Column | What it means |
| --- | --- |
| `notice_id` | id of the document, used by findings.csv. |
| `district_cds` | The district's 14-digit CDS code. |
| `district_name` | District name. |
| `kind` | annual-parent-rights (the EC 48980 notice), handbook, or uniform-complaint. |
| `language_claimed` | Language the link or file name says. Blank when it does not say. |
| `language_detected` | Language I detected from the file's text. Blank when I could not read it or the file was not opened. |
| `school_year` | School year for the document, for example 2026-27. Blank when not found. |
| `url` | Web address of the document. |
| `format` | pdf or html (a web page). |
| `found_via` | How my crawler reached it. |
| `date_checked` | Date and time (Pacific) my crawler checked it. |
| `ai_labeled_fields` | Which labels came from an AI model, separated by semicolons (kind, language, schoolYear, containsNotice). Blank = no AI label. |
| `contains_notice` | Handbooks only: true if the handbook holds the annual notice, false if not, blank if not known. |
| `check_skipped` | robots when the district's robots.txt asked robots not to download it, so I did not open it. Blank otherwise. |
| `pdf_pages` | Pages in the PDF. Blank when no PDF check was run. |
| `pdf_tagged` | true if the PDF has tags (the structure a screen reader needs). |
| `pdf_has_text` | true if the PDF has real text, not just a picture of text. |
| `pdf_language_set` | true if the PDF says what language it is in. |
| `pdf_title_set` | true if the PDF has a title. |
| `pdf_text_pages_percent` | Percent of the sampled pages (up to 8) that have real text. Blank when the file's contents were not read. |
| `pdf_alt_status` | What the pictures look like to a screen reader: no-pictures, all (every picture tag has alt text), some, none, or pictures-untagged (images on the page with no picture tag). Blank when the contents were not read. See docs/PDF-FEATURES.md. |
| `pdf_figure_tags` | How many picture (Figure) tags are in the PDF's tag tree. Blank when the contents were not read. |
| `pdf_figures_with_alt` | How many of those picture tags carry alt text (an Alt or ActualText entry). |
| `pdf_headings` | Heading tags (H, H1 to H6) in the tag tree. |
| `pdf_lists` | List tags in the tag tree. |
| `pdf_tables` | Table tags in the tag tree. |
| `pdf_table_header_cells` | Table header cell (TH) tags in the tag tree. |
| `pdf_links` | Link tags in the tag tree. |
| `pdfua_passed` | true if it passed the full PDF/UA-1 check (veraPDF). Blank when that check was not run. |
| `pdfua_failed_rules` | How many PDF/UA rules it failed. Blank when that check was not run. |
| `reading_grade` | Flesch-Kincaid US grade level of the English text. Blank when not measured or not English. |
| `spanish_ease_score` | Fernandez-Huerta score for Spanish text (higher = easier). Blank when not measured or not Spanish. |
| `word_count` | Words counted for the reading check. Blank when not measured. |
| `long_sentence_percent` | Percent of sentences longer than 25 words. Blank when not measured. |
