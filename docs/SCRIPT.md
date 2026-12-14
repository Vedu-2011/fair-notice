# SCRIPT v2 (FULL) — Fair Notice demo video (target 2:45; Ryze allows 3:00)

Voice: my own, recorded by me (no AI voice). "I", never "we". Plain words. Order follows the organizers' criteria:
problem, demo, how it works and AI, impact, accessibility. Numbers tagged with m: and a manifest key in square brackets come from public-data/live/manifest.json
(`npm run script:check` proves each one). Say them exactly as written here.

Variant tags: lines marked (BOTH) are always used. Section 4 is the FULL version (the CDE language files are in and published). A PENDING fallback sits under it.

## 1. The problem (0:00 – 0:25) (BOTH)
[SHOT 1: Irvine Unified district page]
"Every year, every California school district has to give parents a notice of their rights. This is Irvine Unified's notice
for 2026-27. It is [m:spotlightPages] pages long. I checked what a screen reader needs.
This file has no tags, so the reader can't tell a heading from a footer. A standard accessibility test fails it on
[m:spotlightFailedRules] rules. And California says that when 15 percent of a school's students speak one language, that
language has to be sent too. So who checks?"

## 2. The demo (0:25 – 1:10) (BOTH)
[SHOT 2–6]
"I built Fair Notice. It reads California's own data files to work out which schools owe which languages. Then it looks at
each district's website for the notice, in each language, and opens every PDF it finds.
Here is a district page. Each language gets one of three answers: Found, Not found online, or Can't tell. I never say a
district broke the law, because posting online is not the only way to send a notice, and every page says that.
Under each notice I show what I measured: tagged or not, title or not.
And I wrote a button called Hear it. It explains, in plain words, what a screen reader will probably do with this file.
If a family wants the notice, the page writes the request letter for them, ready to send."

## 3. How it works and the AI (1:10 – 1:40) (BOTH)
[SHOT 7–8: Method page]
"The rule is plain code. Percent of students, school by school. The crawler visits [m:districtsCrawled] district sites. It respects
robots dot text: [m:heroSkippedRobots] notices were not opened because a site asked robots to stay out, and I show that number instead of hiding it.
AI does only one job: when the file name doesn't say what language a notice is in, Claude Haiku reads it and proposes a label.
Code makes the call, and every AI label is marked on the page. I built all of this during the hackathon, with Claude Code as my coding assistant."

## 4. Language results (1:40 – 2:05) (FULL; the manifest says FULL since Dec 14)
[SHOT 9a: home page language numbers]
"In the districts I crawled, [m:pairsRequired] district-and-language pairs are required. For [m:found] I found a posted notice. For
[m:notFoundOnline] I did not, and for [m:cantTell] I can't tell. I only say Not found online when I could read the district's
current English notice. Spanish was Found [m:foundRateSpanishPercent] percent of the time. Every other language, [m:foundRateNonSpanishPercent] percent.
In the not-found pairs, [m:studentsInNotFoundPairs] students speak that language."

### Fallback (use only if the manifest ever says PENDING again)
"The language side comes next: it needs the state's enrollment files. Until they are published, this site says so, and shows no language numbers at all."

## 5. Impact (2:05 – 2:25) (BOTH)
[SHOT 9: home page numbers]
"I found a current notice on the websites of [m:districtsWithCurrentNotice] of [m:districtsCrawled] districts. Of the
[m:heroPdfsChecked] notice PDFs I opened, [m:heroPdfsTagged] have tags a screen reader needs. And [m:heroPdfUaPassed] of
[m:heroPdfUaTested] passed the full PDF slash UA test. Families who read another language, or who use a screen reader, are the people
who get left out first."

## 6. Accessibility (2:25 – 2:45) (BOTH)
[SHOT 10–11: keyboard only, 375 wide]
"A site about access has to be accessible. It works with only a keyboard, at 375 pixels wide and at 200 percent zoom. Motion turns off if you ask your computer to. An automated checker must find zero serious problems.
Fair Notice. Which notices are posted, and who can read them. Thanks for watching."

---
## Numbers used and their manifest keys
(The checker reads the m: tags. Do not remove them from the final text when you edit.)
| Number said | Manifest key |
|---|---|
| spotlight notice length | spotlightPages |
| spotlight failed rules | spotlightFailedRules |
| districts crawled | districtsCrawled |
| notices not opened (robots) | heroSkippedRobots |
| districts with a current notice | districtsWithCurrentNotice |
| notice PDFs opened | heroPdfsChecked |
| of those, tagged | heroPdfsTagged |
| full PDF/UA test run | heroPdfUaTested |
| passed full PDF/UA test | heroPdfUaPassed |
Fixed facts, not from the manifest: 15 percent (EC 48985), 375 px, 200 percent zoom, school year 2026-27.
| district-and-language pairs required | pairsRequired |
| of those, notice found | found |
| not found online | notFoundOnline |
| can't tell | cantTell |
| Spanish found rate (percent) | foundRateSpanishPercent |
| other languages found rate (percent) | foundRateNonSpanishPercent |
| students who speak the language in not-found pairs | studentsInNotFoundPairs |
