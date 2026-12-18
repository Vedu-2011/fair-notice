# Devpost gallery — Fair Notice

Upload in this order. Every image is 1500 × 1000 PNG (3:2, the ratio Devpost asks for), under 5 MB.
Each one is a real screenshot of the site running on live data (manifest published 2026-12-17 15:52 PT),
with one caption on top. Caption numbers come from `public-data/live/manifest.json` (key in brackets).
Rebuild: `FN_DATA=live next start -p 3035`, then `node scripts/gallery.mjs`.

Devpost has a caption box under each gallery image: paste the caption. The alt text is for the README or anywhere else
that takes alt text.

| # | File | Caption | Alt text |
|---|------|---------|----------|
| Cover | docs/gallery/cover.png | Fair Notice | Fair Notice. Can every California parent read the notice of their rights? 195 of 803 required languages: notice found online. 966 California school district websites checked, December 2026. [found, pairsRequired, districtsCrawled] |
| 1 | docs/gallery/1-irvine-story.png | Irvine owes Chinese at 20 schools. I found only English online. [spotlightChineseSchools] | Fair Notice home page. Irvine Unified has schools where 15% or more of students speak Chinese (20 schools) or Spanish (1 school). The only copy of its yearly parent rights notice found online is in English, 80 pages, with no tags for a screen reader. |
| 2 | docs/gallery/2-district-report.png | Each district's report: the languages it owes, and what I found. | Irvine Unified district page. "What I found: 0 of 2 required languages: notice found online." A table lists Chinese and Spanish, each marked Not found online, with the schools at 15% or more. |
| 3 | docs/gallery/3-by-language.png | I found the notice online for 195 of 803 required languages. [found, pairsRequired] | The By language page. A table shows, for each language, how many districts owe it and how many were Found, Not found online or Can't tell. Spanish: 677 districts, 167 found. Chinese: 45 districts, 8 found. Vietnamese: 16 districts, 7 found. |
| 4 | docs/gallery/4-screen-reader.png | 1 of 455 yearly notices passed the full screen-reader test. [heroPdfUaPassed, heroPdfUaTested] | "What a screen reader does with these files" on the Irvine Unified page. Two cards compare a harder-to-hear 80-page notice with no title and no tags against an easier-to-hear 3-page complaint procedures notice (a different notice, not the yearly one) that has a title and tags. |
| 5 | docs/gallery/5-request-letter.png | A request any parent can send, in their own language. | "What you can do" on the Irvine Unified page. A language menu set to Spanish, a note that the letter is machine-translated and no person has checked the wording, and the start of the Spanish request letter citing Education Code 48980 and 48985. |
| 6 | docs/gallery/6-accuracy.png | How often is it right? A blind check, misses included. | "How often is it right?" on the How it works page. Two AI checkers checked 80 random district and language pairs without seeing the site's answer. Found: right 27 of 27. Not found online: right 28 of 37 (76%). Can't tell: posted in 5 of 10. |

Notes
- Caption 6 has no number on purpose: the blind-check numbers come from bench/results.json, not the manifest. The alt text
  repeats what the screenshot itself shows.
- The district numbers in alt texts 2 and 3 are what the screenshots show (district and language data), not manifest totals.
- The job asked for "1600x1000, Devpost 3:2". Those two don't match (1600x1000 is 16:10), so I made true 3:2 (1500x1000)
  so Devpost does not crop the edges.
