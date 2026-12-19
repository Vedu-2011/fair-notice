# Handbook and school-site search (job owed3 / 600, Sat Dec 19, 2026)

**Short answer.** I searched parent and student handbooks, district pages and school websites for the 20 "Not found online" pairs on the live data.
**1 of the 20 flips to Found** (Saugus Union, Spanish). **2 more move to Can't tell** because a file that could be the Spanish copy exists but I could not open it.
**17 stay Not found online.** That is one more way to look; it is not proof that a notice was never sent. A district can send it on paper, by email or in a parent app, and every page on the site says so.

| | Before | After |
| --- | ---: | ---: |
| Found | 227 | **228** |
| Not found online | 20 | **17** |
| Can't tell | 556 | **558** |
| Spanish Found rate | 29.2% | 29.4% |

Source for "before" and "after": `public-data/live/manifest.json` (before = `origin/next`, after = this branch). An independent recount (`scripts/recount-full.py`, shares no code with the pipeline) gives the same 17 / 228 / 558.

## Why I did this
A language-access policy researcher (paraphrased by role, no name; see `docs/FEEDBACK.md`) said the notice should be online, but a district may put it inside a parent handbook, or only on its school sites. I had already read school sites in a pilot on the older 75-pair data (`SCHOOL-SITES-PILOT.md` on branch `fn5/school-sites-pilot`: 0 flips). This job does the handbook half, and repeats the school-site half for the 20 pairs now on the live data. The advice did lead to one real change (Saugus below) and to two more careful answers.

## What I searched, in plain steps
For each of the 20 pairs (18 districts; Olive Grove Charter is three districts):
1. **Pages the district crawl already read.** I reread them from the crawl's saved copies (no new requests) and listed every link to a PDF, Word file, Google Doc or flip-book whose link text or address mentions a notice, handbook, manual, parents or rights. The earlier crawl only followed links that looked like the annual notice. This one also takes handbooks and anything that is in the pair's language.
2. **Search leads.** For each of the 18 districts I added pages to read by hand (Orchard, Alpine and Olive Grove only had their home page): parent, handbook and forms pages I found with a web search (`pipeline/handbook/seeds.json`, with the page addresses). I followed one more click from them, to parent, handbook and forms pages on the same site. At most 14 new pages and 45 new files per district. Only 13 new pages were needed in all.
3. **School sites.** For every school at 15% or more in the pair's language, I used the school-site pages the pilot already saved (36 school sites read, 1,213 pages in all, district and school). 23 school units had no saved pages and no lead, so I did not read them.
4. **Open and classify every file.** Same code as the main crawl (`fncrawl.classify`): reads the text, finds the language (Lingua), the school year and the kind (annual notice, handbook, other). A handbook counts only if its own text shows the notice (it names Education Code 48980, or shows several of the notice's standard headings).
5. **Same rule as before.** A file counts for a pair only if I opened it, it is in the pair's language, it is the annual notice or a handbook with the notice inside, and its school year is 2026-27 or 2025-26 (`pipeline/handbook/rules.py`; the same test as `counts_as_annual` in `pipeline/publish/publish.py`). Code decides; no AI label is used.
6. **Polite.** robots.txt honored, one request a second per site, saved copies reused, a plain student-project user agent. Files robots.txt blocks are not opened (178 files). I did not try to get around any block.

## What I found
741 different files were looked at. 533 were opened and read. 178 were blocked by robots.txt. 30 could not be opened (timeouts, 401, 403, 404). 36 of the opened files were a current-year annual notice or handbook; 24 of those show the notice.

Per pair (the same table is in `docs/HANDBOOK-SEARCH-URLS.csv`, with every address):

| District | Language | Files looked at | Opened | Counts as the notice | Same language, but not enough |
| --- | --- | ---: | ---: | ---: | ---: |
| Alameda County Office of Education | Chinese | 54 | 25 | 0 | 0 |
| Alpine County Office of Education | Spanish | 31 | 31 | 0 | 0 |
| Anderson Union High | Spanish | 8 | 4 | 0 | 0 |
| Belmont-Redwood Shores Elementary | Chinese | 29 | 6 | 0 | 0 |
| Big Oak Flat-Groveland Unified | Spanish | 19 | 18 | 0 | 0 |
| Chowchilla Union High | Spanish | 26 | 4 | 0 | 0 |
| Dunham Elementary | Spanish | 22 | 17 | 0 | 0 |
| El Tejon Unified | Spanish | 34 | 33 | 0 | 1 |
| Irvine Unified | Chinese | 102 | 66 | 0 | 0 |
| Irvine Unified | Spanish | 102 | 66 | 0 | 0 |
| Los Angeles County Office of Education | Hebrew | 204 | 152 | 0 | 0 |
| Los Angeles County Office of Education | Spanish | 204 | 152 | 0 | 4 |
| Orchard Elementary | Spanish | 1 | 1 | 0 | 0 |
| SBE - Olive Grove Charter - Lompoc | Spanish | 39 | 39 | 0 | 0 |
| SBE - Olive Grove Charter - Orcutt/Santa Maria | Spanish | 39 | 39 | 0 | 0 |
| SBE - Olive Grove Charter - Santa Barbara | Spanish | 39 | 39 | 0 | 0 |
| SBE - Watsonville Prep | Spanish | 48 | 47 | 0 | 0 |
| Santa Cruz County Office of Education | Spanish | 63 | 30 | 0 | 1 |
| Saugus Union | Spanish | 48 | 48 | **1** | 0 |
| Woodville Union Elementary | Spanish | 15 | 14 | 0 | 2 |

"Files looked at" is the number of different files whose link was found. A district with a small number here (Orchard 1, Anderson 8) is a district where I found few pages to read; for those, "0" says less.

## The one flip: Saugus Union, Spanish
- File: `https://wsos-cdn.s3.us-west-2.amazonaws.com/uploads/sites/109/Annual-Notification-to-Parents-Guardians.pdf`
- I opened it and read it by hand. 48 pages. The cover reads "Annual Notification to Parents/Guardians 2025-2026" and "NOTIFICACIÓN ANUAL DE PADRES/TUTORES LEGALES 2025-2026". Each section heading is printed in both languages ("Table of Contents / Tabla de Contenido") and the Spanish text follows the English (for example, by a word count, pages 12-14, 23, 26, 34, 36 and 42-44 are almost all Spanish). It names Education Code 48980 on several pages.
- It sits on the same web storage as the district's other files (the 2026-27 handbook and calendar, the same `sites/109` folder).
- **What I could not show:** which Saugus page links to it. I found the address with a web search lead, so the notice row says `foundVia: web-search` and the evidence lists the address itself. The newest English file on that site is the 2026-27 handbook; this bilingual notice is for 2025-26, which still counts under the same rule as the rest of the data.
- `foundWhere` for this row: **district page** (it is a district-hosted notice file, not a handbook and not a school site).

## Files that moved a pair to Can't tell
These pairs say "Can't tell" now, because a file that reads like the Spanish copy exists and I could not read it. This is the same rule the main crawl already uses (`could_hold` in `pipeline/publish/publish.py`).
- **Chowchilla Union High, Spanish.** The district's page lists "Parent/Student Handbook - ENG" and "Parent/Student Handbook - SPAN". The English one opens (2025-26, shows the notice). The Spanish one is a Google Doc that asks for a sign-in (HTTP 401): `https://docs.google.com/document/d/12ZHSt-HiVmQ_lyxiSn7jtU0pyTmo48RcQUfy80K4jHA/edit?usp=sharing`, found on `https://www.chowchillahigh.org/apps/pages/index.jsp?uREC_ID=1040684&type=d&pREC_ID=1341472`. If it is shared the way the English one is, this pair may be Found; I cannot tell from outside.
- **Los Angeles COE, Spanish.** Three parent-student handbooks for schools it oversees could not be read: "2025-26 LALA Parent-Student Handbook - Spanish" (blocked by robots.txt), "Manual para Estudiantes y Padres" (server dropped the connection) and "Parent-Student Handbook (Spanish)" (timed out). All are in `docs/HANDBOOK-SEARCH-URLS.csv`. The Hebrew pair for LACOE stays Not found online.

## Same language, but not counted (near-misses)
All opened, all hand-checked by the first lines and school year printed in the file:
- **El Tejon Unified, Spanish.** `https://wsos-cdn.s3.us-west-2.amazonaws.com/uploads/sites/59/Annual-Notice-Spanish.pdf`, listed on the district's Education Resources page as "Annual Notice to Parents/Guardians - Spanish". 102 pages, in Spanish, but the cover says **2023-2024**. The English notice next to it is 2026-27. Not current, so it does not count.
- **Woodville Union Elementary, Spanish.** Two Spanish parent-student handbooks: `https://home.woodvilleschools.org/uploads/1/1/2/5/11259260/spanish_parent-student_handbook22-23.pdf` (2022-23) and `https://home.woodvilleschools.org/uploads/1/1/2/5/11259260/19-20_wes_p_s_handbook_spanish.pdf` (2019-20). The English handbook is 2025-26.
- **LACOE, Spanish.** Spanish handbooks for 2026-27 on school sites for Jardin de la Infancia (`https://9afe1423-8ddf-47af-92a5-babab133a9fa.filesusr.com/ugd/c7690d_4060728cd5b2408990c857ef8ccd4ac1.pdf`), Green Dot (`https://greendot.org/wp-content/uploads/2026/08/FY27_SPM_SPANISH-FINAL.pdf`) and Bridges Preparatory Academy (`https://www.bpacompton.org/_files/ugd/db2a16_df40a72557034e99bea131c8c1856b15.pdf`). Their text does not show the parent-rights notice (no Education Code 48980). A fourth file is Aspire's Spanish "Aviso Anual" about fentanyl, which is a different notice.
- **Santa Cruz COE, Spanish.** `https://santacruzcoe.org/wp-content/uploads/2021/07/parent_handbook_special_education_sp.pdf`. A special education handbook, no school year printed, uploaded in 2021. Not the annual notice.
- **Alameda COE, Chinese.** Yu Ming Charter (the school at 15% or more in Chinese) has a 2025-26 handbook, in English. Its Appendix A has the notice, in English. I found no Chinese copy. The one Chinese file that came up is a state attorney-general "know your rights" page, which is a different document.

## What this does not show
- I read what is reachable from the pages above. A notice behind a login, drawn by JavaScript (LACOE's resource table is one), or on a page I never reached is not seen.
- 178 files were blocked by robots.txt. I respected that and did not open them. Some of those may be the notice.
- 23 school units had no saved pages and no lead, so those school sites were not read. For Orchard (1 file) and Anderson (8) I found few pages to read.
- 4 of the pairs are Chinese or Hebrew; the search found nothing for those. That does not mean none exists.
- "Not found online" still means only: I did not find it on the district's website (or its handbooks and school sites). It is not a legal finding.

## What changed in the pipeline
- `pipeline/handbook/search.py` — the search. `rules.py` — what counts. `apply.py` — turns results into notice rows and a list of unopened files. `write_report.py` — the URL list and table. Results are saved in `pipeline/handbook/results/`.
- **New column `found_where`** on every Found row (`foundWhere` in `findings.json`): `district page`, `handbook` or `school site`. If more than one place has it, the district page wins, then a handbook, then a school site. Today, on the 228 Found rows: 133 district page, 95 handbook, 0 school site. (A handbook the main crawler found on a district page counts as `handbook`.)
- `publish.py` also reads two optional files next to `notices.jsonl`: `notices.handbook.jsonl` (the flip) and `health.handbook.json` (files I could not open). Without them, nothing changes.
- Live data re-published on this branch only: `findings.json`, `notices.json`, `manifest.json` (summary numbers) and the open-data export in `public/data/`. Not merged to `next` or `main`.

## How to run it again
```
FN_DATA_DIR=<scratch> python pipeline/handbook/search.py            # about 20 minutes, polite
python pipeline/handbook/apply.py <scratch>/handbook-search.json --report report.json \
  --notices-out notices.handbook.jsonl --health-out health.handbook.json
python pipeline/publish/publish.py   # with both files next to notices.jsonl
```

## Every address
`docs/HANDBOOK-SEARCH-URLS.csv` has one row per file per pair (1,127 rows): district, language, where found, what I decided and why, kind, school year, languages read, opened yes/no, link text, the page it was found on, and the address.

## Known limits (from my own review of this search)

- A Not found answer here means "I did not see the notice in the files I could open." It does not mean the district never sent it. Posting online is not the only way to send a notice.
- The search opens at most 45 new files per district and 10 per school site. A file past that limit was not opened and is not listed.
- If a page I was pointed to could not be read (blocked, timed out), the files behind it were not looked at.
- A scanned or image-only PDF has no text I can read, so it cannot show the notice even when it is there.
- Link names for Vietnamese, Korean, Arabic, Tagalog and Russian are matched by the English word only, so an "unopened file" in those languages can be missed. The pairs I searched were Spanish, Chinese and Hebrew, which the link-name matching covers.
- A file counts for a language when that language is at least 15% of its text. An English handbook with a long Spanish section can count; I read every file that flipped a pair by hand.
- When a file came from a web search lead, it is labelled by the place the lead pointed to, which can be a school site written as "district page".
- 0 files in the saved results had been downloaded by an older crawl against robots.txt. The search now treats any such file as blocked anyway (`pipeline/handbook/honor_overrides.py`).
