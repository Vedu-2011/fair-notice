# Fair Notice re-check, Dec 25, 2026: PARTIAL, do not quote as final

**Stopped at 92 of 120 blind checks** (2:36 PM PT). Free disk went under this job's 8 GB floor twice: once on the MacBook at 72 checks,
once on the Mac mini at 92. Every checker is an AI (Claude). No person checked anything here. Nothing on the site was changed.

**The 20 live "Not found online" answers so far:** 12 confirmed by two checkers. 2 may be wrong (R06, R47), still open.
5 have one checker saying "not there". 1 was not opened. So the final count of wrong ones is **not known yet**.

## Where each group stands
| Fair Notice says | Pairs | Both say posted | Both say not there | Both can't settle | One checker only | Not opened | Disagree |
|---|---|---|---|---|---|---|---|
| Not found online | 20 | 0 | 12 | 0 | 6 (1 posted, 5 not there) | 1 | 1 (R06) |
| Found | 20 | 13 | 0 | 0 | 3 (2 posted, 1 can't settle) | 4 | 0 |
| Can't tell | 20 | 5 | 3 | 4 | 7 (2 posted, 3 not there, 2 can't settle) | 1 | 0 |

No percentages or ranges: which pairs finished depends on where the run stopped, and SCORING.md needs every pair settled first.

## All 20 "Not found online" answers
| Pair | District | Language | Checker a | Checker b | State |
|---|---|---|---|---|---|
| R01 | Orchard Elementary | Spanish | not there | - | needs b |
| R02 | Olive Grove Charter, Santa Barbara | Spanish | not there | not there | confirmed |
| R06 | Saugus Union | Spanish | can't settle | **posted, opened** | **may be wrong**, needs a third checker |
| R16 | Chowchilla Union High | Spanish | not there | not there | confirmed |
| R20 | Dunham Elementary | Spanish | not there | not there | confirmed |
| R23 | Alpine County Office of Education | Spanish | not there | not there | confirmed |
| R25 | Belmont-Redwood Shores Elementary | Chinese | not there | not there | confirmed |
| R29 | El Tejon Unified | Spanish | not there | not there | confirmed |
| R32 | Olive Grove Charter, Orcutt/Santa Maria | Spanish | not there | not there | confirmed |
| R33 | Anderson Union High | Spanish | not there | not there | confirmed |
| R37 | Irvine Unified | Spanish | not there | not there | confirmed |
| R40 | Irvine Unified | Chinese | not there | - | needs b |
| R42 | Santa Cruz County Office of Education | Spanish | - | - | not opened |
| R43 | Big Oak Flat-Groveland Unified | Spanish | not there | not there | confirmed |
| R46 | Los Angeles County Office of Education | Hebrew | not there | not there | confirmed |
| R47 | Los Angeles County Office of Education | Spanish | - | **posted, opened** | **may be wrong**, needs a |
| R49 | Alameda County Office of Education | Chinese | not there | - | needs b |
| R50 | Olive Grove Charter, Lompoc | Spanish | not there | - | needs b |
| R57 | Woodville Union Elementary | Spanish | - | not there | needs a |
| R60 | Watsonville Prep | Spanish | not there | not there | confirmed |

"Not there" means the checker looked in several places within 20 pages and did not find it. It is not proof that no file exists.

## The two that may be wrong
The fresh second look at these links was **not done**, so do not change either row yet.

**R06 Saugus Union, Spanish** (`findings.json` row: districtCds 19649980000000, Spanish)
- Link: https://wsos-cdn.s3.us-west-2.amazonaws.com/uploads/sites/122/Cedarcreek-Handbook-and-Annual-Notifications-Spanish.pdf
- Listed on: https://cedarcreek.saugususd.org/
- Line: "El Manual y la Notificación Anual de SUSD para el año escolar 2026-2027 tiene como"
- What it is: one school's file with the district's own 2026-27 Spanish notice inside. The checker saw only English on the main district pages.
- The other checker could not settle it. It saw a second one: Rio Vista Elementary's page (https://riovista.saugususd.org/) lists
  "School Site Handbook and Annual Notifications - Spanish", no year shown, and its 20 pages ran out before it could open the file.
- Likely reason it was missed (my reading, not traced): it sits on a school's page, not the main district site.

**R47 Los Angeles County Office of Education, Spanish** (row: districtCds 19101990000000, Spanish)
- Link: https://www.lacoe.edu/content/dam/lacoeedu/documents/educationalprograms/lacoe-schools/resources/Annual%20Notification.Report.Spanish.2025-2026.pdf
- Listed on: https://www.lacoe.edu/education/lacoe-schools
- Line: "conformidad con el Código de Educación del Estado de California (CE) Artículo (§) 48980."
- What it is: last year's (2025-26) notice. The same page has 2026-27 in English only, so under a "2026-27 only" rule it is not a miss.
- Known reason: bench/notfound-causes.md, cause E (F62 LACOE): the page that links the file was never visited.

## Plain chatbot
All 60 answers are saved in chatbot/ (Claude Opus 5.6, web search only, one try each). **They are not scored**: there is no finished key.
The saved `webSearches` field is not a reliable count of searches.

## To finish
1. `todo.py` lists the 28 blind checks left. Do the 8 for the 20 first: R01 b, R40 b, R42 a, R42 b, R47 a, R49 b, R50 b, R57 a.
   Give each to a fresh subagent with CHECKER-RULES.md. Saved answers are never redone.
2. Third checker for R06 and any other disagreement (THIRD-CHECKER-RULES.md).
3. Link check: links-input.json has 215 links (25 cited by Fair Notice, 192 given by the chatbot, 2 by both). Save links-checked.json
   as a list of {pair, link, result, and for a RIGHT one: year, evidence}.
4. A fresh subagent reads the 60 chatbot answers and saves chatbot-read.json as a list of {pair, says: posted | not posted | can't tell}.
5. A fresh second look at R06, R47 and any new "posted" answer, saved in second-look.json as {pair, confirmed}.
6. `score.py` prints every table. score.json now holds an unfinished run: do not quote it. Then replace this file.
Run 4 checkers at a time and check free disk before each batch. `.venv` and `_state` (saved pages, on the Mac mini) are kept for this.
