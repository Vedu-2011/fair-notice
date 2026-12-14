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
6. **CDE language group data** (EL and FEP counts by school and language, and Census Day enrollment) — NOT VERIFIED page text.
   https://www.cde.ca.gov/ds/ad/filesenrolllc.asp is behind the same bot check. What the engine expects (from _research/threshold.py, which ran on real files earlier):
   `elsch25.txt` (columns CDS, LC, LANGUAGE, TOTAL_EL), `fepsch25.txt` (CDS, LC, LANGUAGE, TOTAL), `cdenroll2526.txt` (TOTAL_ENR per school). The
   enrollment file is in Hack4Service/_research/cde/. The EL and FEP 2025-26 files are NOT yet in ~/Hackathons/_data/fairnotice/raw/.
7. **Fremont USD's own published threshold table** — local copy Hack4Service/_research/cde/fremont-threshold.csv (+ fremont-threshold-source.html).
   Used only to check the engine (see ../threshold/compare.md). Original URL is in that source html; not re-checked here.
8. **Devpost rule pages** — see RULES.md for exact URLs.
