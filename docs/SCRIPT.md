# SCRIPT v4 FINAL — Fair Notice demo video (target 2:45 max; Ryze allows 3:00)

Voice: my own, recorded by me (no AI voice). "I", never "we". Plain words. Order follows the organizers' criteria:
problem, demo, how it works and AI, impact, accessibility. Numbers tagged m: come from public-data/live/manifest.json
(republished the afternoon of Dec 17, 2026); numbers tagged a: come from the original blind accuracy check (bench/results.json, written up
in docs/ACCURACY.md). `npm run script:check` proves each one. Say them exactly as written here.
The plain read-aloud copy (one sentence per line, numbers filled in) is docs/SCRIPT-READ.txt. If you change this file, rebuild it.

## 1. The problem (0:00 – 0:22)
[SHOT 1: Irvine Unified, the Chinese row on the district page]
"California says that when 15 percent of a school's students speak one language, notices to parents must go out in that
language too. In Irvine Unified, [m:spotlightChineseSchools] schools are over that line for Chinese. I checked its website. I found
the English notice for 2026-27, [m:spotlightPages] pages with no tags. I did not find a Chinese one. So who checks?"

## 2. The demo (0:22 – 0:50)
[SHOT 2–6]
"I built Fair Notice. It reads California's data files to work out which schools owe which languages, then checks
each district's website and opens the PDFs it finds. Each language gets one answer: Found, Not found online, or Can't tell.
I never say a district broke the law, because posting online is not the only way to send a notice.
Each district page has a section called What a screen reader does with these files."

## 3. How it works and the AI (0:50 – 1:12)
[SHOT 7–8: Method page]
"The rule is plain code. The crawler visits [m:districtsCrawled] district sites and respects robots dot text; [m:heroSkippedRobots] notices stayed closed
because a site said so. AI does one job: when a file name doesn't say its language,
Claude Haiku proposes a label, and the page marks it. Code decides. I built this during the hackathon with Claude Code."

## 4. Language results and how sure I am (1:12 – 2:05)
[SHOT 9a: home page language numbers] [SHOT 9b: Method page, accuracy check]
"[m:pairsRequired] district-and-language pairs are required. I found a notice for [m:found]: I opened [m:foundOpened] files, and for [m:foundLinkOnly] I only saw
a link naming the language and the year. I did not find one for [m:notFoundOnline]. For [m:cantTell] I can't tell, mostly because I found no current notice.
How sure am I? Before my fixes, two AI checkers, with no person, looked at [a:scored] pairs blind.
Of the Found pairs they could settle, [a:foundConfirmed] of [a:foundSettled] were right, but that test came before link-only finds. Not found online was right [a:notFoundConfirmed] of [a:notFoundSettled],
so about one in four was wrong. I then fixed the gaps it showed and re-scored the same pairs.
That is not a new blind test, so I give no new accuracy number."

## 5. Impact (2:05 – 2:30)
[SHOT 9: home page numbers]
"Of the [m:heroPdfsChecked] notice PDFs I opened, [m:heroPdfsTagged] have tags a screen reader needs, and only [m:heroPdfUaPassed] of [m:heroPdfUaTested] passed the full PDF slash UA test.
Where the answer is Not found online, [m:studentsInNotFoundPairs] students are at schools over the line for that language."

## 6. Accessibility (2:30 – 2:45)
[SHOT 10–12: keyboard only, 375 wide, axe check]
"A site about access has to be accessible. It works with only a keyboard, at 375 pixels wide, and at 200 percent zoom.
Fair Notice: which notices are posted, and who can read them. Thanks for watching."

---
## Numbers used and their keys
(The checker reads the m: and a: tags. Do not remove them from the final text when you edit.)
| Number said | Source key |
|---|---|
| schools in Irvine over 15 percent for Chinese | m:spotlightChineseSchools |
| spotlight notice length / failed rules | m:spotlightPages, m:spotlightFailedRules |
| districts crawled / notices not opened (robots) | m:districtsCrawled, m:heroSkippedRobots |
| pairs required, found, opened, link only, not found, can't tell | m:pairsRequired, m:found, m:foundOpened, m:foundLinkOnly, m:notFoundOnline, m:cantTell |
| pairs the blind check scored | a:scored |
| Found: right / could be settled | a:foundConfirmed, a:foundSettled |
| Not found online: right / could be settled | a:notFoundConfirmed, a:notFoundSettled |
| notice PDFs opened / tagged / full PDF/UA tested / passed | m:heroPdfsChecked, m:heroPdfsTagged, m:heroPdfUaTested, m:heroPdfUaPassed |
| students in not-found pairs | m:studentsInNotFoundPairs |
Fixed facts, not measurements: 15 percent (EC 48985), 375 px, 200 percent zoom, school year 2026-27.
