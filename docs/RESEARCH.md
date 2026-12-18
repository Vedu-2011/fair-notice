# RESEARCH — the /research page and how to study Fair Notice (fn5, job 530, Thu Dec 17, 2026)

Why it exists: Vedhanth writes to researchers (accessibility, language access, education policy). `/research` and `/es/research`
show them what was measured, how sure it is, and what a study could add. It says nothing the data files do not say.

## Where every number on /research comes from
Nothing is typed into the page. `lib/content/research.ts` (`buildResearchFacts`) reads:

| What the page shows | Read from |
|---|---|
| Pairs, Found / Not found online / Can't tell, districts crawled, schools at 15%, AI-labeled documents, AI-dependent answers, robots.txt files not opened, districts not crawled | `public-data/<set>/manifest.json` (`summary`, `ai`) |
| Check dates, sources (CDE files and years) | `manifest.checkedFrom`, `checkedTo`, `sources`, `languageDataYear` |
| First test (Dec 14): Found and Not found online right, out of settled | `bench/results.json` |
| Fresh blind test (Dec 17): pairs, right out of settled, **95% Wilson ranges** | `bench/results-dec17.json`; ranges computed by `wilson95()` |
| AI second reader agreement (language, school year, kind) and the swap test | `bench/rigor/results.json`, `bench/rigor/swap.json` |
| The larger random re-check: 1000 documents, agreement + 95% range + kappa per label, text checks | `public-data/live/rigor.json` (built by `pipeline/rigor/build.py`) |
| Download links | `public/data/*` (written by `scripts/data-export`, owed3's job 520) |
| Cite-as line | `manifest.publishedAt` + `CITATION.cff` |

If a file is missing the sentence is left out. With no test files at all the page says "No test results are loaded in this copy of the site."
On the made-up sample data the page shows a banner and no test numbers. `tests/schema/research.test.ts` checks that the
ranges equal the ones printed in `docs/ACCURACY.md` (85.8–99.5 and 50.1–81.4), that the counts equal the manifest, and that
`CITATION.cff` equals `public/data/CITATION.cff`.

Typed on the page (each has a source): the 2006 State Auditor survey (Spanish 91%, Mandarin 54%, Hmong 48%; docs/SOURCES.md item 4,
read from the PDF); "20 of 20 schools match Fremont Unified's own table" (docs/THRESHOLD-CHECK.md section 3); the Dec 14 / Dec 17 test dates.

## The seven open questions, and what each would need
1. **Posted vs sent home.** District records (public records request) or a parent survey. My data only sees websites.
2. **Human-coder agreement.** Two or more bilingual coders label a random sample of documents and pairs; agreement with the AI labels and with the
   verdicts (Cohen's kappa). Replaces the AI second reader (the weakest label is "kind of document": 69.7% agreement in docs/RIGOR.md).
3. **Crawler recall.** A second, independent method (people browsing the same districts, or a different crawler), compared pair by pair.
   The fresh test found 10 of 31 settled Not found online pairs were really posted (7 of those 10 were Drive-listed files or handbook titles).
4. **Screen reader use.** NVDA / VoiceOver tests with blind and low-vision users on real notices. veraPDF checks structure only; 1 of 455 yearly notice PDFs passed PDF/UA-1.
5. **Reading level by language.** English only so far (median grade 15.3 for 256 English notices, from the manifest). Needs a method per language.
6. **Change over a year.** Re-run the same crawl in fall 2027; dates and files are the baseline.
7. **Families under the line.** Sum the CDE counts by district: how many students speak a language that never reaches 15% at one school but is common in the district?

## Limits stated on the page
Online is not sent home · robots.txt files not opened · Not found online is crawler recall, not proof · checkers and second reader are AI ·
15% list uses the 2025-26 files while the law says the year before · districts not crawled · older-than-2025-26 notices do not count.

## What I did not do
- No claim that a district broke the law, anywhere. Wording follows prompts/fn-rules.md rule 3.
- No real person's name except the author. No staff names. The contact line is Vedhanth's own email (job 530 asked for it).
- No professor, lab or organization is named on the page.
- `CITATION.cff` has no license field: I did not invent one. The page says "reuse freely and say where it came from", as docs/DATA-DICTIONARY.md does.
- `url:` in `CITATION.cff` is `https://fair-notice.vercel.app/research`, the address docs/IMPROVE-RESEARCH.md recorded; it showed made-up data on Dec 17 ~6 PM PT until a live deploy. **Check it opens the live page before it is emailed.**
