# Devpost gallery — Fair Notice

Upload in this order. Every image is 1500 × 1000 PNG (3:2, the ratio Devpost asks for), under 5 MB.
Each one is a real screenshot of the site running on live data (manifest published 2026-12-17 16:30 PT; rebuilt on the round-2 site design),
with one caption on top. Caption numbers come from `public-data/live/manifest.json` (key in brackets).
Rebuild: `FN_DATA=live next build` (Turbopack; a `--webpack` build skips Tailwind and the shots come out unstyled), then
`FN_DATA=live next start -p 3035`, then `node scripts/gallery.mjs`. The script reads caption numbers from the manifest.
In a lane worktree (symlinked node_modules) Turbopack will not build; build a copy with a cloned node_modules
(`cp -cR`) instead.

Devpost has a caption box under each gallery image: paste the caption. The alt text is for the README or anywhere else
that takes alt text.

| # | File | Caption | Alt text |
|---|------|---------|----------|
| Cover | docs/gallery/cover.png | Fair Notice | Fair Notice. Can every California parent read the notice of their rights? 195 of 803 required languages: notice found online. 966 California school district websites checked, December 2026. [found, pairsRequired, districtsCrawled] |
| 1 | docs/gallery/1-irvine-story.png | Irvine owes Chinese at 20 schools. I found only English online. [spotlightChineseSchools] | Fair Notice home page, the story under the search box. Irvine Unified has schools where 15% or more of students speak Chinese (20 schools) or Spanish (1 school). The only copy of its yearly parent rights notice found online is in English, 80 pages, with no tags for a screen reader. |
| 2 | docs/gallery/2-district-report.png | Each district's report: the languages it owes, and what I found. | Irvine Unified district page. "What I found: 0 of 2 required languages: notice found online." Under "What a parent who reads Chinese finds online": a blurred thumbnail of the English 80-page notice next to an empty striped card that says "No Chinese version found online", then "Also not found online: Spanish." and a button, "Get a letter asking for it in Chinese". |
| 3 | docs/gallery/3-by-language.png | I found the notice online for 195 of 803 required languages. [found, pairsRequired] | The By language page. A table shows, for each language, how many districts owe it and how many were Found, Not found online or Can't tell. Spanish: 677 districts, 167 found. Chinese: 45 districts, 8 found. Vietnamese: 16 districts, 7 found. |
| 4 | docs/gallery/4-screen-reader.png | 1 of 455 yearly notices passed the strict PDF/UA test; 138 passed three plain checks. [heroPdfUaPassed, heroPdfUaTested, heroPdfsThreeChecks] | "What a screen reader does with these files" on the Irvine Unified page. Two cards compare a harder-to-hear 80-page notice with no title and no tags against an easier-to-hear 3-page complaint procedures notice (a different notice, not the yearly one) that has a title and tags. |
| 5 | docs/gallery/5-request-letter.png | A request any parent can send, in their own language. | "What you can do" on the Irvine Unified page. The text cites California Education Code § 48985 and California Code of Regulations, title 5, § 11316. A language menu set to Chinese, simplified, a note that the letter is machine-translated and no person has checked the wording, and the start of the Chinese request letter asking for the yearly notice (Education Code 48980) in Chinese. |
| 6 | docs/gallery/6-accuracy.png | How often is it right? A blind check, misses included. | "How often is it right?" on the How it works page. Two AI checkers checked 80 random district and language pairs without seeing the site's answer. Found: right 27 of 27. Not found online: right 28 of 37 (76%). Can't tell: posted in 5 of 10. Below: after the fixes, the same pairs re-scored (not a fresh blind test): Found right 32 of 32, Not found online right 28 of 33 (85%). |

Notes
- Caption 6 has no number on purpose: the blind-check numbers come from bench/results.json, not the manifest. The alt text
  repeats what the screenshot itself shows.
- The district numbers in alt texts 2 and 3 are what the screenshots show (district and language data), not manifest totals.
- The job asked for "1600x1000, Devpost 3:2". Those two don't match (1600x1000 is 16:10), so I made true 3:2 (1500x1000)
  so Devpost does not crop the edges.
