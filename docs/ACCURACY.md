# Fair Notice — how accurate are the findings? (blind check, Dec 14–15, 2026)

Short version: **when Fair Notice says "Found", it was right every time the checkers could tell (27 of 27). When it says
"Not found online", it was wrong about 1 time in 4 (9 of 37 pairs the checkers could settle).** "Can't tell" hid real postings
in half the cases (5 of 10). The "Not found online" misses are mostly a crawler gap, written up below. I did not change any
published verdict because of this test; the numbers below are the honest before-picture.

## What I tested

The unit is a **pair**: one district and one language it is required to write notices in (from CDE's own language files).
For every pair, Fair Notice publishes one of three verdicts: Found / Not found online / Can't tell.

I drew 80 pairs at random **before checking anything** and wrote them to `bench/sample-seed.json` (seed 20261214, drawn
2026-12-14 9:34 AM PT, from a pool of 805 pairs). The sample was never redrawn or edited. Quotas: 40 "Not found online",
30 "Found", 10 "Can't tell" (the quotas oversample the verdict that makes the strongest claim). 40 of the 80 are Spanish and
40 are other languages (Chinese 12, Punjabi 4, Vietnamese 4, Arabic 3, Pashto 3, and 14 more across 11 other languages).
Because it is a stratified sample, the numbers below are rates **within each verdict**, not one overall accuracy figure.

## How the checking was done (AI checkers, disclosed)

- Each pair was checked by **two separate Claude Sonnet AI agents** ("checker a" and "checker b"). **There is no human
  checker.** They were never told Fair Notice's verdict and could not see each other's answers.
- The question they answered: *is a 2026-27 or 2025-26 parent-rights notice (the yearly Annual Notification, EC 48980, or a
  handbook that contains it) posted online, written in this language?* Full instructions: `bench/CHECKER-INSTRUCTIONS.md`.
- They browsed only through one polite helper (`bench/blind_browse.py`), written separately from the crawler: obeys
  robots.txt, 1 page per second per site, at most 15 page loads per pair. It prints page text, links, Google Drive folder
  listings, and the first pages of PDFs and Google Docs.
- Each checker answered **YES** (with the address), **NO**, or **CANT_CHECK** (site down, blocked by robots.txt, budget used up).
  A YES is marked *opened* (the checker read the document) or *listed-only* (a page showed a file whose title clearly gave the
  language and year, but robots.txt or the tool stopped the checker from opening it).
- If a and b disagreed, a third checker (c) broke the tie. This happened for 2 of 80 pairs (P02, P61). The two checkers agreed
  on the other 78.
- Scored once, against the verdicts that were published when the sample was drawn. Results: `bench/results.json`
  (script: `bench/score.py`). Raw answers: `~/Hackathons/_data/fairnotice/bench/answers/`.
- A first run used a weaker helper that only showed menu links, so many checkers could not see anything. I threw those 11 pairs'
  answers away (kept in `archive-v1-weak-tool/`), fixed the helper, and reran **all** 80 pairs from the start with the same
  sample.

## Results

| Fair Notice said | Pairs | Checkers: posted (YES) | Checkers: not posted (NO) | Could not tell (CANT_CHECK) |
|---|---|---|---|---|
| Not found online | 40 | 9 | 28 | 3 |
| Found | 30 | 27 | 0 | 3 |
| Can't tell | 10 | 5 | 3 | 2 |

### Precision of "Not found online"
- **28 of 37** settled pairs were confirmed (75.7%; roughly 60–87% allowing for sample size). Counting the 3 unsettled pairs
  as not confirmed, 28 of 40 = 70%.
- **9 of 40 (22.5%) were wrong:** the checkers found a notice or handbook in that language. 3 of the 9 were opened and read
  (P03, P17, P45). The other 6 were *listed-only* (P24, P28, P48, P62, P70, P71): the title and year are on the district's
  page, but the file itself was blocked from the checkers.
- By language: Spanish 10 NO / 6 YES / 2 can't check; other languages 18 NO / 3 YES / 1 can't check. Spanish was missed more
  often, and Spanish is where most districts post a translation.

### Precision of "Found"
- **27 of 27** settled pairs were confirmed (100%; at least about 88% allowing for sample size). 0 were contradicted.
- 3 Spanish "Found" pairs could not be settled (P04, P13, P58). P58's site blocked the checkers entirely. For P04 and P13 the
  checkers saw a Spanish handbook link on the district page but could not open the Google Drive file or see its year.
- Caution: 27 of 30 is a good result but it is a small sample, and "Found" pairs that sit on easy-to-read pages are the
  likeliest to be confirmed.

### What "Can't tell" really was
Of 10 pairs, the checkers found the notice posted in **5**, did not find it in **3**, and could not check **2**.

| Pair | Checkers | Why Fair Notice couldn't tell, and what the checkers saw |
|---|---|---|
| P02 Jefferson Elem., Chinese | YES (opened; tiebreak 2–1) | Crawler found nothing. Chinese (Traditional) PDF sits on the Enrollment Information page, which is headed 2026-27. |
| P37 Lawndale Elem., Spanish | YES (listed-only) | Crawler saw a Spanish copy but could not date it. The page is headed "2026-2027 Handbook". |
| P51 Keyes Union, Spanish | YES (listed-only) | Crawler found nothing. Parents Rights page lists "2026-2027 Annual Parent Mandatory Notice Spanish". |
| P53 Garvey Elem., Chinese | YES (listed-only) | Crawler saw a copy but could not date it. Title reads "Annual Notification 2025-2026 Chinese". |
| P74 Westminster, Vietnamese | YES (listed-only) | Crawler found nothing. Parent Rights Handbook page links a Vietnamese version (2025-26 in the link text). |
| P15 Panama-Buena Vista, Punjabi | NO | Only English and Spanish handbooks. |
| P29 Fullerton Joint Union High, Chinese | NO | 2026/27 notice only in English, Spanish and Korean. |
| P61 Los Angeles Unified, Russian | NO (tiebreak 2–1) | English and Spanish only. |
| P27 Orange Center, Spanish | could not check | Site timed out every try; the non-www address is blocked by robots.txt. |
| P50 Western Placer, Spanish | could not check | The 2026-27 notice pages are under /fs/pages/, which robots.txt blocks. |

**Would a link-only rule help?** (Counting a link whose title names the language and a 2025-26 / 2026-27 year as "Found"
without opening the file.) Among the "Can't tell" pairs, **4 of the 5 the checkers found posted were listed-only** (P37, P51,
P53, P74), and the 5th (P02) they opened. A link-only rule would help directly in P37 and P53, where my crawler already saw a
copy in the language but could not date it, and the page heading or link title gives the year. It would not have helped in
P02, P51 or P74 on its own, because the crawler never found the page that lists the file. It would also have turned **6 of the
9 "Not found online" misses** (all the listed-only ones) into correct findings, if the crawler had seen those links. Caveat: a
link-only rule accepts a title as proof, and a title can be wrong (see P48 below), so it should say "listed, not opened".

### Every "Not found online" miss, with the reason
The reason column is from the checkers' notes plus the crawler's own saved reason ("a current English notice was found, but none
in this language"). I did not re-debug the crawler for this test, so "likely cause" is my reading, not proven.

| Pair | Checker found | Likely cause |
|---|---|---|
| P03 Tracy Joint Unified, Spanish | Opened: 2026-27 K-8 Spanish handbook (137 pages), also a high school one. | Notice is inside a handbook on the Information / Student Services pages, not a stand-alone annual notice. |
| P17 Yuba City Unified, Farsi | Opened: 2025-26 Student Handbook in Farsi, includes legal notices. | Handbook on the Student Handbooks page, hosted on a separate CDN address. |
| P45 Rio Elementary, Spanish | Opened: 2026-27 Spanish parent/student handbooks for each school. | Per-school handbook PDFs on a School Handbooks page, hosted on Amazon S3. |
| P24 Grossmont Union High, Arabic | Listed: "2026-27 Parents Rights Handbook – Arabic" (Google Drive, blocked). | Google Drive file on the Parents Rights page. |
| P28 Torrance Unified, Japanese | Listed: Japanese translation under "2026-2027 Annual Notification (English)". | Translations are links under the English notice, on a different page than the one the crawler read. |
| P62 Torrance Unified, Spanish | Listed: Spanish translation, same page as P28. | Same as P28. |
| P48 Jurupa Unified, Spanish | Listed: 160-page "2026-2027 Parent Guide", file name "English & Spanish". The checkers only saw the English pages. | Bilingual guide with a generic name. **This is the weakest YES in the test:** nobody read the Spanish text or confirmed EC 48980 content. |
| P70 Oak Grove Union Elem., Spanish | Listed: "2026-2027 First Day Packet with Parent Notifications (English / Spanish)" and "Parent Annual Notifications Eng/Span" (Google Drive). | Google Drive file, bilingual title. |
| P71 Fremont Unified, Spanish | Listed: 2026-27 Spanish handbook "Manual y Notificación de Derechos y Responsabilidades…" (Google Drive). | Google Drive file under a Spanish title. |

Patterns: **6 of 9 misses are handbooks rather than stand-alone annual notices, 5 are Google Drive or other off-site file
hosts, 2 are translations listed under an English notice.** Fair Notice found the English notice and stopped, without following
the translation links, the handbook pages or the off-site files.

If I counted P48 as NOT a miss (since nobody read the Spanish), misses become 8 of 39 settled (about 20.5%). I left it as a miss
because the rule I wrote for checkers says a clear listed title counts.

## Limits (read before quoting the numbers)
- **The checkers are AI, not people**, and two Sonnet checkers using one helper tool can share the same blind spots. Their
  agreement (78 of 80) shows they are consistent, not that they are right.
- 6 of 9 misses and 4 of 5 "Can't tell" postings rest on a file title the checker could not open (robots.txt on Google Drive
  and some PDF hosts). The 3 opened misses (P03, P17, P45) are the solid ones.
- A "YES" accepts 2025-26 or 2026-27 files; older files do not count. A checker YES for a handbook means the handbook is posted,
  not that I verified every EC 48980 item is inside.
- Samples are small (40 / 30 / 10). Ranges quoted are 95% Wilson ranges; they are wide. "Can't tell" 5 of 10 could be anywhere
  from about 24% to 76%.
- Sites that blocked the checkers or timed out (P27, P30, P40, P50, P58, P26) came back as "could not check". That is a
  limit of the test, not a finding about the district.
- A verdict says what is **posted online**. It never says a district broke the law: a district can send notices another way.

## Crawler gaps this test points to (not fixed here — the published verdicts were left alone on purpose)
1. After finding the English notice, follow the "Translations" links under it (Torrance, P28 / P62).
2. Look at handbook pages and "Student Handbooks" pages, not only stand-alone annual notice pages (Tracy, Yuba City, Rio).
3. Read Google Drive folder and file listings for titles (Grossmont, Oak Grove, Fremont).
4. For "A copy was found but not clearly labeled", read the page heading for the year (Lawndale, Garvey).
5. Say "listed, not opened" when a file title is the only evidence.

---

## After fixing the gaps (Dec 17)

**This is not a fresh blind test.** The 80 pairs above are the same pairs I used to find the gaps, so the numbers here are an
upper bound on the improvement. I did **not** re-run any checker: each pair keeps the checkers' saved answer (`bench/results.json`)
and I only compare it with the new crawler's verdict (`python bench/rescore.py`, output in `bench/rescore-dec17.json`). A new blind
sample is the only honest way to measure this further; I did not have time for one before the deadline.

What changed in the crawler (code in `pipeline/crawl/fncrawl/`, one pytest per gap in `tests/pipeline/crawl/test_gaps.py`):
1. **Translations.** A "Translations:" / "Other languages" link or label under a notice is followed, and the language links below
   it ("Japanese", "Spanish") carry the notice's words and year with them (Torrance).
2. **Handbooks.** "Student Handbooks" pages are crawled; long handbooks are re-read across all pages (cap 60 → 400) for the
   48980 notice (Tracy, Rio, Yuba City).
3. **Google Drive listings.** Folder and file listing titles are read as link-only evidence (titles only; robots.txt still honored).
4. **Heading year.** When a link and its file name show no year, the school year in the heading above it (or the page's h1) is
   used. A policy or form link (for example "Acceptable Use Policy") gets only the year, never the heading's notice words.
Two follow-ups found while checking: a file robots.txt blocked in this crawl is now treated as "not opened" when counting
link-only evidence (before, only files blocked in the Dec 12 crawl were), and the re-score matches CDE's spoken language names
to the written names the findings use.

Only districts with a "Not found online" or "Can't tell" pair were re-crawled (566 districts, 1 request per second per site,
cached pages reused, robots.txt honored). Statewide, 803 pairs:

| Verdict | Before (Dec 15) | After (Dec 17) |
|---|---|---|
| Found | 158 | 199 (36 of the new ones are link-only) |
| Not found online | 82 | 74 |
| Can't tell | 563 | 530 |

Where the 803 pairs moved: 36 Can't tell → Found, 5 Not found online → Found, 4 Not found online → Can't tell, 1 Can't tell →
Not found online, 757 unchanged.

On the same 80 sampled pairs (checkers' saved answers, rows are the new verdict):

| New verdict | Checkers: posted (YES) | Checkers: not posted (NO) | Could not check | Before (Dec 15) |
|---|---|---|---|---|
| Found (35) | 32 | 0 | 3 | 27 of 27 settled were right |
| Not found online (36) | 5 | 28 | 3 | 9 of 37 settled were wrong |
| Can't tell (9) | 4 | 3 | 2 | 5 of 10 were really posted |

- **Found:** still no wrong "Found" (32 of 32 settled; 95% range 89%–100%). It now covers more pairs: 5 sampled pairs moved to Found.
- **Not found online** was wrong 5 of 33 settled pairs (15%, 95% range 7%–31%), down from 9 of 37 (24%). Fixed: Tracy (Spanish), Rio (Spanish),
  Torrance (Japanese, Spanish). Garvey (Chinese) moved from Can't tell to Found.
- **Can't tell** was really posted in 4 of 7 settled pairs (small sample, 95% range 25%–84%).
- Still wrong "Not found online" (5): Yuba City / Farsi and Grossmont / Arabic (the detector reads Farsi and Arabic text as Urdu, so the
  language does not match), Fremont / Spanish (Drive handbook with a Spanish title but no language the code can read), Oak Grove /
  Spanish ("First Day Packet with Parent Notifications (Spanish)" is not recognized as a notice title), Jurupa / Spanish (one
  bilingual "English & Spanish" file with a generic name; this is also the weakest YES in the original test). None of these is one
  of the four gaps; they are language-detection and title-recognition limits, left as they are.
- "Not found online" still means my crawler did not find it, never that the district has none, and nothing here says a district
  broke a rule.

### Update after a code review (Dec 17, later the same day)
A reviewer found that the crawler lent a heading's notice words to unrelated links (for example a brochure under "Annual Notices 2026-27"). I narrowed this: a heading now lends only its school year, except to links that already look like a notice, rights guide or handbook. A language-only link must be only a language name. Bold text inside a link no longer counts as a heading. A lone "48980" in a long handbook no longer counts as a notice section. I then re-crawled the same districts and republished.
- Statewide (803 pairs): Found 195, Not found online 75, Can't tell 533 (the table above said 199 / 74 / 530). 82 of the 195 Found rest on a link only, because the file was never opened. I read the evidence text of all 37 Found pairs that are new since Dec 15; each one names the notice (or handbook), the school year and the language.
- Same 80-pair sample, checkers' saved answers, still not a fresh blind test: no change. Found 32 of 32 settled are right; wrong "Not found online" is still 5 of 33 settled.
