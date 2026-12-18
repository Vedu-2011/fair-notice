# UI round 2 — design critique before changing anything (owed1, job 510, Thu Dec 17, 2026, 6:30 PM PT)

I looked at every page on next bd27215 with live data (FN_DATA=live), at 1440 and 375 px: home, /languages, /method,
/es, and the district pages for Irvine Unified (30736500000000) and 01751010000000 (the AI-note district).
Before-shots are in /tmp/fn510-before (not committed). The designer judge (f) in docs/JUDGE-SWEEP-3.md scored "looks
AI-made" 3/10 and Design 12/15.

## The 10 weakest spots (worst first)

1. **Home has no picture a judge remembers.** Everything is text, two bar charts and a 58-item alphabetical list of
   closed `<details>`. "All districts by county" shows nothing about the counties (the designer asked for "% found" per
   county). A judge leaves without a single image of California.
2. **District page never shows what a parent actually gets.** "0 of 2 required languages" is a big rust number and two
   red pills in a table. The real story — the district posts an 80-page English notice and nothing in Chinese — is spread
   over four places (the table, the "found in 1 language" box, the per-language cards, "Other versions found"), so it
   never lands as one moment.
3. **District page repeats the same file three times.** Irvine's English notice is listed under the table, again in
   "Other versions found", and a third time in "What a screen reader does". The request letter, the one thing a parent
   can do, is at the very bottom after all of that.
4. **/method numbers are walls of text.** The two blind tests, the re-score and the AI cross-check are sentences inside
   gray boxes ("Found: right 27 of 27", "right 28 of 37 (76%)"). Nothing lets the eye compare test 1 with test 2.
5. **Status marks are not one system.** "Not found online" is a solid rust pill, "Not readable" is a pale pink pill,
   "None found" / "No file" are plain gray text, Found uses a green circle. Two different reds mean two different things.
6. **Link styles are mixed.** Nav links are black with thick underlines, body links are teal with thin underlines, some
   are bold teal, "Back to search" is small teal. Focus is a plain 3 px teal outline that hugs text tightly.
7. **Type scale drifts.** /method body runs smaller than home; card headings, table headers and "What was checked"
   labels each use a different size and weight. H2s on the district page jump between 30 and 40 px.
8. **375 px header eats the first screen.** Site name, tagline, three nav links on two lines and the language switch on
   a fourth line: about 230 px before any content.
9. **Home: copy that reads machine-made.** The run-in label "Why it matters." and the small paragraph under the Irvine
   story repeats the summary line above the search box almost word for word. The right stat column ends early and
   leaves a tall empty hole at 1440.
10. **No identity outside the page.** The favicon is a generic file, there is no social share image (a shared link
    shows a blank card), and the request letter prints with the whole site around it.

Smaller: "What the words mean" on district pages is an H2-sized `<summary>` with a tiny triangle; /languages uses zebra
rows plus rounded corners (the designer flagged it) and puts "0" and "0%" on two lines.

## What this round changes (in order)
- Home: an accessible county map (keyboard-focusable counties, the county list is its text alternative) colored by the
  share of required languages found online, and "N of M found" + an inline bar on every county row.
- District: a side-by-side "What a parent gets" view (the English notice's first page vs. an empty "no Chinese version
  found" slot), with the request letter right after it as the next step.
- /method: the two blind tests and the re-score as simple accessible bar charts with the numbers written out.
- Polish: one status-mark system, one link style, designed focus rings, a tighter type scale, a shorter 375 header,
  print stylesheet for the letter, favicon and an Open Graph image with the real headline number.
- The same in /es.

## Left for later (after the reviews, Dec 17)
- Spot 3 is only partly fixed: Irvine still lists its English file in the table and again in the file list below.
- /method is still one long page of stacked sections; /languages still opens each language in an expander.
- The map legend's 0% and 1–24% shades are close. The ramp passed the color check, so I kept it.
- The printed letter has no date or "To:" line. All 14 letters are checked translations, so adding lines changes all of them.
- The slashed zero stays: Atkinson Hyperlegible Next draws it on purpose so 0 and O never look alike.
