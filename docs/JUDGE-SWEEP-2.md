# JUDGE SWEEP 2 — mock judges on FULL live data (Tue Dec 15, 2026, ~12:30 PM PT)

Method: same as round 1. Four fresh Sonnet subagents, each given ONLY the site (visible text, accessibility tree, full-page
screenshots at 375 px and 1440 px) for /, /languages, /method and three district pages: San Francisco Unified (Chinese + Arabic +
Spanish Found), Irvine Unified (Chinese + Spanish Not found online) and Los Angeles Unified (5 of 5 Can't tell). Build: next 5e2bfee
with FN_DATA=live (FULL mode: 803 required district-language pairs). No code, no Devpost, no video. They are AI judges, not
people: use the scores to rank fixes, not as a forecast.

## Scores vs round 1

| Judge | Round 1 (Dec 13, access-only data) | Round 2 (Dec 15, FULL data) | Change |
|---|---|---|---|
| (a) Ryze /100 | Innovation 14 · Impact 16 · Technical 14 · Design 10 · Presentation 10 = **64** | Innovation 14 · Impact 19 · Technical 19 · Design 10 · Presentation 10 = **72** | +8 |
| (a) Ryze sub-scores | Use of AI 6/10 · Impact on students 5/10 | Use of AI 5/10 · Impact on students 6/10 | −1 / +1 |
| (b) Hack4Service /40 | Impact 8 · Creativity 6 · Execution 5 · Accessibility 6 = **25** | Impact 8 · Creativity 7 · Execution 7 · Accessibility 6 = **28** | +3 |
| (c) Blind screen-reader parent | Site's accessibility 7 · Clarity 4 | Site's accessibility 8 · Clarity 6.5 | +1 / +2.5 |
| (c) Task "is my district's notice posted + readable?" | home, Kelseyville, LAUSD: with difficulty | SF: yes · Irvine: yes · LAUSD: with difficulty | better |
| (d) Spanish-speaking parent | Use 3 · Trust 4 · In my language 1 | Use 4 · Trust 6 · In my language 3 | +1 / +2 / +2 |

What changed their minds since round 1: the answer-first "What I found" box with a per-language verdict, named schools and
percentages behind each required language, the request letter in the parent's language, and the honest "posting online is not the
only way" framing (all four praised it).

## What they agreed on this time

1. **The language table is cut off on a phone** (a, b, d). At 375 px the table scrolls sideways inside its box, so the screenshot shows
   "Not found onlin" and hides the file and screen-reader columns. The page itself does not scroll sideways (axe + overflow test pass),
   but a parent on a phone sees half the answer.
2. **"Can't tell" reads as a non-answer** (a, b, c, d). LAUSD repeats "My crawler did not find a current notice in any language, so it
   cannot say about this one." twice per language (reason + "What was checked"), five times over. It never says WHY (blocked for
   robots? no year on the file? nothing found?) or what a parent can do.
3. **Repeated text and long pages** (b, c). Same sentence in the reason and in "What was checked"; the PDF status sentence ~12 times on SF.
4. **Wording**: "A Arabic copy" (c), "crawler" jargon (c, d), "Partly readable" vague (c).
5. **"Hear it" compares example files that are not the yearly notice** (a, b, c) — on LAUSD it is a 1-page file with no year and an IEP slide deck.
6. **English-only site** (d) and a request letter that always mentions a screen reader (d).
7. **Home numbers**: 438 vs 449 still needs a second read (a, b).

## Ranked fix list (expected points ÷ effort)

| # | Fix | Who | Est. gain | Effort | Status |
|---|---|---|---|---|---|
| 1 | Phone layout for "Languages this district must use": stacked cards (language, verdict, schools, file, readable?) under 640 px; table stays on wider screens | a b d | +2 to +3 | S | THIS JOB |
| 2 | "Can't tell" says why, in one plain line from the published data (files blocked for robots / file has no school year / only older copies / nothing posted the crawler could find), plus what a parent can do | a b c d | +2 to +4 | M | THIS JOB |
| 3 | Drop the repeated sentence ("What was checked" when it equals the reason); "An Arabic", "my search tool" instead of "crawler" in shown text | b c d | +1 | S | THIS JOB |
| 4 | "Hear it": say when an example file is not the yearly notice | a b c | +1 | S | THIS JOB |
| 5 | Show "Found (link only — I could not open the file)" when owed3's `evidence` field lands | task | +1 (trust) | S | THIS JOB if on next |
| 6 | /method: accuracy headline from docs/ACCURACY.md | task, a | +1 (technical) | S | THIS JOB if on next |
| 7 | Home: say "449 found, 438 tested" plainly | a b | +0.5 | S | THIS JOB |
| 8 | Request letter: a version without the screen-reader line; default to the district's top required language | c d | +1 | M | BOARD (letters are machine-translated in 14 languages; new wording needs new translations + checks) |
| 9 | Spanish UI | d a b | +3 to +5 | L | BOARD (needs a reviewed translation; past freeze risk) |
| 10 | District office contact on the letter box; "is my school covered?" lookup | d | +1 | M | BOARD (needs a public contact source; school lookup is a new feature) |
| 11 | Turn more "Can't tell" into answers (hand-check the biggest districts, e.g. LAUSD) | a | +2 | L | BOARD (DATA) |

(Results of step 3 are at the bottom of this file.)

## Results of step 3 (fixes made)

| # | Result |
|---|---|
| 1 | Done. Under 640 px the language table turns into stacked cards (language, verdict, schools, file + readable badge, or why there is no file). The table shows from 640 px up. Sample test + 375 px screenshot. |
| 2 | Done. Every "Can't tell" now says why in one line, worked out from the published files only (lib/data/cant-tell.ts): website blocked downloads / files show no school year / only older years / a current handbook without the notice / an older copy in this language / language unclear / nothing found. Then "What you can do: Ask the school office for this year's notice in <language>" with a link to the request. The table's file column shows the same why. Live split of 559 Can't tell after owed3's republish: every one gets a cause (vitest checks it). |
| 3 | Done. "What was checked" no longer repeats the reason. Shown text says "An Arabic", "my search tool" (not "crawler"). |
| 4 | Done. Hear it says "This is not the yearly parent rights notice. It is the closest file of this kind I could check." when the example is another kind of file. |
| 5 | Done. owed3's `evidenceBasis` landed (named so because `evidence` was taken). A link-only Found shows the badge "Found (link only)" plus "I could not open the file." in the table, phone cards and /languages, and a full sentence on the language card and in "What the words mean". 53 of 162 Found are link-only. |
| 6 | Done. /method "How often is it right?" right after the intro: Found right 27 of 27, Not found online right 28 of 37 (76%), Can't tell was posted in 5 of 10. Counted from bench/results.json at build time (a vitest checks it matches docs/ACCURACY.md). Says the checkers are AI (Claude Sonnet), not people, and the sample is small. |
| 7 | Done. Home: "I opened 449 of these PDFs and ran the full test on 438." |
| 8–11 | BOARD (see the table above). |

Checks after the fixes: tsc, eslint, vitest 112, Playwright sample 29, Playwright live (FULL data, after owed3's republish) 28 — all pass.
