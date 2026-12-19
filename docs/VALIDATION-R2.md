# Fair Notice — validation study, round 2 (Dec 19, 2026)

Short version: I drew 120 verdicts at random before checking anything, then re-checked each one two ways: a script that
re-fetches the cited page, and a fresh AI reader (Claude Haiku) that never saw the verdict. **When the reader could settle
it, it agreed with "Found" 35 of 39 times (89.7%, 95% range 76.4–95.9%) and with "Not found online" 18 of 19 times (94.7%,
95% range 75.4–99.1%).** If I count only the "Found" files the reader actually opened (not just saw listed), it is 9 of 13
(69.2%, range 42.4–87.3%). This is an AI reader, not a person. No trained human has checked these answers. I did not change
any published verdict. Five disagreements are listed below.

Numbers come from `data/validation/r2-summary.json` and `data/validation/r2.csv`. Nothing here is typed from memory.

## What I tested

The unit is a **pair**: one district and one language it is required to write notices in. Fair Notice publishes one of
three verdicts for each pair: Found / Not found online / Can't tell. The live data has 803 pairs (Found 227, Not found
online 20, Can't tell 556).

The question the reader answered: is a current (2026-27 or 2025-26) parent-rights notice (the yearly Annual Notification,
EC 48980, or a handbook that contains it) posted online in this language? Posting online is not the only way a district can
send notices, so none of this says a district broke a rule.

## The sample

- Drawn with seed **20261219** at 2026-12-19 10:26 AM PT, **before any checking**, by `bench/validation/make_sample.py`.
  The sample is saved in `bench/validation/sample-r2.json` and was never redrawn or edited.
- Quotas: **Found 50** (of 227), **Not found online 20** (of 20), **Can't tell 50** (of 556).
- Only 20 "Not found online" pairs exist now, so that group is **every one of them**, not a sample. Its range is not
  sampling error. It only shows how few pairs there are.
- 107 of the 120 pairs are Spanish. Of the 50 "Found" pairs, 32 cite a file the crawler opened and 18 cite a link only.
- Overlap with my earlier checks (`docs/ACCURACY.md`, Dec 14 and Dec 17): 43 of the 120 pairs were also in those samples
  (all 20 "Not found online", 19 "Found", 4 "Can't tell"). The new reader is a different, cheaper model and the Dec 14/17
  checks used different checkers, so these are fresh reads, but they are not 120 brand-new pairs.

## How each pair was checked

1. **Scripted re-fetch** (`bench/validation/refetch.py`). For "Found", I re-fetched every cited notice file. For "Not found
   online" and "Can't tell", I re-fetched the district's site. It honors robots.txt. Of 129 fetches, 107 loaded and 22 were
   blocked by robots.txt. Results: `refetch-r2.json`.
2. **Blind AI read.** One fresh Claude Haiku session per pair (`bench/validation/run_reader.py`, prompt in
   `READER-PROMPT.md`). It was given only the district name, county, site address and language. It never saw the verdict or the
   evidence. Its one tool is a wrapper around `bench/blind_browse.py`: robots.txt honored, 1 page per second per host, at
   most 15 page loads per pair (median used: 6). It answered YES, NO or CANT_CHECK and wrote down what it saw.
3. **Re-fetch of every reader YES** (`verify_reader_urls.py`, 43 URLs), so a YES counts as proven only if a script can load
   the file and see a current year in its text or address.
4. **Scoring** (`bench/validation/score.py`) with Wilson 95% ranges.

Reader YES answers are sorted by basis:

- **opened-verified**: the reader read the file and my script's own re-fetch found a current year in its text or address. The reader's own word about the year is not enough.
- **listed-only**: a district page lists a file whose title names the language and a current year, but robots.txt blocks
  opening it. It counts as YES, and I report the opened-only figure next to it.
- **unverified**: the reader said it opened the file but my re-fetch failed. Scored "unsettled".

Agreement rule: for "Found", YES agrees, NO disagrees, CANT_CHECK is unsettled. For "Not found online", NO agrees, YES
disagrees, CANT_CHECK is unsettled. Precision is agree ÷ (agree + disagree). "Can't tell" has no precision; I report what
the reader found.

## Results

| Published verdict | Pairs | Agree | Disagree | Unsettled | Agreement of settled | 95% range |
|---|---|---|---|---|---|---|
| Found | 50 | 35 | 4 | 11 | 35 of 39 = 89.7% | 76.4–95.9% |
| Found, counting only files the reader opened | 50 | 9 | 4 | — | 9 of 13 = 69.2% | 42.4–87.3% |
| Not found online (all 20 that exist) | 20 | 18 | 1 | 1 | 18 of 19 = 94.7% | 75.4–99.1% |

If every unsettled pair is counted as a miss, "Found" is 35 of 50 (70.0%) and "Not found online" is 18 of 20 (90.0%).

Of the 35 "Found" agreements, 26 are listed-only and 9 are opened-verified. That is why the opened-only row is lower and
wider. The scripted re-fetch of the cited "Found" files says: 16 "confirmed" (Spanish text with a current year; that only means
the file looks like a current Spanish notice, and V071 is one of the 16), 16 opened but not confirmed, 18 blocked by robots.txt.

For Spanish "Not found online" pairs: 14 agree, 1 disagrees, 1 unsettled.

All reader answers: YES 43, NO 44, CANT_CHECK 33.

### "Can't tell" — did it hide a posted notice?

Of 50 "Can't tell" pairs, the reader found a current notice posted for **7**, said NO for 22, and could not check 21. Of the 29
it could settle, that is **7 of 29 = 24.1%** (range 12.2–42.1%). Five of the 7 are listed-only (a district page lists the file, robots.txt blocks opening it); two (V019 Oakley, V062
Maxwell) are opened-verified. So "Can't tell" can hide a posted notice, and I keep that label honest on the site
rather than treating it as "not posted".

## Disagreements (verdicts NOT changed)

After scoring, I looked at each disagreement myself with a script re-fetch (`bench/validation/followup-r2.json`).

| Pair | Published | What I found |
|---|---|---|
| V016 Ravenswood | Found | **Reader missed it.** The cited 2026-27 Info Handbook and Annual Notifications PDF still loads and is in Spanish and English. Published verdict looks right. |
| V078 Santa Clara County Office of Education | Found | **Reader missed it.** The cited Spanish Annual-Notification PDF (267 pages, 2025-26) loads and cites EC 48980. Published verdict looks right. |
| V071 Evergreen Union | Found | **Published verdict looks wrong.** The cited file is an 11-page Spanish Transportation Parent Handbook with no mention of 48980 or parent rights. The crawler's phrase rules marked it as holding the notice. Listed for the planner. |
| V086 Salinas City | Found | **Could not settle.** The cited flip-book viewer can't be read by a script, and the reader found no Spanish notice on the site. |
| V048 Los Angeles County Office of Education | Not found online | **Published miss, or a scope call.** The reader found a real 2025-26 Spanish Annual Notification Report on LACOE's Schools page. It covers LACOE's own schools only, and the 2026-27 report is English only. Whether that counts for the whole county office is a judgment call. |

Counts: reader-missed 2, published-wrong 1, published-missed 1, could-not-settle 1. These are the 5 disagreements in the
table above (4 "Found" plus 1 "Not found online"). Two were the reader's mistake. Two point at a real problem in the
published data (V071 and V048). Each pair's note is in the `followUpClass` and `followUp` columns of `r2.csv`.

## What this does not show

- The reader is an AI (Claude Haiku), not a person. **No trained human coded these pairs.** Royce Kimmons asked for
  random-subset rigor checks of AI decisions and for humility about AI results; this is that check, and it still needs a
  human second coder before anyone cites it as ground truth.
- The reader had 15 page loads per pair and could not open files blocked by robots.txt. "Listed-only" YES answers rest on a
  title and a year, not on reading the file.
- 107 of 120 pairs are Spanish. The numbers say little about Chinese, Hebrew and other languages.
- The "Found" range is for the 227 published "Found" pairs only. It says nothing about the 556 "Can't tell" pairs except
  through the 50-pair sample above.
- Haiku and Sonnet are different readers. This study does not replace the Dec 14 and Dec 17 checks in `docs/ACCURACY.md`;
  it adds to them.

## Cost

$0 paid API. The reader ran on the Claude subscription (headless `claude -p`, Haiku) and the scripts use plain HTTP.

## Files

- Code: `bench/validation/make_sample.py`, `refetch.py`, `run_reader.py`, `READER-PROMPT.md`, `browse.sh`,
  `verify_reader_urls.py`, `score.py`, `followup-r2.json`. `bench/blind_browse.py` now also accepts `V###` pair ids.
- Data: `data/validation/r2.csv` (one row per pair), `data/validation/r2-summary.json` (the numbers above).
- Raw answers, logs and re-fetch results (outside git): `~/Hackathons/_data/fairnotice/bench/validation/`.
- The `/research` page shows the same table (English and Spanish) from `r2-summary.json`.
- Tests: `tests/pipeline/validation/test_score.py` and `tests/schema/validation.test.ts`.
