# THRESHOLD-CHECK — the 15% engine on the real CDE files

Made by `pipeline/threshold/check_report.py` (rerun it to refresh). Files: `elsch25.txt`, `fepsch25.txt`, `cdenroll2526.txt`
(downloaded by Vedhanth from CDE DataQuest; kept outside git in `~/Hackathons/_data/fairnotice/raw/`).

## 1. Which school year is it? 2025-26

The EL and FEP files do not say their year inside. The 2025-26 enrollment file has its own English-learner rows
(reporting category `SG_EL`). Adding up `elsch25.txt` by school and comparing:

| Check | Result |
|---|---|
| Schools in `elsch25.txt` | 9,923 |
| Schools with an `SG_EL` row in the 2025-26 enrollment file | 9,923 |
| Schools where the two English-learner totals are exactly equal | 9,923 of 9,923 |
| Statewide English learners, `elsch25.txt` | 925,907 |
| Statewide English learners, 2025-26 enrollment file | 925,907 |

Every school matches to the student, so `elsch25.txt` is the 2025-26 year. (`fepsch25.txt` has the same CDS codes and layout; its
year is not checked a second way.)

## 2. The numbers

| What | Number |
|---|---|
| Statewide English learners (all languages, all grades) | 925,907 |
| Statewide FEP students | 1,158,834 |
| Schools with Census Day enrollment | 9,946 |
| School-language pairs at 15% or more (EL + FEP, one non-English language, over Census Day enrollment; CDE labels, before any labels are merged into one written language) | 6,546 |
| Schools with at least one such language | 6,370 |
| Districts with at least one such language | 713 |
| District-language rows | 825 |
| Different languages (CDE labels) | 25 |
| Pairs where a count was hidden by CDE | 0 |
| Pairs at schools under 50 students (kept, flagged) | 344 |

Not counted as languages: all languages, all other, all other languages, english, multiple languages, other, other non-english languages, total, uncoded languages (other non-english languages), undetermined, unknown.

### Top 15 languages by school-language pairs

| # | CDE language label | Pairs |
|---|---|---|
| 1 | Spanish; Castilian | 6,066 |
| 2 | Mandarin Chinese (Putonghua, Guoyu) | 163 |
| 3 | Vietnamese | 99 |
| 4 | Yue Chinese (Cantonese) | 59 |
| 5 | Armenian | 42 |
| 6 | Persian (Farsi) | 16 |
| 7 | Panjabi; Punjabi | 14 |
| 8 | Korean | 14 |
| 9 | Pushto; Pashto | 14 |
| 10 | Otomian languages (Mixteco) | 13 |
| 11 | Russian | 11 |
| 12 | Arabic | 5 |
| 13 | Hmong; Mong | 5 |
| 14 | Telugu | 5 |
| 15 | Chaldean Neo-Aramaic (Chaldean) | 3 |

Spanish alone is 92.7% of all pairs. The 2006 State Auditor report found the same shape
for 2004-05 (5,721 pairs; Spanish 90.3%).

## 3. Fremont Unified's own list vs the engine

Fremont USD posts its own table of schools at 15% (copy: `Hack4Service/_research/cde/fremont-threshold.csv`). Same school, same language,
same student counts?

| School | Language | Fremont EL / FEP / enrollment | Engine EL / FEP / enrollment | Fremont % | Engine % | Match |
|---|---|---|---|---|---|---|
| John Blacow Elementary | Spanish | 100 / 48 / 509 | 100 / 48 / 509 | 29.08% | 29.08% | yes |
| Brier Elementary | Spanish | 91 / 28 / 583 | 91 / 28 / 583 | 20.41% | 20.41% | yes |
| Lila Bringhurst Elementary | Mandarin | 162 / 183 / 1178 | 162 / 183 / 1178 | 29.29% | 29.29% | yes |
| Cabrillo Elementary | Spanish | 75 / 14 / 264 | 75 / 14 / 264 | 33.71% | 33.71% | yes |
| Centerville Middle | Spanish | 142 / 94 / 1540 | 142 / 94 / 1540 | 15.32% | 15.32% | yes |
| Joshua Chadbourne Elementary | Mandarin | 27 / 61 / 427 | 27 / 61 / 427 | 20.61% | 20.61% | yes |
| Glenmoor Elementary | Spanish | 74 / 10 / 550 | 74 / 10 / 550 | 15.27 % | 15.27% | yes |
| John Gomes Elementary | Mandarin | 32 / 47 / 417 | 32 / 47 / 417 | 18.94% | 18.94% | yes |
| Harvey Green Elementary | Mandarin | 30 / 28 / 375 | 30 / 28 / 375 | 15.47% | 15.47% | yes |
| William Hopkins Middle | Mandarin | 35 / 258 / 1433 | 35 / 258 / 1433 | 20.45% | 20.45% | yes |
| John M. Horner Middle | Mandarin | 44 / 193 / 1526 | 44 / 193 / 1526 | 15.53% | 15.53% | yes |
| Irvington High | Mandarin | 42 / 293 / 2141 | 42 / 293 / 2141 | 15.65 % | 15.65% | yes |
| John F. Kennedy High | Spanish | 153 / 146 / 1308 | 153 / 146 / 1308 | 22.86% | 22.86% | yes |
| Mission San Jose High | Mandarin | 38 / 360 / 1740 | 38 / 360 / 1740 | 22.87 % | 22.87% | yes |
| Mission San Jose Elementary | Mandarin | 28 / 36 / 406 | 28 / 36 / 406 | 15.76% | 15.76% | yes |
| Mission Valley Elementary | Mandarin | 27 / 36 / 390 | 27 / 36 / 390 | 16.15% | 16.15% | yes |
| Robertson High (Continuation) | Spanish | 39 / 25 / 162 | 39 / 25 / 162 | 39.51% | 39.51% | yes |
| G. M. Walters Middle | Spanish | 131 / 79 / 1105 | 131 / 79 / 1105 | 19.00% | 19.00% | yes |
| Warm Springs Elementary | Mandarin | 17 / 63 / 508 | 17 / 63 / 508 | 15.75 % | 15.75% | yes |
| Young Adult Program | Spanish | 6 / 4 / 59 | 6 / 4 / 59 | 16.95% | 16.95% | yes |

**Result: 20 of 20 schools on Fremont's list match the engine exactly (same counts).** The engine lists 20 Fremont school-language pairs; 0 are not on Fremont's list.

Percent differences of 0.01 are rounding only: Fremont rounds to two decimals, the engine keeps four and decides with whole numbers
(`EL + FEP` × 100 ≥ enrollment × 15), so a school at exactly 15.00% counts.

The engine's language labels are CDE's own words ("Mandarin Chinese (Putonghua, Guoyu)"); Fremont writes "Mandarin". Nothing else differs.
