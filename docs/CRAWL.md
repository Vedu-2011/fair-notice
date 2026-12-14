# How the crawl works (plain words)

The crawl answers one question for each California school district: **is the yearly parent-rights notice (Education Code 48980) posted online, in which languages, and can a screen reader read the file?**
Code lives in `pipeline/crawl/`. Tests are in `tests/pipeline/crawl/`. Everything the crawl downloads stays outside git, in `~/Hackathons/_data/fairnotice/` (set with the `FN_DATA_DIR` setting).

Verdicts are only **Found**, **Not found online** and **Can't tell**. "Not found online" means my crawler did not find it. It does not mean the district has no notice, and it never means a district broke a law.

## What is crawled

- Start: the 966 districts that have a website I could verify (43 more are in the list but have no verified site, so they are not in this run).
- For each district: its home page and its `sitemap.xml`, then links, best-looking first (words like "annual notice", "parent rights", "handbook", a language name, a year). Up to 3 clicks deep and 60 pages per district.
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
