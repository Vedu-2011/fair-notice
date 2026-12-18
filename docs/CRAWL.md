# How the crawl works (plain words)

The crawl answers one question for each California school district: **is the yearly parent-rights notice (Education Code 48980) posted online, in which languages, and can a screen reader read the file?**
Code lives in `pipeline/crawl/`. Tests are in `tests/pipeline/crawl/`. Everything the crawl downloads stays outside git, in `~/Hackathons/_data/fairnotice/` (set with the `FN_DATA_DIR` setting).

Verdicts are only **Found**, **Not found online** and **Can't tell**. "Not found online" means my crawler did not find it. It does not mean the district has no notice, and it never means a district broke a law.

## What is crawled

- Start: the 966 districts that have a website I could verify (43 more are in the list but have no verified site, so they are not in this run).
- For each district: its home page and its `sitemap.xml`, then links, best-looking first (words like "annual notice", "parent rights", "handbook", a language name, a year). Up to 3 clicks deep for ordinary pages, 5 clicks for a page that looks like a notice or translation page, and 60 pages per district (250 in the Dec 17-18 re-crawl; set with `FN_MAX_PAGES`).
- Documents (PDF, web page, Google Doc/Drive file, Word file) are downloaded only when their link or name looks like a notice or handbook.
- Google Drive **folder** pages and about 80 district sites that show a blank page until JavaScript runs get a second pass in a headless Chrome (`pipeline/crawl/fncrawl/browser.py`). Same robots.txt rule and the same one-second wait per page load (see the note under "Being polite"). It found 322 more candidate links in 37 of those 81 districts.

## What the code decides (not the AI)

- **Kind**: annual notice, handbook, uniform-complaint policy or other, from the words in the link, file name and text.
- **School year**: read from the text, link or file name. The notice counts as current only for **2026-27 or 2025-26**, and every Found reason names the year.
- **Language**: a language detector (Lingua) plus the writing system (for example Chinese or Armenian letters).
- **PDF checks**: tagged (strict: marked as tagged **and** has a structure tree), has real text, language set, title set, page count. veraPDF PDF/UA-1 is the stricter second check and is shown next to it.

## Being polite (rules the crawler follows)

- It says who it is: `FairNoticeResearch/0.1 (student project)`.
- One request per second per website, never faster. In the browser pass each page load waits its one second, but the images, scripts and data calls a page makes while drawing itself are not spaced out (images, fonts and media are blocked to keep that small).
- Every download is saved on disk, so a re-run never asks the same site twice.
- Nothing is logged in to. No forms are filled in. Only public pages.

## The robots.txt rule (planner decision, Dec 13)

**robots.txt is honored.** If a site's robots.txt says a file may not be fetched, my crawler does not open it. That row keeps only what an allowed page showed (the link text, the file name, the page it was on), the PDF checks are empty, and the row says `checkSkipped: "robots"`. A later fetch never overrides robots.txt.

Because those files can't be opened, I can't check their language or text, so the language verdict is **Can't tell**. That is why the honored numbers are lower. Both counts are in `coverage.md`, side by side (`ROBOTS_MODE=all` rebuilds the old numbers, for comparison only):

| | Honored (published) | Not honored (old, comparison only) |
|---|---|---|
| Districts: Found | 451 | 527 |
| Districts: Not found online | 284 | 286 |
| Districts: Can't tell | 231 | 153 |
| Documents listed | 4296 | 4427 |
| of those, file not opened (robots) | 1971 | 0 |

Three more rules, added after the self-review: (1) if a site's robots.txt can't be read at all (server error or timeout), nothing on that site is fetched, as RFC 9309 says; (2) a link that redirects to a page robots.txt disallows is dropped, and for Google Drive both the "view" link and the real download link must be allowed; (3) a file robots.txt blocked is never sent to the AI labeler. 543 hosts had an unreadable robots.txt in the Dec 12 crawl (those pages were read before rule 1 existed); none of the 4,296 published documents is hosted on one of them. Old pages read from such hosts may still show up as link evidence.

One technical note: Python's built-in robots parser uses the first matching rule, while Google's uses the longest matching rule. For a few sites with overlapping rules the two could disagree. I use Python's parser.

## The AI labels

- AI is only asked about documents the code can't settle (no language found, no year found, an unclear kind, or two languages mixed). 2,042 documents have been labeled.
- Model: Claude Haiku, run headless with `claude -p --model haiku`. Every prompt and answer is saved in `labels.jsonl` (outside git).
- **The AI proposes, the code decides.** The AI can fill in a missing year (240 documents) or promote an "other" document to an annual notice or handbook (131). It can never change a language the code detected: if the AI and the code disagree, the language verdict is **Can't tell** (867 documents; 1,162 agree; 12 had a language the code could not name). A year that is not a school year (like "2023-26") is thrown away.
- If `claude` is missing or fails, the document just has no AI label and the verdict falls back to code only. This is tested.

## Checks I ran

- `pytest tests/pipeline/crawl`: 58 tests pass (classification, language filter, picking the best document, robots handling, AI fallback, export, browser pass).
- `npx tsx pipeline/crawl/validate-zod.ts`: every row of `notices.jsonl` is checked with the real `Notice` contract from `lib/schema`. Result: 0 bad rows of 4,296 (an earlier run before the browser pass said 4,186).
- validate-20: the crawl compared with my hand check of 20 districts. With robots honored, **10 of 20** districts agree on every cell. The drop is mostly from robots: Alhambra and Glendale (for example) post their 2026-27 handbooks on file hosts whose robots.txt blocks downloads, so the language is **Can't tell**. With robots not honored (comparison only) it is **17 of 20**. The other 3: Fremont and Pasadena (the crawl found a newer or extra file the hand check missed) and Los Angeles. San Francisco matches in both.

## Known gaps

- Los Angeles Unified: the 2026-27 handbooks sit on a file host that no page within 3 clicks links to, so the crawl misses them.
- 43 districts have no verified website, so they are not crawled.
- Sites that need a login, a search box or a click-through form are not reached.
- Year is "unknown" for many documents (the text and name do not say). Those never count as Found.
- San Leandro and a few other JavaScript sites showed no notice links even in the browser pass.
- The Notice contract has no field for `checkSkipped` yet. The crawl writes it; the app's reader ignores it. Adding it is a change in `lib/schema` (not part of this job).
- Language and kind come from reading one document at a time. A web page that holds the notice as plain text counts as a page, not a PDF.

## Can a parent read it? (readability, added Dec 13)

For every document the crawler opened (a PDF it downloaded; web pages and robots-skipped files get nothing), the export now adds a
`readability` block, measured from the PDF's own text. No new downloads.

| Field | Meaning |
|---|---|
| `pages`, `words` | size of the document (all languages) |
| `fkGrade` | English only. Flesch-Kincaid US school grade, from `textstat` 0.7.13 (pinned) |
| `fhScore` | Spanish only. Fernández-Huerta, 0-100, higher is easier. Not comparable to a grade |
| `longSentencePct` | English and Spanish. Share of sentences over 25 words |
| `method` | what was done, or why it could not be (scan, too little text, other language) |

Other languages get pages and words only. Under 100 words, or no text layer, gives no grade (the reason is in `method`).

Known limits: a "sentence" ends at . ! or ?, so bullet lists with no full stops count as one long sentence and push the long-sentence
share up. Flesch-Kincaid is built for plain prose; legal text with long words scores high. Read it as "much harder than a parent
letter", not as an exact grade. It measures the whole file, which for a handbook includes forms and policy text, not only the notice.

### Hand check (5 English annual notices, random pick, one 8-sentence paragraph each)

I read each paragraph, then compared `textstat` with a second calculation using the same formula and my own rough syllable counter
(vowel groups). Direction agrees on all five; the size differs by 0.5 to 4 grades because my counter is crude and eight sentences is a
small sample. The whole-document grade is a better number than any one paragraph.

| Document (short) | Pages | Paragraph: textstat | Paragraph: my count | Whole document |
|---|---|---|---|---|
| McKinney-Vento rights poster | 1 | 11.7 | 15.1 | 12.0 |
| Palo Alto annual notice | 30 | 10.7 | 11.4 | 13.8 |
| Blochman annual notification | 24 | 9.9 | 13.2 | 14.1 |
| Cajon Valley notice update | 2 | 15.1 | 18.1 | 15.6 |
| Google Drive notice (English learner program) | 4 | 13.2 | 12.3 | 15.3 |

Paragraphs with legal citations, lists and form text read harder or easier than the whole file, which is why the paragraph numbers
wander. Every paragraph I read was ordinary legal or administrative prose, so grades from 10 to 16 look right.

### Result on the published export (out-honor, 4,296 rows)

1,996 documents opened and measured. English annual notices: 449 measured, median 29 pages; 254 gradable, median grade 15.3,
92.5% above grade 12. Handbooks: 742 measured, median 33 pages; 550 gradable, median grade 13.6, 78.7% above grade 12.
108 documents have no text layer (scans) and 15 have too little text.

## Gap fixes (Dec 17)

The Dec 14-15 blind check found four crawler gaps; all four are fixed in `pipeline/crawl/fncrawl/gaps.py`, `links.py`, `crawl.py`, `classify.py`
(one test per gap in `tests/pipeline/crawl/test_gaps.py`). robots.txt is honored everywhere, as before.
1. A "Translations:" / "Other languages" link or label under a notice is followed; language-only links ("Spanish") take the notice's words and year.
2. "Student Handbooks" pages are crawled; handbooks longer than 60 pages are rescanned over all pages (cap 400) for the 48980 notice.
3. Google Drive folder and file listings are read for titles only (link-only evidence).
4. A link with no year in its words or file name takes the school year of the heading above it (policy and form links take only the year).
`python -m fncrawl.regap plan|run|merge` re-crawls only districts with a "Not found online" or "Can't tell" pair; the old candidate files are kept in
`candidates_before_gapfix/` and nothing the old file had is dropped. Result and re-score: `docs/ACCURACY.md`, "After fixing the gaps (Dec 17)".

## Review fixes (Dec 17, later)
- A heading lends a link only its school year, unless the link text itself looks like a notice, rights guide or handbook (and is not a policy or form). Before this it lent its notice words to any link.
- `is_language_only` now needs the link to be just a language name (plus words like "version" or "PDF"). "Medication Form (Spanish)" is no longer a language link.
- Bold text inside an `<a>` is the link's own text, not a heading for the links after it.
- Handbook rescan: a handbook counts as holding the notice only with 3 or more notice-heading hits. A single "48980" citation is not enough. Rows flipped by the old rule are flipped back.
- `ailabel` skips documents robots.txt blocked or that an old run fetched against robots.txt.
- Known limit: `regap merge` always starts from `candidates_before_gapfix/`, so rerun `classify` after every merge, and do not run `browser.py` between two merges (its additions to `candidates/` would be overwritten).

## "Not found online" precision (Dec 17, night; job 500)
Causes of the wrong verdicts are in `bench/notfound-causes.md` (A to I). What changed:
- **Spanish titles** ("Derechos y Responsabilidades de los Padres", "Notificaciones Anuales") count as notice links and as notice headings in a handbook.
- **Broken hrefs** such as `http://%20https//…` are repaired in `links.repair_href`.
- **Text after the link**: `<a>Notice</a> (Spanish)` gives the link the language.
- **Google Docs tabs**: `?tab=` is kept in the URL and the text export asks for that tab.
- **"First Day Packet with Parent Notifications"** style titles are an annual notice when the file holds the notice (`classify.PACKET_TITLE`).
- **Two-language files**: an annual notice or handbook with 30% or more of its text in a second language (the language must also be in the file's cleaned language list) also gets a row for that language (`export.extra_language_rows`, `BILINGUAL_MIN_SHARE`).
- `python -m fncrawl.classify rekind` re-reads saved PDFs with the new phrase lists. It only turns "no notice" into "notice".
- **Crawl health** (`crawl.py`): each district's candidates file has `health` (hit the 60-page cap, notice pages never read, notice links dropped at depth 3, notice pages that failed, notice pages with under 400 characters of text, front page not readable). `export` writes `out-honor/health.json` with that plus up to 40 notice-looking or language-labeled files it never opened (including ones robots.txt blocked that are not link-only rows).
- **The gate** (`pipeline/publish/publish.py`, `notfound_blocker`): "Not found online" needs a current English notice, a verified site, and a district whose site was read fully with nothing left unopened that could be a copy in that language. Otherwise the verdict is Can't tell with the reason. Without `health.json` the gate is off. `scripts/recount-full.py` has its own copy of the rule so the recount still checks it independently.
- **Dec 18 additions** (job 500/510): the crawler follows notice or translation links 5 clicks down (`MAX_NOTICE_DEPTH`; Irvine's annual-parent page is 4 down), health records `dropped_examples` (up to 5 links it dropped), Spanish titles like "Manual Para Los Padres" count as handbook links, and a robots-blocked file whose link text names the language (for example "ENGLISH & Spanish") keeps that language's pair at Can't tell (`could_hold` in `pipeline/publish/publish.py`). A page that draws its list with JavaScript (Los Angeles COE's resource table) is still invisible to the plain crawler.
- Re-run: `bench/run500.sh` (re-crawl; `FN_REGAP_OUT` and `FN_REGAP_BACKUP` name the output and backup folders) then `bench/run500_after.sh` (merge, classify, rekind, rescan, ailabel, export, publish). robots.txt is honored everywhere; nothing in this job guesses a file name.
- Known limit: 36 of the 47 turned-to-Can't-tell pairs are from the 60-page cap. Raising it for those districts is the next job if more Not found online verdicts are wanted.
