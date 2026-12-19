// Column lists for the v1 open data release (data/release/v1). One place for the names AND the plain-word meanings,
// so CODEBOOK.md is written from the same list the CSV headers come from.

export const VERDICTS_COLUMNS = [
  ["district_cds", "The district's 14-digit CDS code (California's school id). Always 14 characters, ending in 0000000."],
  ["district_name", "District name, as in the CDE and NCES district lists."],
  ["county", "County the district is in."],
  ["language", "A language the district owes a translated notice in, because 15% or more of students at one of its schools speak it (English learners plus fluent former learners)."],
  ["verdict", "Found, Not found online, or Can't tell. Only about whether a copy is posted on the district's website. Not a legal finding."],
  ["evidence_basis", "Found rows only. opened = I opened the file and read it. link-only = the district's own page links to it for that language and year, but I did not open the file. Blank for the other verdicts."],
  ["reason", "One plain sentence saying why this verdict."],
  ["ai_dependent", "true if an AI model's label (which language, which year, which kind of notice) decided this row. Code applied the rules; the AI only proposed the label. false means the answer is the same with no AI label."],
  ["schools_at_15_percent", "How many schools in this district have 15% or more students in this language. These schools are the rows of pairs.csv for this district and language."],
  ["enrollment_of_those_schools", "Total enrollment of those schools. This is all students at the school, not only the students who speak the language."],
  ["notice_school_year", "School year printed on or around the notice that backs a Found verdict, for example 2026-27. Blank when there is no such notice."],
  ["date_checked", "Date and time (Pacific) my crawler checked the notice that backs a Found verdict. Blank when there is none. The whole crawl ran between the dates in DATASHEET.md."],
  ["evidence_count", "How many pieces of evidence exist for this row. The ones with a web address are in evidence_urls.csv."],
];

export const PAIRS_COLUMNS = [
  ["school_cds", "The school's 14-digit CDS code."],
  ["school_name", "School name, as in the CDE enrollment file."],
  ["district_cds", "The district's 14-digit CDS code. Joins to verdicts.csv."],
  ["district_name", "District name."],
  ["county", "County the district is in."],
  ["language", "The language, named the way CDE's files name it (CDE groups some languages, for example Chinese)."],
  ["english_learners", "Students at this school who are English learners and speak this language (CDE English learners by school file)."],
  ["fluent_english_proficient", "Students at this school who speak this language and are fluent English proficient (CDE fluent English proficient file)."],
  ["school_enrollment", "All students at the school (CDE Census Day enrollment)."],
  ["percent_speaking_language", "(english_learners + fluent_english_proficient) / school_enrollment * 100, rounded to two places. Every row in this file is 15 or more."],
  ["district_verdict", "The verdict for this district and language, from verdicts.csv. Blank when the district was not crawled."],
  ["data_year", "School year of the CDE files, for example 2025-26."],
];

export const EVIDENCE_COLUMNS = [
  ["district_cds", "The district's 14-digit CDS code. Joins to verdicts.csv."],
  ["language", "The language of the verdict this evidence belongs to. Joins to verdicts.csv."],
  ["verdict", "The verdict this evidence belongs to."],
  ["evidence_kind", "notice = a document I found. Its text was read only when check_skipped is blank. page-checked = a district page I looked at that had no copy in the language."],
  ["url", "Web address, on the district's own site or a site it links to. This file holds web addresses only. It does not hold the documents."],
  ["notice_kind", "For notice rows: annual-parent-rights (the EC 48980 notice), handbook, or uniform-complaint."],
  ["notice_language_detected", "Language I detected from the file's text. Blank when I could not read it or did not open it."],
  ["notice_language_claimed", "Language the link or file name says. Blank when it does not say."],
  ["notice_school_year", "School year for the document. Blank when not found."],
  ["format", "pdf or html (a web page)."],
  ["found_via", "How my crawler reached it (district-page, school-page, site-search, sitemap, web-search or hand-check)."],
  ["date_checked", "Date and time (Pacific) my crawler checked it."],
  ["check_skipped", "robots when the district's robots.txt asked robots not to download it, so I did not open it. Blank otherwise."],
  ["ai_labeled_fields", "Which labels came from an AI model, separated by semicolons. Blank = none."],
  ["note", "A short plain sentence about this piece of evidence."],
];
