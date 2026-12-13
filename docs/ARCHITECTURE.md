# Fair Notice — architecture (owed1 lead, Dec 12, 2026)

## One sentence
For every California district, Fair Notice works out which languages its parent notices must also be written in
(EC 48985, the 15% rule), checks whether its Annual Notification of Parent Rights (EC 48980) is posted online in each
of those languages, and checks whether each posted PDF can be read by a screen reader.

## Pipeline → one published JSON set → site

```
CDE files (enrollment, EL + FEP by language by school)        district + school websites
          │                                                            │
  pipeline/threshold/  (15% engine, Python)                 pipeline/crawl/  (crawler, Python)
          │  LanguageNeed rows                                         │  Notice rows (+ PDF checks)
          └──────────────────────┬─────────────────────────────────────┘
                     pipeline/decide/  (code decides the verdict; AI only proposes labels)
                                 │  Finding rows
                     pipeline/publish/ → validates against lib/schema (zod) → public-data/<set>/
                                 │
                     Next.js site reads public-data/$FN_DATA/ at build time (FN_DATA=sample|live)
```

- The crawler (owed2, now in `~/Hackathons/_data/fairnotice/crawl/`) and the 15% engine (owed3, now in
  `~/Hackathons/_data/fairnotice/threshold/`) get moved into `pipeline/` later by a planner job.
- Raw downloads (CDE files, PDFs, crawl caches) never go in git. They live in `~/Hackathons/_data/fairnotice/`.
- AI labeling (is this the annual notice? which language? which year?) runs with headless `claude -p --model haiku`,
  logged per item. It only proposes; code decides the verdict and a validator proves it.

## The published set: `public-data/<set>/`
| File | Contents | zod type (lib/schema/) |
|---|---|---|
| manifest.json | set name, madeUp flag, publish time, CDE data year, check dates, sources | `Manifest` |
| districts.json | cds (14 digits, ends 0000000), name, county, enrollment, source | `District` |
| schools.json | cds, districtCds, name, enrollment, source | `School` |
| language-needs.json | level (school/district), cds, districtCds, language, el, fep, enrollment, percent, meetsThreshold, source {file, year} | `LanguageNeed` |
| notices.json | id, districtCds, kind, languageClaimed, languageDetected, schoolYear, url, foundVia, checkedAt, pdf {tagged, hasText, langSet, titleSet, pages, verapdf?} | `Notice` |
| findings.json | districtCds, language, verdict (Found / Not found online / Can't tell), reason, evidence[] | `Finding` |

Rules the validator enforces (see `lib/schema/*.ts`, tests in `tests/schema/`):
- `percent` must equal `(el + fep) / enrollment × 100`, and `meetsThreshold` must equal `percent ≥ 15`.
- Verdict words are only Found / Not found online / Can't tell.
- "Found" needs a notice as evidence; "Not found online" needs at least one page that was checked.
- Every school, need, notice and finding points at a real district; every evidence noticeId points at a real notice;
  one finding per (district, language).
- "Screen-reader ready" = PDF is tagged AND has real text (`screenReaderReady`). Language set and title set are shown too.

The site never types a number: every count on every page is computed from these files (`lib/data/`).

## Site
- `/` — one-sentence headline, search a district or school, statewide numbers computed from the data.
- `/district/[cds]` — each required language → verdict, posted document links, PDF screen-reader checks,
  "What this means / what a parent can do", and the not-the-whole-story note.
- `/method` — the law (EC 48985, 5 CCR 11316 quoted with citations), how the 15% is computed, how notices are found, limits.
- Every page footer: data dates + "Posting online is not the only way a district can send notices."
- `FN_DATA=sample` (default) shows a "made-up sample data" banner on every page.

## Folder ownership (3 lanes)
| Lane | Folder / branch | Owns |
|---|---|---|
| owed1 (lead) | ~/Hackathons/Hack4Service · `next` (+ feat/*) | app/, components/, lib/ (incl. lib/schema/), public-data/sample/, docs/ARCHITECTURE.md, tests/ui/, tests/schema/, shared files (package.json, lockfile, next.config.ts, globals.css, layout.tsx, tsconfig, playwright/vitest config) |
| owed2 | ~/Hackathons/_worktrees/fair-notice--b · `lane-b` | pipeline/crawl/, tests for it (Python) |
| owed3 | ~/Hackathons/_worktrees/fair-notice--c · `lane-c` | pipeline/threshold/, pipeline/decide/, docs drafts the planner names |
| (planner job) | — | pipeline/publish/ + public-data/live/ (the first live publish) |

A schema change is a lead change: ask on BOARD, the lead edits lib/schema/ and the pipeline follows.
