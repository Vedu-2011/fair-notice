# Fair Notice re-check, Dec 25, 2026: PARTIAL, do not quote as final

**Stopped at 72 of 120 blind checks** (1:38 PM PT). The Mac's free disk fell to 5.4 GB, under this job's 9 GB floor.
Every checker is an AI (Claude). No person checked anything here. Nothing on the site was changed.

**The 20 live "Not found online" answers so far:** 7 confirmed by two checkers, 2 look wrong (one checker each, second look not done),
7 have one checker saying "not there", 4 were not opened. So the final count of wrong ones is **not known yet**.

## Where each group stands
| Fair Notice says | Pairs | Both say posted | Both say not there | Both can't settle | One checker only | Not opened | Disagree |
|---|---|---|---|---|---|---|---|
| Not found online | 20 | 0 | 7 | 0 | 9 (2 posted, 7 not there) | 4 | 0 |
| Found | 20 | 8 | 0 | 0 | 6 (all posted) | 6 | 0 |
| Can't tell | 20 | 4 | 3 | 2 | 9 (2 posted, 3 not there, 4 can't settle) | 2 | 0 |

No percentages or ranges: which pairs finished depends on where the run stopped, and SCORING.md needs every pair settled first.

## All 20 "Not found online" answers
| Pair | District | Language | Checker a | Checker b | State |
|---|---|---|---|---|---|
| R01 | Orchard Elementary | Spanish | not there | - | needs b |
| R02 | Olive Grove Charter, Santa Barbara | Spanish | not there | - | needs b |
| R06 | Saugus Union | Spanish | - | **posted, opened** | **may be wrong**, needs a |
| R16 | Chowchilla Union High | Spanish | not there | not there | confirmed |
| R20 | Dunham Elementary | Spanish | - | - | not opened |
| R23 | Alpine County Office of Education | Spanish | not there | not there | confirmed |
| R25 | Belmont-Redwood Shores Elementary | Chinese | not there | not there | confirmed |
| R29 | El Tejon Unified | Spanish | not there | not there | confirmed |
| R32 | Olive Grove Charter, Orcutt/Santa Maria | Spanish | not there | - | needs b |
| R33 | Anderson Union High | Spanish | not there | - | needs b |
| R37 | Irvine Unified | Spanish | not there | not there | confirmed |
| R40 | Irvine Unified | Chinese | not there | - | needs b |
| R42 | Santa Cruz County Office of Education | Spanish | - | - | not opened |
| R43 | Big Oak Flat-Groveland Unified | Spanish | not there | not there | confirmed |
| R46 | Los Angeles County Office of Education | Hebrew | not there | not there | confirmed |
| R47 | Los Angeles County Office of Education | Spanish | - | **posted, opened** | **may be wrong**, needs a |
| R49 | Alameda County Office of Education | Chinese | not there | - | needs b |
| R50 | Olive Grove Charter, Lompoc | Spanish | - | - | not opened |
| R57 | Woodville Union Elementary | Spanish | - | not there | needs a |
| R60 | Watsonville Prep | Spanish | - | - | not opened |

"Not there" means the checker looked in several places within 20 pages and did not find it. It is not proof that no file exists.

## The two that may be wrong
The fresh second look at these links was **not done**, so do not change either row yet.

**R06 Saugus Union, Spanish** (`findings.json` row: districtCds 19649980000000, Spanish)
- Link: https://wsos-cdn.s3.us-west-2.amazonaws.com/uploads/sites/122/Cedarcreek-Handbook-and-Annual-Notifications-Spanish.pdf
- Listed on: https://cedarcreek.saugususd.org/
- Line: "El Manual y la Notificación Anual de SUSD para el año escolar 2026-2027 tiene como"
- What it is: one school's file with the district's own 2026-27 Spanish notice inside. The checker saw only English on the main district pages.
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
1. `todo.py` lists the 48 blind checks left. Give each to a fresh subagent with CHECKER-RULES.md. Saved answers are never redone.
2. Third checker for any disagreement, then the link check and the reading of the chatbot answers (LINK-RULES.md, SCORING.md).
3. A fresh second look at R06, R47 and any new "posted" answer. Then score, and replace this file.
Run about 4 checkers at a time, not 12, and check free disk before each batch. `.venv` and `_state` (saved pages) are kept for this.
