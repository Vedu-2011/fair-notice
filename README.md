# Fair Notice

California's Education Code 48985 says that when 15 percent or more of a school's students speak one language other than
English, notices sent to parents must also be written in that language. Every district also sends a yearly Annual Notification
of Parent Rights (EC 48980). Nobody I could find checks this across the whole state, so I built a tool that does. Fair Notice
reads the California Department of Education's (CDE) own data files to work out which schools and districts owe which languages.
Then it crawls each district's website, looks for that yearly notice in each required language, and tests whether each PDF it
finds can be read by a screen reader. Each district and language gets one of three answers: **Found**, **Not found online** or
**Can't tell**. It never says a district broke the law. Posting online is not the only way to send a notice, and every page
says so.

Built solo, Dec 12–17, 2026, for **Ryze Hacks 2026** (Accessible Education track) and **Hack4Service AccessHack**.

## Why it matters

- **For students.** When a school letter only comes in English, a child may be the one who reads it to the family. In one survey
  of teens who translate for their families, notes and letters from school were what they translated most (Tse 1995, summarized in
  [Anguiano 2012, UC Berkeley](https://escholarship.org/uc/item/9kg1z5gh)). Stress from translating has been linked to more anxiety
  and depression ([Shen et al. 2020](https://par.nsf.gov/servlets/purl/10149671)). In the "Not found online" pairs alone, 69,128
  students speak that language (manifest `studentsInNotFoundPairs`).
- **Why now.** In August 2025 the U.S. Education Department withdrew its 2015 guidance that said schools must, "to the extent
  practicable, translate certain notices for parents" ([Chalkbeat](https://www.chalkbeat.org/2025/08/20/trump-administration-rescinds-school-guidance-for-serving-english-learners/)).
  It was guidance, not law, but California's 15 percent rule is the plain written rule families here can point to. And a federal
  rule says public schools' web content, including many PDFs, must meet WCAG 2.1 AA by April 26, 2027 or April 26, 2028,
  depending on size ([ADA.gov](https://www.ada.gov/resources/2024-03-08-web-rule/), [dates](https://www.ada.gov/title-ii-web-rule/)).

Every outside fact here is quoted with its link in [docs/SOURCES.md](docs/SOURCES.md) ("Story sources").

## Try it in 60 seconds

Live site: `{{DEMO_URL}}` (see docs/SUBMIT-CHECKLIST.md for the link to paste). The full judge path, with what to look for at each
step, is in [docs/TRY-IT.md](docs/TRY-IT.md).

1. **Home page (`/`).** The first story is a real district: Irvine Unified has 20 schools at 15 percent or more for Chinese, and the
   only yearly notice I found online is in English. Click **"Read what I found for Irvine Unified"**.
2. **District page (`/district/30736500000000`).** Each required language has its answer and the reason. Scroll to **"What a screen
   reader does with these files"** to see, in plain words, what a screen reader will probably do with the 80-page English PDF.
   **"What you can do"** writes a letter a parent can send to ask for a copy.
3. **How it works (`/method`).** The law, the 15 percent math, where AI is used and where code decides, the blind accuracy check
   ("How often is it right?") and what the check cannot see.

Or type any California district or school name into the search box on the home page. `/languages` lists every language that
is required somewhere, with its counts.

## What it found (CDE 2025-26 language files)

<!-- NUMBERS:START (rebuilt from public-data/live/manifest.json, published 2026-12-18T06:36:39-08:00) -->
- 966 district websites crawled; a current (2025-26 or 2026-27) yearly notice found for 265 of them.
- 803 district-and-language pairs are required by the 15 percent rule, in 692 districts. Found: 227
  (140 where I opened the file, 87 where I only saw a link that names the language and the year).
  Not found online: 20. Can't tell: 556.
- Of the 504 yearly-notice PDFs checked, 323 are tagged for screen readers and 160 pass all three plain checks
  (tags, a title, a language set). 1 of the 455 tested passed the full PDF/UA-1 test (veraPDF).
- 513 notices were not opened because the district's robots.txt asked robots to stay out. They are counted,
  shown, and never counted as Found from their contents.
<!-- NUMBERS:END -->

Every number on the site is computed from the published files in `public-data/live/` (summary in
`public-data/live/manifest.json`). Nothing is typed in by hand.

## How it works

```mermaid
flowchart LR
  A["CDE files<br/>enrollment, English learners,<br/>fluent-English students<br/>by school and language"] --> B["15% engine<br/>pipeline/threshold<br/>(exact integer math)"]
  W["District websites<br/>(NCES district list)"] --> C["Crawler<br/>pipeline/crawl<br/>robots.txt honored, 1 request/sec/site"]
  C --> D["Code classifies<br/>kind, school year, language<br/>+ AI labels (Claude Haiku)<br/>only where code can't settle it"]
  D --> E["PDF checks<br/>tags, text, title, language<br/>+ veraPDF PDF/UA-1"]
  B --> F["Publish<br/>pipeline/publish<br/>same rules for every verdict"]
  E --> F
  F --> G["Validator<br/>zod contracts in lib/schema"]
  G --> H["public-data/live/*.json"]
  H --> I["Next.js site<br/>reads the files at build time"]
```

**Code decides, AI proposes, a validator proves.**

- **15 percent engine** (`pipeline/threshold/threshold.py`): for each school and language, (English learners + fluent-English
  students) ÷ Census Day enrollment, using integer math so exactly 15.00 percent counts. CDE catch-all rows ("Uncoded",
  "Undetermined", "Multiple languages") are not counted, because the law says "a single primary language". The engine was checked
  against Fremont Unified's own published table (all 20 schools match; see `docs/THRESHOLD-CHECK.md`).
- **Crawler** (`pipeline/crawl/fncrawl/`): starts at each verified district home page and its sitemap, follows the best-looking
  links up to 3 clicks deep and 60 pages per district, and downloads only files whose link or name looks like a notice or handbook.
  A headless-browser pass handles Google Drive folders and JavaScript-only sites.
- **Classify** (code): kind of document, school year (only 2025-26 or 2026-27 count as current) and language (Lingua language
  detector plus the writing system).
- **AI labels**: Claude Haiku, run headless through `claude -p` (no paid API), is asked only about documents the code can't
  settle. It can fill in a missing school year or say what kind of document it is (and the district page says so next to that
  file), but it can never overrule a language the code detected: if they disagree, the answer is Can't tell. Every prompt and answer is logged. Files robots.txt blocked are never sent to it.
- **PDF checks**: tagged (marked as tagged **and** has a structure tree), real text, title set, language set, page count, then
  veraPDF's PDF/UA-1 test. Reading level (Flesch-Kincaid) is measured on English notices.
- **Publish** (`pipeline/publish/publish.py`): joins the two sides and gives each required district-and-language pair exactly one
  verdict with its evidence (URL, year seen, how it was found, date checked). "Not found online" is only used when I could read the
  district's current English notice on a site I verified; otherwise the answer is Can't tell.
- **Validator** (`lib/schema/`, zod): checks the math (`percent = (el + fep) / enrollment × 100`, `meetsThreshold = percent ≥ 15`),
  the three verdict words, that every Found has a notice behind it, and that every row points at a real district.

More detail: [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md), [docs/CRAWL.md](docs/CRAWL.md), [docs/SOURCES.md](docs/SOURCES.md).

## Run it locally

Needs Node 20+ and npm. The site runs from the published JSON files in the repo, so no crawl is needed to see it.

```bash
npm install
FN_DATA=live npm run dev        # real data; open http://localhost:3000
npm run dev                     # made-up sample data (a banner on every page says so)
FN_DATA=live npm run build && FN_DATA=live npm start
```

No API keys or environment secrets are needed to run the site.

The pipeline (Python 3.11) is only needed to rebuild the data. The raw CDE files and crawl cache are kept outside git (CDE's site
sits behind a bot check, so the files were downloaded in a browser):

```bash
python -m venv .venv && . .venv/bin/activate
pip install -r pipeline/crawl/requirements.txt   # veraPDF is a separate install: brew install verapdf
python pipeline/publish/publish.py               # writes public-data/live/
npx tsx --conditions react-server pipeline/publish/validate-live.ts   # npx downloads tsx the first time
```

## Tests

```bash
npm test                       # vitest: data contracts, recounts of the published numbers, page logic (133 tests)
python -m pytest tests/pipeline  # 15% engine, crawler, publish step (133 tests)
# Playwright + axe expect a running server (default http://localhost:3030, or set BASE_URL):
npm run build && npx next start -p 3030 &       # sample data
npx playwright test                              # pages, keyboard only, 200% zoom, axe
# live data: build and start with FN_DATA=live, then
FN_LIVE=1 npx playwright test
npm run typecheck && npm run lint
npm run script:check           # every number in the demo script and write-up matches manifest.json
```

What the tests prove, beyond "it runs":

- A test recounts the headline numbers from the raw rows and checks they equal the manifest and the home page.
- Accessibility: axe finds 0 serious or critical problems on the main pages at 375 px and 1440 px; a keyboard alone can search and
  open a district; nothing scrolls sideways at 200 percent zoom.
- A bug sweep (`tests/bughunt/`, written up in [docs/BUGHUNT.md](docs/BUGHUNT.md)) requested 994 routes, including all 966 district
  pages and odd inputs, with 0 server errors, and checked every district page against its published rows.

## How sure am I?

I tested the answers twice, blind, and I report both. Each time I drew district-and-language pairs at random within each answer type (the
seed and the sample were saved in `bench/` before any checking) and had **two separate AI checkers (Claude Sonnet agents) look for each
notice without seeing my answer. No person checked.** A third AI checker was called in when they disagreed. "Settled" means
the checkers agreed on yes or no. Ranges are 95% confidence ranges (Wilson); the samples are small, so the ranges are wide.
Full write-up: [docs/ACCURACY.md](docs/ACCURACY.md).

| Test | Fair Notice said | Right, of settled | 95% range | Not settled |
|---|---|---|---|---|
| Dec 14, 80 pairs, before the crawler fixes | Found | 27 of 27 | 87.5–100% | 3 of 30 |
| | Not found online | 28 of 37 (wrong 9, about 1 in 4) | wrong 13.4–40.1% | 3 of 40 |
| Dec 17, 79 fresh pairs the fixes never saw | Found | 35 of 36 (wrong 1) | 85.8–99.5% | 4 of 40 |
| | Not found online | 21 of 31 (wrong 10, about 1 in 3) | wrong 18.6–49.9% | 8 of 39 |

- **Found holds up.** The one wrong Found in the fresh test (Potter Valley, Spanish) was a student insurance letter the crawler
  took for the notice. Found-opened was right 16 of 17 settled; Found from a link only, 19 of 19.
- **"Not found online" only means my crawler did not find it.** After the first test I fixed four crawler gaps (translation
  links, handbooks, Google Drive titles, the school year in a heading). Re-scoring the same 80 pairs looked much better, but those
  were the pairs I used to find the gaps, so I drew a fresh sample. On the fresh sample it was wrong about 1 time in 3. That is the
  number I use.
- Every fresh "Not found online" pair was Spanish (none in other languages were left to draw), so the fresh test says nothing
  about other languages for that label. In the Dec 14 test, "Can't tell" hid a posted notice in 5 of 10 pairs.
- Many checker "yes" answers rest on a file title the checker could not open because robots.txt blocked it. Two AI checkers
  using one browsing tool can share blind spots: their agreement shows they are consistent, not that they are right.

### What AI decides, and how I checked it

Full write-up: [docs/RIGOR.md](docs/RIGOR.md).

- Code does the 15 percent math, picks the links, opens and tests every PDF, decides whether a text holds the notice, and applies
  the same verdict rules to every pair. Claude Haiku suggests each document's language, kind and school year. Code checks every
  AI language against the text (if they disagree, the answer is Can't tell). Where code could not tell, the AI's answer set the
  kind of 62 documents and the school year of 81.
- **13 of 803 answers depend on an AI label** (4 Found, 8 Not found online, 1 Can't tell): with every AI label removed they come
  out differently. Each is marked on its district page ("This answer relies on an AI label") and as
  `aiDependent: true` in `public-data/live/findings.json`. The other 790 do not depend on AI.
- **A second, blind AI reader** (Claude Sonnet, a different prompt, never shown the first answers) re-read 900 documents drawn at
  random from the 1,329 AI-labeled documents I had a saved copy of. When both named a language they matched 573 of 578 times;
  a school year, 178 of 180. The kind of document matched only 627 of 900 (69.7%), so that is the weakest label.
- **Swap test:** with the second reader's labels in place of the first AI's, 796 of 803 answers stay the same. The 7 that change
  are all among the 13 marked answers, and none is a Found.
- **What is missing:** every check here is AI checking AI. No trained person has checked these labels or answers yet. The next step
  is two trained people labeling a random set of the same documents by hand and comparing their answers with each AI's.

## Limits

- **A verdict is about what is posted online.** A district can send notices on paper, by app or by email. "Not found online" never
  means "not sent".
- **Can't tell is the biggest group on purpose.** Many districts post notices as Google Drive files or on hosts whose robots.txt
  blocks robots, and I don't guess.
- The crawler still misses notices: in the fresh blind test, about 1 in 3 settled "Not found online" answers were in fact posted,
  mostly as Google Drive files, bilingual files or handbooks. Some files sit on hosts no page links to within 3 clicks (Los Angeles
  Unified is one).
- 43 districts in the list have no website I could verify and were not crawled.
- Chinese is counted the way the law is written ("a single primary language"): Mandarin and Cantonese each have to reach 15 percent
  on their own. Adding them first would add about 54 school pairs. `/method` says so.
- Tiny schools can set the rule off (a 6-student school with 1 speaker is at about 17 percent). That is the law's arithmetic, and the site
  shows the student counts.
- Reading level (Flesch-Kincaid) is built for plain prose, so legal text scores high. I read it as "much harder than a letter
  home", not as an exact grade.

## Data sources

- CDE English learners by school and language (`elsch25.txt`, 2025-26):
  https://www.cde.ca.gov/ds/ad/fileselsch.asp
- CDE fluent-English-proficient students by school and language (`fepsch25.txt`, 2025-26):
  https://www.cde.ca.gov/ds/ad/filesfepsch.asp
- CDE Census Day enrollment (`cdenroll2526.txt`, 2025-26): https://www.cde.ca.gov/ds/ad/filesenrcensus.asp
  (CDE's pages sit behind a bot check, so the three files were downloaded in a browser on Dec 13–14, 2026 and are not in git.)
- NCES Common Core of Data, district list 2024-25 (district names and websites): https://nces.ed.gov/ccd/files.asp
- District websites (public pages only), crawled from Dec 12, 2026; the 566 districts with a Not found online or Can't tell pair
  were re-crawled on Dec 17, 2026.
- The law: Education Code 48985
  (https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48985), Education Code 48980
  (https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48980) and 5 CCR 11316
  (https://www.law.cornell.edu/regulations/california/5-CCR-11316).
- Background: California State Auditor report 2005-137 (2006), https://www.bsa.ca.gov/pdfs/reports/2005-137.pdf
- veraPDF (PDF/UA-1 validator): https://verapdf.org/

Every source, with the exact quotes used, is in [docs/SOURCES.md](docs/SOURCES.md).

## Being polite: robots.txt and privacy

- The crawler says who it is (`FairNoticeResearch/0.1 (student project)`), waits one second between requests to the same site,
  saves every download so a re-run never asks twice, and never logs in or fills in a form.
- **robots.txt is honored.** If robots.txt says a file may not be fetched, it is not opened, not sent to the AI, and its verdict
  can't come from its contents. If a site's robots.txt can't be read at all, nothing on that site is fetched (RFC 9309).
- Only public bodies are named (districts and schools, from CDE and their own sites). No private person's name, email or phone is
  stored or shown; staff names on PDFs are not kept. The site's own
  code collects nothing from its visitors; its host, Vercel, gets the usual visit details (see `/privacy` on the site).
- No secrets are in this repo. The site needs none to run.

## Built with

Next.js 16 (App Router, TypeScript), React 19, Tailwind CSS, shadcn/ui, zod, vitest, Playwright, axe-core, Python 3.11, httpx,
selectolax, PyMuPDF, pikepdf, Lingua, textstat, veraPDF, Claude Haiku (labels only, headless), Claude Code (my coding assistant),
Vercel.

Fonts: Atkinson Hyperlegible Next (body, from the Braille Institute, made for low-vision readers) and Source Serif 4 (headlines).

## How AI was used

- **In the product:** Claude Haiku suggests a document's language, kind and school year. Code applies the same rules to every
  verdict, and an AI label can never overrule a language the code detected. Where code could not tell, the AI's kind or year is
  used; 13 of 803 answers depend on that, and each is marked. See "What AI decides, and how I checked it" above.
- **In checking the product:** Claude Sonnet agents were the blind accuracy checkers and the second label reader above. They are AI,
  not people; a trained human check is the next step.
- **The Spanish site (`/es`):** an AI helped translate it; code checks that every text has a Spanish version and no English is
  left on those pages. No professional translator has reviewed it yet, and the Spanish pages say so.
- **In building it:** I used Claude Code as a coding assistant. I understand each part and can explain it.
