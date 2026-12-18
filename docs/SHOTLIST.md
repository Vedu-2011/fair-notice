# SHOTLIST — screen clips for docs/SCRIPT.md (record the live site; sizes: D = 1440 wide, M = 375 wide)
Use the deployed `next` preview with FN_DATA=live. Zoom the browser so text is readable on a phone screen. No real person's name, email or phone on screen.

| # | Script part | Page | What to do on screen | Size |
|---|---|---|---|---|
| 1 | 1 Problem | /district/30736500000000 (Irvine Unified) | Start on the top. Slowly scroll to the 2026-27 annual notice card: file name "26.27 ANTP FINAL_08.07.2026.pdf", 80 pages, Not tagged. Pause on it. | D |
| 2 | 1 Problem | same page, the PDF checks box | Point at "Not tagged" and the PDF/UA failed-rules line. | D |
| 3 | 2 Demo | / (home) | Show the Irvine story at the top, then type in the search box and click a district (Enter also opens the first match). | D |
| 4 | 2 Demo | /district/30736500000000 | Show the notice list: kinds, language, school year, link to the real PDF. | D |
| 5 | 2 Demo | same page, Hear it | Open "Hear it" and read one line aloud. | D |
| 6 | 2 Demo | same page, request box | Open the request letter, show it filled in for this district. (FULL mode: also show a Found / Not found online / Can't tell badge.) | D |
| 7 | 3 How it works | /method | Scroll the steps: rule, crawler, robots.txt line, AI label line. | D |
| 8 | 3 How it works | a district page with an AI-labeled notice | Show the "AI suggested this language label" note. | D |
| 9a | 4 Language results | / (home), then one district page with a "Not found online" badge | Show the language fact (big number, then the Found / Not found online / Can't tell bars with counts), then open a district and point at one badge and its reason. | D |
| 9 | 5 Impact | / (home) | Hold on the screen reader fact (`#fact-reader`): PDF/UA passed, PDFs opened, tagged, untitled, all written as sentences. | D |
| 10 | 6 Accessibility | /district/30736500000000 | Tab through the page with the keyboard only (visible focus ring), no mouse. | D |
| 11 | 6 Accessibility | / and a district page | Phone-size view (375 px); then browser zoom 200 percent. | M |
| 12 | 6 Accessibility | terminal or Playwright report | Show the axe test passing with 0 serious / critical. Only if `npm run e2e` passes first. | D |

Record each clip 5–10 seconds longer than needed. Total target 2:45 (SCRIPT v4 FINAL).

## Recorded clips (job 470, Thu Dec 17, 2026, ~4:10 PM PT): file → script line (SCRIPT v4 FINAL)
Re-recorded on the new look (next at 92ac3a8 + SCRIPT v4, FN_DATA=live, port 3032) with `node scripts/clips/record.mjs`
(Playwright, 1440x900 unless noted, smooth scrolling, a visible cursor that glides, never jumps). Files are in
`~/Hackathons/Hack4Service/_video/clips/` (outside git). The Dec 15 set (old look, old numbers) is kept in `_video/clips-dec15/`.
Re-run one shot: `node scripts/clips/record.mjs 08`. Needs a build with `FN_DATA=live` served on port 3032 (see the top of record.mjs).
Every clip was opened and one frame per clip was looked at: all show the new look and the Dec 17 numbers.

| Shot | File (.webm) | Length | Script v4 line it covers |
|---|---|---|---|
| 01 | 01-irvine-notice-card.webm | 13.0 s | 1 Problem: 'I found the English notice for 2026-27, 80 pages with no tags' |
| 02 | 02-irvine-pdf-checks.webm | 11.9 s | 1 Problem: 'no tags' (the PDF checks box, failed rules) |
| 03 | 03-home-search.webm | 12.2 s | 2 Demo: 'I built Fair Notice. It reads California's data files' (new home page: the Irvine story, then type "Irvine" in the search) |
| 04 | 04-irvine-notice-list.webm | 11.0 s | 2 Demo: 'opens the PDFs it finds. Each language gets one answer' |
| 05 | 05-hear-it.webm | 11.8 s | 2 Demo: 'Each district page has a section called What a screen reader does with these files' (file name still says hear-it) |
| 06 | 06-languages-and-request.webm | 13.2 s | 2 Demo: 'Found, Not found online, or Can't tell' (also shows the request letter; not in the voice-over) |
| 07 | 07-method-steps.webm | 12.5 s | 3 How it works: 'The rule is plain code ... respects robots dot text' |
| 08 | 08-ai-label-note.webm | 12.0 s | 3 How it works: 'Claude Haiku proposes a label, and the page marks it' |
| 09a | 09a-home-language-numbers.webm | 9.5 s | 4 Results: '803 district-and-language pairs are required. I found a notice for 195 ...' |
| 09b | 09b-method-accuracy.webm | 13.2 s | 4 Results: 'How sure am I? ... 27 of 27 ... 28 of 37 ... not a new blind test' |
| 09 | 09-home-access-numbers.webm | 10.5 s | 5 Impact: 'Of the 455 notice PDFs I opened, 284 have tags ... only 1 of 455 passed' |
| 10 | 10-keyboard-only.webm | 11.2 s | 6 Accessibility: 'It works with only a keyboard' |
| 11 | 11-phone-375.webm | 11.8 s | 6 Accessibility: 'at 375 pixels wide' (375x812, phone size) |
| 11z | 11z-zoom-200.webm | 7.3 s | 6 Accessibility: 'and at 200 percent zoom' (720x450 CSS px at 2x = browser zoom 200, upscaled to 1440x900; fixed the grey-quadrant bug the Dec 15 clip had) |
| 12 | 12-axe-check.webm | 13.8 s | 6 Accessibility: the axe test passing. A SPED-UP REPLAY (about 10 s) of one real run of `npx playwright test tests/ui/live.spec.ts` against the live build: 28 passed, 0 failed (3.7 min really). Made by `node scripts/clips/axe-terminal.mjs [saved-run.json]`; the saved run is `_video/clips/12-axe-check-run.json`. Say "sped up" if you speak over it. |

## Dec 17, 2026 new look (job 450, owed1): what changed for the clips
Every id and text the recorder uses still works on the live build (checked on port 3030: `#lang-chinese`, `#answer-heading`,
`#hear-heading`, `#langs-heading`, `#do-heading`, `select`, the 80-page Irvine card, searchbox, `#fact-language`, `#fact-reader`,
`#accuracy-heading`, "Handbooks, other documents", "Language suggested by an AI helper"). Only the look changed: serif headlines,
the home page now opens with the Irvine story, numbers are sentences with one big number, status badges have shapes, and the
district page leads with "What I found". Re-record all clips (03 and 09a look the most different). The scroll distances in
shots 03 and 09 were set for the old home page; check that the search box and the facts are on screen.
