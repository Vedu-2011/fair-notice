# School-website pilot — do "Not found online" pairs flip if I read school sites? (job fn5/560, Fri Dec 18, 2026)

Draft for the planner. Docs only. **No verdict on the site was changed** and nothing in `public-data/` was touched.
Source of the idea: advice from a language-access researcher (paraphrased by role, no name; log it in `docs/FEEDBACK.md`): schools sometimes post the notice on the school's own site, not the district's.

## The answer in one line
**0 of 75.** For the 75 district + language pairs that say "Not found online" on the live data, none flips to Found because a school's own website has the notice. I could read at least one school site for only **28 of the 75** pairs, so this is a result for those 28, not for all 75 (limits below).

## The numbers (all counted from files, scratch run on Dec 18, 2026)
| Step | Count |
|---|---|
| "Not found online" pairs on live data (`public-data/live/findings.json`, published Dec 17) | **75** (54 Spanish, 5 Chinese, 3 Pashto, 2 each Punjabi / Farsi / Chaldean, 1 each Hebrew / Japanese / Russian / Ukrainian / Arabic / Telugu / Mixteco) |
| Schools at 15% or more for that pair's language (`language-needs.json`, 2025-26 CDE files) | **355 schools** (359 school-language rows) |
| Of those, schools with a website in the CDE public schools directory (`WebSite` field) | **253** (the other 102 list none) |
| ...of those, the "school site" is just the district's own site (already checked by the district crawl) | 77 |
| School sites of their own that I tried to read | **176** |
| ...read OK | **99 sites, about 1,760 pages** |
| ...could not read | **77** (39 blocked by robots.txt and left unopened, 25 timed out, 9 refused with 403, 2 gave 404, 1 redirect loop, 1 read error) |
| Documents opened and classified | 183 |
| Schools with a **current-year English** notice or handbook-with-notice on their own site | 17 (in 6 pairs) |
| **Pairs flipped to Found by a school site** (current year, in the pair's language) | **0** |
| Pairs with something possible but too old to count | 2 (see below) |

How the 75 pairs split by what I could read:
- 16 pairs: no school at 15%+ lists a website. Nothing to check.
- 20 pairs: the schools' sites are the district's own site. Nothing new beyond the district check.
- 11 pairs: the schools have their own sites but every one was unreadable (robots.txt, timeouts, 403).
- **28 pairs: at least one school's own site was read** (19 Spanish, 2 Chinese, 2 Chaldean, 1 each Hebrew, Arabic, Pashto, Farsi, Punjabi).

## The two near-misses (neither counts)
Both are on a school site, in Spanish, and both are old. I opened them and searched the text.
1. **Lennox, Spanish** — Lennox Mathematics, Science and Technology Academy: `http://lennoxacademy.org/wp-content/uploads/2024/04/1920-Annual-Notifications-LMSTA-UPD.pdf`. Annual notifications in English and Spanish, but the school year on it is **2019-20**. Not current.
2. **Jurupa Unified, Spanish** — two Spanish parent handbooks, both **2023-24** (the text says so):
   - Pedley Elementary: `https://jurupausd.org/schools/PedleyElementary/Documents/Spanish 23- 24 student parent handbook .pdf`
   - Mission Middle: `https://jurupausd.org/schools/MissionMiddleSchool/Documents/MMS Parent Handbook Spanish.pdf`
   - They mention EC 48980 only inside single rules (acceptable technology use, sexual harassment notice). They are not the full annual notice, and they are two years old.

Newer Spanish handbooks exist on other school sites (2025-26 and 2026-27): Rustic Lane Elementary, Pacific Avenue Academy of Music and Sunnyslope Elementary (all Jurupa), and Bridges Preparatory Academy, Animo City of Champions Charter High and Jardin de la Infancia (all listed under the Los Angeles County Office of Education). The classifier said none of the six contains the parent-rights notice. I checked three by hand (Rustic Lane, Pacific Avenue, Bridges Prep): no "48980", no "aviso anual", no "notificación anual". I did not hand-check the other three.

## What this does and does not tell you
- It answers the researcher's question for the part I could read: **where a school's own site was readable, it did not hold the missing translation.**
- It does **not** show the notice was never sent. A school can send it on paper, by email, in a parent app or a login-only portal. The crawler sees none of that. Every page of the site already says this.
- It cannot speak for the **47 pairs** where I read no school site of their own (16 with no website listed, 20 where the school site is the district site, 11 where every school site failed).
- I did **not** try to clear the 39 robots.txt blocks (16 `trusd.net` school sub-sites, 5 `gcccharters.org`, 4 `dusd.k12.ca.us`, 4 `iusd.org`, 3 `magnoliapublicschools.org`, 7 others) — I honor robots.txt.
- The 16 `jurupausd.org/schools/...` timeouts are likely load, not a dead site: the site answered a normal request from this Mac the same afternoon. I retried them once, slowly (2 at a time), and they timed out again. So Jurupa's own school pages are only partly read (one school was partly read, 7 pages). This is the biggest hole, because Jurupa is one of the Spanish pairs.
- The classifier is the same one the district crawl uses. It is not perfect; I read the Spanish hits and near-misses myself. I did not hand-read every one of the 183 documents.
- Directory websites can be stale, and a few listed sites are district pages with a school sub-path (I stayed inside the school's own path for those).

## How I did it (so it can be repeated)
- Pairs: `public-data/live/findings.json`, verdict "Not found online" (75).
- Schools: `language-needs.json` rows with level "school" and `meetsThreshold` for the pair's district and language.
- Websites: the CDE public schools directory file (`pubschls.txt`, `WebSite` column).
- Crawl: same crawler as the district check (`pipeline/crawl/fncrawl`), run from the scratch folder so nothing else was touched. robots.txt honored, 1 request per second per host, user agent `FairNoticeResearch/0.1 (student project)`. **Cap per school: 28 pages + 2 sitemap files + 10 documents = at most 40 requests** (robots.txt lookups not counted). Largest crawl that ran: 28 pages.
- Rule for a flip: a PDF or page classified as the annual parent-rights notice (or a handbook that holds it), in the pair's language, for school year 2025-26 or 2026-27. Language named only in a link or file name goes to "maybe", not to Found.
- Cost: $0 (no paid API). Scratch files: `~/Hackathons/_data/fairnotice/work/fn5-schools/` — `pilot.py` (crawl, classify), `report.py`, `results.json` (every pair, every near-miss), `targets.json` (the 359 school-language rows). Hand-check PDFs are in `spot/`.

## If the planner wants one line in the Devpost
Plain and true to the numbers:
> "A language-access researcher told me schools sometimes post the notice on their own sites, so I tried it. For 28 of the 75 'Not found online' pairs I read at least one school's own website; none had the notice in the missing language for this school year. For the other 47, school sites were missing, were the district's site, or blocked or timed out, so I can't say."

Do not write that the researcher's advice "changed the results" — it didn't change a single verdict. If it is used, log it in `docs/FEEDBACK.md` (who by role, date, what they said, quote permission, what I did: ran a 176-site pilot, 0 flips).

## Questions for the planner (nothing waits on these)
1. Use the line above in the Devpost, or leave it out? (Ryze closes tonight 11:45 PM PT; the pilot changes no number on the site.)
2. Want the 16 Jurupa school sites retried later at a slower pace? It is a few minutes of work, but Jurupa can only change the result if it posts a Spanish notice on a school page.
