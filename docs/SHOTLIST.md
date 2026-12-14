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

Record each clip 5–10 seconds longer than needed. Total target 2:45 (SCRIPT v2).
