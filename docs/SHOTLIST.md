# SHOTLIST — screen clips for docs/SCRIPT.md (record the live site; sizes: D = 1440 wide, M = 375 wide)
Use the deployed `next` preview with FN_DATA=live. Zoom the browser so text is readable on a phone screen. No real person's name, email or phone on screen.

| # | Script part | Page | What to do on screen | Size |
|---|---|---|---|---|
| 1 | 1 Problem | /district/30736500000000 (Irvine Unified) | Start on the top. Slowly scroll to the 2026-27 annual notice card: file name "26.27 ANTP FINAL_08.07.2026.pdf", 80 pages, Not tagged. Pause on it. | D |
| 2 | 1 Problem | same page, the PDF checks box | Point at "Not tagged" and the PDF/UA failed-rules line. | D |
| 3 | 2 Demo | / (home) | Show the headline numbers, then click into a district from the search box. | D |
| 4 | 2 Demo | /district/30736500000000 | Show the notice list: kinds, language, school year, link to the real PDF. | D |
| 5 | 2 Demo | same page, Hear it | Open "Hear it" and read one line aloud. | D |
| 6 | 2 Demo | same page, request box | Open the request letter, show it filled in for this district. (FULL mode: also show a Found / Not found online / Can't tell badge.) | D |
| 7 | 3 How it works | /method | Scroll the steps: rule, crawler, robots.txt line, AI label line. | D |
| 8 | 3 How it works | a district page with an AI-labeled notice | Show the "AI suggested this language label" note. | D |
| 9a | 4 Language results | / (home), then one district page with a "Not found online" badge | Show the language numbers (required pairs, Found / Not found online / Can't tell), then open a district and point at one badge and its reason. | D |
| 9 | 5 Impact | / (home) | Hold on the four access numbers: districts with a current notice, PDFs checked, tagged, PDF/UA passed. | D |
| 10 | 6 Accessibility | /district/30736500000000 | Tab through the page with the keyboard only (visible focus ring), no mouse. | D |
| 11 | 6 Accessibility | / and a district page | Phone-size view (375 px); then browser zoom 200 percent. | M |
| 12 | 6 Accessibility | terminal or Playwright report | Show the axe test passing with 0 serious / critical. Only if `npm run e2e` passes first. | D |

Record each clip 5–10 seconds longer than needed. Total target 2:45 (SCRIPT v3).

## Recorded clips (job 440, Dec 15, 2026): file → script line
Made by `node scripts/clips/record.mjs` (Playwright, 1440x900 unless noted, smooth scrolling, a visible cursor that glides, never jumps).
Files are in `~/Hackathons/Hack4Service/_video/clips/` (outside git; the folder has its own .gitignore). Re-run one shot: `node scripts/clips/record.mjs 08`.
Needs a local build with `FN_DATA=live` served on port 3032 (see the top of record.mjs). Shot 12 (axe test passing) is a terminal capture: not recorded here, run `npm run e2e` and screen-record it by hand.

| Shot | File (.webm) | Length | Script v3 line it covers |
|---|---|---|---|
| 01 | 01-irvine-notice-card.webm | 12.8 s | 1 Problem: 'I found the English notice for 2026-27, 80 pages with no tags' |
| 02 | 02-irvine-pdf-checks.webm | 11.3 s | 1 Problem: 'no tags' (the PDF checks box, failed rules) |
| 03 | 03-home-search.webm | 12.5 s | 2 Demo: 'I built Fair Notice. It reads California's own data files' |
| 04 | 04-irvine-notice-list.webm | 11 s | 2 Demo: 'opens the PDFs it finds. Each language gets one of three answers' |
| 05 | 05-hear-it.webm | 11.8 s | 2 Demo: 'A Hear it button explains what a screen reader will do with a file' |
| 06 | 06-languages-and-request.webm | 13.5 s | 2 Demo: 'Each language gets one answer: Found, Not found online, or Can't tell' (also shows the request letter; not in the v3 voice-over) |
| 07 | 07-method-steps.webm | 12.5 s | 3 How it works: 'The rule is plain code ... respects robots dot text' |
| 08 | 08-ai-label-note.webm | 12.1 s | 3 How it works: 'Claude Haiku proposes a label, and the page marks it' |
| 09 | 09-home-access-numbers.webm | 10.5 s | 5 Impact: 'Of the 449 notice PDFs I opened, 282 have tags ...' |
| 09a | 09a-home-language-numbers.webm | 9.5 s | 4 Results: '[pairs] district-and-language pairs are required. I found a notice for ...' |
| 09b | 09b-method-accuracy.webm | 13.3 s | 4 Results: 'How sure am I? Two AI checkers ... Found was right 27 of 27' |
| 10 | 10-keyboard-only.webm | 11 s | 6 Accessibility: 'It works with only a keyboard' |
| 11 | 11-phone-375.webm | 11.7 s | 6 Accessibility: 'at 375 pixels wide' (phone size) |
| 11z | 11z-zoom-200.webm | 7.3 s | 6 Accessibility: 'and at 200 percent zoom' (720x450 CSS px at 2x = browser zoom 200) |

Shot 11 is 375x812 (phone). Shot 11z is a 720x450 viewport at 2x scale, which is browser zoom 200 percent, saved at 1440x900. Shot 09a and 09 show the numbers as published on Dec 15 after the link-only rule: record again if the data changes.
