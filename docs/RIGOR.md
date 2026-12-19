# Fair Notice — what the AI decides, and how I checked it (Dec 17, 2026)

Feedback from an education researcher pushed me to do two things: show exactly which answers lean on an AI label, and
check those labels with a second method before I report them. This file does both. The short version:

- **Code** finds the districts and languages, does all the 15% math, opens every PDF and checks it for screen readers.
- **An AI model (Claude Haiku)** reads 707 of the published documents. It suggests each one's language. Where code could
  not tell, its answer on the kind of document (62 documents) or the school year (81 documents) is used.
- **6 of 803 answers** (0.7%) would come out differently with no AI label at all. Each is now marked `aiDependent`.
- A **second, separate AI reader** (Claude Sonnet, different prompt, never shown the first answers) re-read a random 900
  of the 1,329 AI-labeled documents, plus every other document whose AI label changed a published value.
  On language and school year the two agree almost always when both give an answer. On the kind of document they agree
  much less. When I swap the second reader's labels in, **7 of the 803 answers change: 3 of the 6 marked AI-dependent
  answers and 4 unmarked ones.** No "Found" changes. (Re-run on the Dec 18 data; the Dec 17 run moved 7 answers that were all marked.)
- **No trained person has coded these documents yet.** The second reader is also an AI. Human coding is the next step.

## 1. What code measures vs what AI decided

Every published answer is one pair: a district and a language that 15% or more of a school's students speak
(Education Code 48985). The answer is Found, Not found online or Can't tell.

| Step | Who decides | Notes |
|---|---|---|
| Which schools and districts owe which languages (6,511 school pairs, 803 district pairs) | Code | CDE files: Census Day enrollment, English learners, FEP students. Rechecked by `scripts/recount-full.py`. |
| Which district website to crawl, which links to follow | Code | NCES district list; link text and file-name rules. |
| Whether robots.txt lets me open the file | Code | Blocked files keep only their link; their PDF is never opened. |
| PDF checks: tagged, language set, title, veraPDF rules, pages | Code | Never AI. |
| Whether the text holds the parent-rights notice (`containsNotice`) | Code | Phrase rules only. The AI never sets this field. (The AI does answer "is this the annual notice?", but that answer is used only to allow its kind change in the row below.) |
| Language of a document | Code first | The AI suggests a language. Code checks it against the text. If they disagree, the answer is "Can't tell" (the AI can only make an answer *less* sure here). Code also uses the language named in the link or file name. |
| Kind of document (annual notice / handbook / complaint form / other) | Code first, AI second | Code reads the link text, file name and title. If code says "other" and the AI says it is the annual notice or a handbook holding it, the AI's answer is used. **This happened for 62 published documents.** Code alone would not have listed them. |
| School year of a document | Code first, AI second | Code reads the year from the link, file name or title. If code finds none, the AI's year is used (only a real school year like 2026-27). **This happened for 81 published documents.** |
| The verdict for each pair | Code | Same rules for every pair. But its inputs can include the AI's kind or year (above). |

**Which answers depend on an AI label.** I re-ran the verdict rules with every AI label removed (`codeOnly` in
`notices.extra.jsonl`, built by `pipeline/crawl/fncrawl/export.py`). An answer is AI-dependent when it comes out
differently. That is true for **13 of 803** answers: 4 Found, 8 Not found online, 1 Can't tell. They are marked with
`aiDependent: true` in `public-data/live/findings.json`, counted in `manifest.json` (`aiDependent*`), and recounted on
their own by `scripts/recount-full.py`. The other 790 answers are the same with or without the AI.

The 8 "Not found online" answers depend on the AI because the AI gave the school year (or kind) of the district's
current **English** notice. Without it the English notice has no known year, so the answer would be "Can't tell".

The 62 kind changes and 81 year changes also show up on district pages (the list of documents and their years), even
where they do not change the answer.

## 2. How I checked the AI labels

**Sample.** Each sample was drawn and committed before any of its documents got a second reading. Sample 2 and the
census were drawn after the first 300 had been read and scored (drawn from the documents not yet read, so no document
was picked because of its result).
- Frame: every document the AI labeled that still has a saved copy and that robots.txt did not block: **1,329**.
- Random sample 1: 300 documents, seed 20261217 (`bench/rigor/sample.json`, commit 4764ae9).
- Random sample 2: 600 more from the other 1,029, seed 20261218 (`bench/rigor/sample-random-2.json`, commit 2bd7d89).
  Together: **900 random documents (68% of the frame).**
- Census: of the 140 published documents whose AI label changed a value, 134 are in the frame. 100 were already in the
  random sample. The other 34 were added (`bench/rigor/sample-census.json`). They are **not** random, so they count only
  in the "labels that changed published data" row and the swap test, never in the random-sample table.
- 390 of the 900 (43%) had less than 50 characters of text. For those, both readers saw only the link text, file name
  and page address, the same thing the first AI saw.

**Second method A: a separate blind AI reader.** Claude Sonnet, run as separate sessions of about 100 documents each,
given only `bench/rigor/READER-INSTRUCTIONS.md` and the same inputs the first AI saw. It never saw the first AI's
answers, the code's answers, or the prompt the first AI got. Its questions are worded differently: kind of document,
whether it holds the parent-rights notice, language of the document's own text, school year, and how sure it is. It
was told to answer "null" rather than guess.

**Second method B: independent code rules** (`bench/rigor/code_rules.py`). Simple rules written fresh for this check,
not the crawler's code: school year by pattern, language by script and common words, kind by keywords. They abstain
when unsure. They share some signals with the first AI (both read the same link text and title), so they are a
cross-check, not a gold standard.

**Ranges** are 95% Wilson score intervals.

## 3. Results

### Random sample (900 documents)

| Field | First AI vs second AI (all 900) | …when both gave an answer | First AI vs code rules (where code answered) | Second AI vs code rules |
|---|---|---|---|---|
| Language | 696 of 900 (77.3%; 74.5–79.9%) | **573 of 578 (99.1%; 98.0–99.6%)** | 476 of 495 (96.2%; 94.1–97.5%) | 474 of 495 (95.8%; 93.6–97.2%) |
| School year | 844 of 900 (93.8%; 92.0–95.2%) | **178 of 180 (98.9%; 96.0–99.7%)** | 155 of 167 (92.8%; 87.9–95.8%) | 161 of 167 (96.4%; 92.4–98.3%) |
| Holds the parent-rights notice (yes/no) | 755 of 900 (83.9%; 81.3–86.1%) | same | — | — |
| Kind of document | **627 of 900 (69.7%; 66.6–72.6%)** | same | 420 of 515 (81.6%; 78.0–84.7%) | 238 of 515 (46.2%; 42.0–50.5%) |

Only the 510 documents with real text (50+ characters): language 481 of 510 (94.3%; 92.0–96.0%), school year 473 of
510 (92.7%; 90.2–94.7%), notice yes/no 392 of 510 (76.9%; 73.0–80.3%), kind 290 of 510 (56.9%; 52.5–61.1%).

What this says:
- **Language and school year:** when both readers name a value, they almost always name the same one. Most "all"
  disagreements are one reader saying "can't tell" where the other named a value.
- **Kind of document is the weak spot.** Nearly every kind disagreement is the same shape: the first AI (and the
  keyword rules) call something a "handbook" or "annual notice", and the second reader calls it "other". Examples from
  the disagreement list: a board governance handbook, a pesticide-use notice, a pest management plan, a Prop 28 report,
  a special-education rights notice, an English learner master plan. The second reader is stricter about what counts as
  the parent-rights notice. The first AI often goes by a word like "annual" or "handbook" in the title.
- The code rules agree more with the first AI than with the second on kind. That is because both lean on the same
  title words, not because either is right. A person would have to decide.

### The labels that changed published data (134 documents: random + census)

| What the AI changed | Second reader agrees | Notes |
|---|---|---|
| Kind (other → notice or handbook) | 37 of 60 (61.7%; 49.0–72.9%) gave the same kind | Under the pipeline's own rule (kind is notice/handbook **and** it holds the notice), the second reader would have promoted **25 of 60 (41.7%; 30.1–54.3%)** (`kindPromotedBySecondReader` in results.json). |
| School year (code found none) | 36 of 73 (49.3%; 38.2–60.5%) | 35 of the other 37: the second reader said it could not tell the year. Only 2 named a different year. When both named a year: 36 of 38. |
| Language | 1 of 1 | |

So the AI's kind and year are **least reliable exactly where they matter most**: where code could not tell. The first
AI often fills in "2026-27" for a document that does not show a year, and often calls a document the annual notice
because of a word in its title.

### Swap test: does it change any answer?

`bench/rigor/swap_check.py` runs the real export and publish code twice into a temp folder: once with the first AI's
labels (this reproduced **all 803 published answers exactly**), once with the second reader's labels in place of the
first AI's for all 934 documents it read. Code, crawl and PDF checks stay the same. Result (`bench/rigor/swap.json`):

- **796 of 803 answers stay the same (99.1%; 98.2–99.6%).**
- **7 change. 3 are among the 6 marked AI-dependent; 4 are not marked** (Buckeye Union Elementary / Chinese, Lennox / Spanish,
  Denair Unified / Spanish, Sutter Union High / Spanish). The marks do not catch every answer the second reader would move,
  and the Dec 17 run (where all 7 were marked) does not hold on the Dec 18 data. Six move from Not found online to Can't tell,
  one from Can't tell to Not found online.
- **No Found answer changes.** All 3 AI-dependent Found answers (Burbank Unified / Armenian, Jurupa Unified / Spanish,
  Corning Union Elementary / Spanish) stay Found.

| District | Language | Published | With the second reader's labels |
|---|---|---|---|
| Buckeye Union Elementary | Chinese | Not found online | Can't tell |
| Lennox | Spanish | Not found online | Can't tell |
| SBE - Olive Grove Charter - Orcutt/Santa Maria (marked) | Spanish | Not found online | Can't tell |
| SBE - Olive Grove Charter - Lompoc (marked) | Spanish | Not found online | Can't tell |
| SBE - Olive Grove Charter - Santa Barbara (marked) | Spanish | Not found online | Can't tell |
| Denair Unified | Spanish | Not found online | Can't tell |
| Sutter Union High | Spanish | Can't tell | Not found online |
| Burbank Unified | Armenian | Found | same |
| Jurupa Unified | Spanish | Found | same |
| Corning Union Elementary | Spanish | Found | same |

Six answers go from "Not found online" to "Can't tell" with the second reader. In the three Olive Grove Charter rows
(one shared document) the second reader could not confirm the year or kind of the current English notice; I have not
looked through the other three one by one. I have **not** changed any published answer because of this test.

### Disagreement list

Every field disagreement (720 across 934 documents) is in `bench/rigor/results.json` under `disagreements`, with the
document id, URL, both AI answers, the code rule's answer, the second reader's confidence, and whether that label
changed published data. Document text is not in git (it can hold staff names); it is in
`$FN_DATA_DIR/rigor/inputs*.json`. The second reader's confidence across the 900 random documents: high 391, medium
240, low 269.

## 4. Limits

- **The second reader is also an AI.** Two Claude models can share blind spots. Agreement between them is not accuracy.
- **No trained human coder has checked any of these labels.** That is the next step: two people code the same random
  ~200 documents (the 900 here are already drawn and committed) with a written codebook, without seeing either AI's
  answer; then report agreement between the people (Cohen's kappa) and each AI's agreement with them.
- The code rules for this check are simple and share title words with the first AI. They are a cross-check only.
- For 43% of the sample, nobody (neither AI nor code) saw the document's text, only its link and file name.
- The swap test changes labels only for the 934 documents the second reader read. All 134 in-frame documents whose AI
  label changed a published value are included; 6 such documents are outside the frame (no saved copy or robots.txt
  blocked) and keep the first AI's label.
- "Agree" means the same value after simple clean-up (e.g. "2026-2027" = "2026-27", "Mandarin" = Chinese).

## 5. Rerun it

```bash
python3 bench/rigor/make_sample.py 300            # random sample 1 (seed 20261217)
python3 bench/rigor/make_sample.py extend 600     # random sample 2 (seed 20261218)
python3 bench/rigor/make_sample.py census         # the rest of the documents whose label changed published data
#   second reader: give each batch + bench/rigor/READER-INSTRUCTIONS.md to a fresh Sonnet session -> answers-N.jsonl
python3 bench/rigor/score.py                      # agreement table -> bench/rigor/results.json
cd pipeline/crawl && ~/Hackathons/_data/fairnotice/crawl/.venv/bin/python ../../bench/rigor/swap_check.py   # swap test
```
