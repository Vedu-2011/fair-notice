# SOURCES Fair Notice will cite (checked Sat Dec 12, 2026)

Legend: VERIFIED = I read the text myself this session. SECONDARY = read through a copy site, not the official site. NOT VERIFIED = could not read.

1. **Education Code 48985** — the 15% rule. SECONDARY (official leginfo site returned 403 to scripts; read via FindLaw, "Current as of January 01, 2026").
   Official: https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48985 · Read at: https://codes.findlaw.com/ca/education-code/edc-sect-48985/
   Supports: (a) "If 15 percent or more of the pupils enrolled in a public school ... speak a single primary language other than English",
   "all notices, reports, statements, or records sent to the parent or guardian" must also be "written in the primary language" (15% measured from
   census data submitted to CDE under Section 52164 the preceding year); (b) CDE monitors adherence; (c) CDE notifies districts by August 1 each year of
   schools and languages that require translation. ACTION: open the official page in a browser once before quoting in the video.
2. **5 CCR 11316** — VERIFIED at https://www.law.cornell.edu/regulations/california/5-CCR-11316 :
   "All notices and other communications to parents required or permitted by these regulations must be provided in English and in the parents'
   primary language to the extent required under Education Code section 48985." (Title 5, "Language of Parental Notice"; amended 2018.)
3. **Education Code 48980** — Annual Notification of Parent Rights. SECONDARY (FindLaw, current as of Jan 1, 2026):
   https://codes.findlaw.com/ca/education-code/edc-sect-48980/ (official: leginfo, same URL pattern with sectionNum=48980, blocked to scripts).
   Supports: (a) "At the beginning of the first semester or quarter of the regular school term, the governing board of each school district shall notify the parent or guardian of a minor pupil..."
   FIX (Dec 13): EC 48980 has NO translation duty. The duty is EC 48985(a) + 5 CCR 11316; 48980 is only the notice being checked.
   CAUTION: the text of 48980 itself does NOT mention translation or 48985. The translation duty reaches this notice through 48985(a) ("all notices")
   and 5 CCR 11316. Say it that way; do not claim 48980 requires translation.
4. **California State Auditor report 2005-137**, "California Public Schools: Compliance With Translation Requirements Is High for Spanish but
   Significantly Lower for Some Other Languages", October 2006. VERIFIED from the PDF https://www.bsa.ca.gov/pdfs/reports/2005-137.pdf (64 PDF pages).
   - PDF p.6 (printed page 1, Results in Brief): describes EC 48985 enacted 1976; 15% rule.
   - PDF p.19 (Table 1 page): "our survey indicates that schools are providing Spanish translations for 4,136, or 91 percent, of the 4,534 notices
     for which we received responses ... schools are providing Mandarin and Hmong translations for only 54 percent and 48 percent, respectively,
     of the notices for which we received a response."  Same sentence also on PDF p.7 (printed page 2). Appendix Table A.1 has the per-language counts.
   - Numbers confirmed: Spanish 91%, Mandarin 54%, Hmong 48%. Careful wording: these are survey results about NOTICES in 2006 (schools that
     answered), not "schools" and not today. Say "in 2006 the State Auditor found...".
   - Also in the PDF (p.19, Table 1): in 2004-05 data, 5,721 school-language pairs >=15% (Spanish 5,165 = 90.3%; Cantonese 131; Vietnamese 126; Mandarin 76; Hmong 61).
5. **CDE Clearinghouse for Multilingual Documents** — NOT VERIFIED. https://www.cde.ca.gov/sp/el/er/translations.asp and /sp/el/er/ both sit behind a bot check
   (Radware CAPTCHA) for scripts; I did not try to get around it. The auditor report (PDF p.6) mentions "an electronic clearinghouse for multilingual documents,
   but it has not achieved much participation from school districts" (2006 wording). ACTION: Vedhanth opens the CDE page in a browser, copies the
   page title + URL into this file before it is cited.
6. **CDE language group data** (EL and FEP counts by school and language, and Census Day enrollment) — files downloaded by Vedhanth in a browser on
   Dec 13-14, 2026 (CDE's page sits behind a bot check, so no script fetched them): `elsch25.txt` (CDS, LC, LANGUAGE, TOTAL_EL),
   `fepsch25.txt` (CDS, LC, LANGUAGE, TOTAL), `cdenroll2526.txt` (TOTAL_ENR per school). Kept outside git in `~/Hackathons/_data/fairnotice/raw/`.
   VERIFIED year = 2025-26: summed by school, `elsch25.txt` equals the 2025-26 enrollment file's own English-learner rows (SG_EL) for all
   9,923 schools (925,907 students statewide). See docs/THRESHOLD-CHECK.md. The CDE page title/URL are still not copied here (NOT VERIFIED page text).
7. **Fremont USD's own published threshold table** — local copy Hack4Service/_research/cde/fremont-threshold.csv (+ fremont-threshold-source.html).
   Used only to check the engine: all 20 Fremont schools on its list match the engine's counts exactly (docs/THRESHOLD-CHECK.md section 3).
   Original URL is in that source html; not re-checked here.
8. **Devpost rule pages** — see RULES.md for exact URLs.

## Spoken language (CDE) to written language (notices) — the whole map

CDE counts the language a student speaks. A notice is written in one language. The map below turns CDE's labels into the written
language a district would post; every label not in the table is written under its own name (for example "Vietnamese", "Armenian",
"Korean", "Russian"). The same table is in `pipeline/publish/publish.py` (WRITTEN) and `lib/schema/common.ts` (WRITTEN_LANGUAGE);
a test fails if the two differ. Short names such as "Mandarin" are what the crawler or an older file may call a language.

| CDE label (or short name) | Written language |
|---|---|
| Spanish; Castilian | Spanish |
| Mandarin | Chinese |
| Cantonese | Chinese |
| Mandarin (Putonghua) | Chinese |
| Mandarin Chinese (Putonghua, Guoyu) | Chinese |
| Yue Chinese (Cantonese) | Chinese |
| Chinese (Other Chinese languages) | Chinese |
| Chinese (Simplified) | Chinese |
| Chinese (Traditional) | Chinese |
| Filipino | Tagalog |
| Filipino (Pilipino or Tagalog) | Tagalog |
| Pilipino | Tagalog |
| Filipino; Pilipino | Tagalog |
| Panjabi; Punjabi | Punjabi |
| Persian (Farsi) | Farsi |
| Pushto; Pashto | Pashto |
| Khmer, Central Khmer | Khmer |
| Hmong; Mong | Hmong |
| Haitian; Haitian Creole | Haitian Creole |
| Otomian languages (Mixteco) | Mixteco |

Choices I made, so they can be checked:
- All the "Chinese" labels (Mandarin, Cantonese, other) become one written language, Chinese, because district notices say "Chinese" and do not split
  Traditional and Simplified in a way the crawler can read. Two CDE labels at one school (Mandarin and Cantonese) add up only when each one is already at 15% alone. I follow the law's wording ("a single primary language"): a school where Mandarin is 10% and Cantonese is 8% is NOT counted, even though together they would pass 15%. A merged-first count would add about 54 more school-Chinese pairs. That is a judgment call, so I chose the narrower, literal reading.
- Planner decision (Dec 15): the literal "single primary language" rule for Chinese stays. /method says so too.
- Filipino is counted by CDE; notices are written in Tagalog.
- Not mapped on purpose (kept under CDE's own name): Taishanese, Taiwanese and Chaozhou (spoken Chinese varieties, but I did not want to guess
  which written Chinese a district posts), "Philippine languages" and "Mayan languages" (CDE family labels).
- Not counted as languages at all: CDE's catch-all rows "Uncoded languages (Other non-English languages)", "Undetermined" and "Multiple languages".
  EC 48985 says "a single primary language".
- Ignored CDE rows: school code 0000000 (a whole district) and 0000001 (not a school).
- Family labels left unmapped (CDE's file names a language family, not one language, so no written language is guessed). They are listed here and
  stay "Can't tell" because no link can be matched to them: "Philippine languages" at San Mateo County Office of Education and Jefferson Union High
  (2 district-language pairs), "Mayan languages" at Oakland Unified (1 pair). Taishanese, Taiwanese and Chaozhou are in no published pair.

## Link only (Found, second kind) — job 440, Dec 15, 2026
A file I did not open can still count as **Found (link only)**. Every one of these must be true:
1. The file is a robots.txt-skipped file, or a web page whose school year came from the link. An opened PDF never counts this way.
2. A link on the district's own page (found via the district page, not a sitemap) points to it, and its kind is annual parent rights notice or handbook
   (a uniform complaint form never counts; a handbook link that names another audience or a program, like ELP, athletics, staff, volunteers, extended-learning, special education or dual immersion, does not count; a skipped handbook is not opened, so this is judged on the link words alone and is the weakest part of the rule).
3. The link text or the file name spells out the language ("Spanish", "español", "Mandarin"...), not a short code like "sp" or "es".
4. The link text or the file name carries a 2026-27 or 2025-26 school year ("2026-27", "2026-2027", "26-27").
An opened file always wins: if an opened file shows the language, the finding is "opened". Link-only findings carry `evidenceBasis: "link-only"`
(the older `evidence` field was already the list of proofs, so the new field is `evidenceBasis`). A link-only English notice does NOT
turn "Can't tell" into "Not found online": that answer still needs an English notice I opened. Rule lives in pipeline/publish/publish.py
(`link_only_ok`) and is written again, separately, in scripts/recount-full.py.
