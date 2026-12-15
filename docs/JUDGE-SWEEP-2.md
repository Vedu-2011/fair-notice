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
