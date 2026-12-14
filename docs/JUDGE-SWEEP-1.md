# JUDGE SWEEP 1 — mock judges on the live-data site (Sun Dec 13, 2026, 10:45 PM PT)

Method: four fresh Sonnet subagents, each given ONLY the site pages (page text, accessibility tree, 375 px + 1440 px
screenshots of /, Kelseyville, LAUSD and /method; built with FN_DATA=live, ACCESS-ONLY / language data pending) plus a
persona. They saw no code, no Devpost, no video. They are AI judges, not people: use the scores to rank fixes, not as a
forecast. Build they saw: next 12ba147 (home said 444 PDFs / 234 districts; data since republished to 449 / 241).

## Scores

| Judge | Scores | Total |
|---|---|---|
| (a) Ryze | Innovation 14/20 · Impact 16/25 · Technical 14/25 · Design 10/15 · Presentation 10/15. Use of AI 6/10. Impact on students 5/10 | **64/100** |
| (b) Hack4Service | Impact 8/10 · Creativity 6/10 · Execution 5/10 · Accessibility & inclusive design 6/10 | **25/40** |
| (c) Blind screen-reader parent | Site's own accessibility 7/10 · Clarity of what it tells me 4/10. Task "is my district's notice readable?": home with difficulty, Kelseyville with difficulty (answer not given), LAUSD with difficulty, method yes | 7 / 4 |
| (d) Spanish-speaking parent, little English | Could I use it 3/10 · Trust 4/10 · In my language 1/10 | 3 / 4 / 1 |

What all four agreed on (the pattern, not any one score):
1. **No answer on the district page.** It is a flat list of 11–38 near-identical file cards. No "current notice: found / readable?" line at the top.
   The "Found / Not found / Can't tell" words are defined at the bottom and used nowhere (language counts are pending — DATA).
2. **Numbers look like they disagree** (home 444 PDFs / 384 skipped / 234 districts vs /method 1,903 PDFs / 1,971 skipped / 693 districts).
   They count different things (home = yearly parent rights notices only; /method = every document), but nothing says so. "0 of 444 pass" with no reason looks like a broken checker.
3. **Jargon and noise on every card:** "PDF/UA-1", "veraPDF", "tagged", "robots", "claude-haiku (headless, subscription)" repeated ~25 times, "Unknown language",
   and contradictory lines ("passes the basic checks" next to "did not pass, 4 rules failed").
4. **Identical link names** ("English complaint procedures notice (PDF)" ×N), duplicate rows for one URL, files in random order, old years mixed with current.
5. **English-only site** for an audience that is not.
6. **"Hear it" has no sound and its examples are the wrong files** (a complaint regulation or an IEP slide deck, not the yearly notice).
7. Small a11y gaps: unnamed search landmark, "Search" announced three times, no announced search-result count.

## Merged fix list, ranked by expected points ÷ effort

Gain = the judges' own estimates, summed across rubrics (rough). Effort S/M/L. "THIS JOB" = done in step 3. "BOARD" = not UI/copy/a11y or too big; written for the planner.

| # | Fix | Who asked | Est. gain | Effort | Status |
|---|---|---|---|---|---|
| 1 | District page: answer-first summary under the h1 (current yearly notice found? readable? plus "write the district" link to the letter) | a b c d | +4 to +6 (Design, Impact, Clarity) | M | THIS JOB |
| 2 | Sort + group the file list: yearly notice first, current years first, older/other behind "Show N older files"; unique link text (language, year, pages); drop duplicate URLs | a b c | +3 to +4 | M | THIS JOB |
| 3 | Plain card wording: one status word (Readable / Partly / Not readable), no model name, one short AI note, "Language not identified" instead of "Unknown language", jargon out of the main line | a b c d | +2 to +3 | S | THIS JOB |
| 4 | Make the numbers add up: say "yearly parent rights notices" on home, show one funnel on /method with both denominators, say why PDFs fail (most common failed rules) | a b c | +2 to +3 | S | THIS JOB |
| 5 | Home for a parent: search box right under the heading; PDF facts below it; plain first sentence for each fact | d b | +2 | S | THIS JOB |
| 6 | "Hear it": use the actual yearly notice when it exists, one sentence per file, say which file | a c | +1 to +2 | S | THIS JOB |
| 7 | A11y: name the search landmark, one "Search" label, announce "N districts found", label current-year language | c | +1 | S | THIS JOB |
| 8 | Readability on the district page ("N pages, reads at about grade X") — only if the published data has it | task | +1 | S | THIS JOB if data has it, else BOARD |
| 9 | Load the CDE language counts and show a verdict per language (the product's headline claim) | a b c d | +6 to +9 | L | BOARD (DATA / pipeline) |
| 10 | Human-translated Spanish + Vietnamese UI (switch, headline, search, "ask for it") | a b d | +3 to +5 | M–L | BOARD (needs reviewed translations; letters already in 14 languages) |
| 11 | District office contact on the letter box | d | +1 | M | BOARD (DATA: public district contact, no private people) |
| 12 | Real audio clip for "Hear it" | a b | +1 to +2 | M | BOARD (needs a screen-reader recording by Vedhanth) |
| 13 | Most-common failed PDF/UA rules, in plain words, as published data | a | +1 | S | BOARD (DATA) |

(Results of step 3 are at the bottom of this file.)


## Results of step 3 (fixes made)

| # | Result |
|---|---|
| 1 | Done. District page starts with "What I found": one row per language with a status word and a plain sentence, then a link to the letter box. If no current yearly notice was found, it says so and says the district may still send it on paper or by app. |
| 2 | Done. Files are sorted newest year first, then notice kind. Duplicate URLs are dropped (the row with PDF checks wins). Link text names language, year and pages. Handbooks, other documents and older files sit behind one "N files" toggle. |
| 3 | Done. One status word per file (Readable / Partly readable / Not readable / Not checked). The AI note no longer names the model. "Language not identified" replaces "Unknown language". PDF checks sit behind "The checks behind this". |
| 4 | Done. Home says "yearly parent rights" everywhere and adds "Why none pass" from the real data. /method has "How the numbers fit together" with both denominators. The home numbers now come from the manifest summary, and a test checks they match a recount. |
| 5 | Done. The search box is directly under the heading, and the nav link reads "Find a district". |
| 6 | Done. "Hear it" prefers the yearly notice, gives one sentence per check, and says plainly it is not a recording. |
| 7 | Done. Search landmark is named "District search", and the extra hidden "Search" heading is gone. Axe passes on sample and live. |
| 8 | Not done. The published data has no readability field yet (owed2 owns it). Left for the planner. |
| 9 to 13 | BOARD / NEEDS-VEDHANTH, not UI work. |

Checks: tsc, eslint, vitest (76), Playwright + axe on sample (18) and with FN_LIVE=1 (14) all pass.
