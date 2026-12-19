# DEVPOST DRAFT — Fair Notice (one project, entered in Ryze Hacks 2026 and Hack4Service AccessHack)
Numbers are tagged with m: and a manifest key in square brackets and proved by `npm run script:check` against public-data/live/manifest.json. Strip the tags when pasting
(`npm run script:check -- --render` prints the clean text). The manifest mode is FULL (CDE 2025-26 language files published Dec 14, 2026).

## Title
Fair Notice

## Tagline
I checked [m:districtsCrawled] California school district websites. Of the [m:pairsRequired] languages districts owe parents by law, I found the rights notice online in [m:found].

## Inspiration
**Fair Notice checks whether California school districts post parents' rights notices in the languages their families speak, and whether a screen reader can read them. I found the notice online for [m:found] of the [m:pairsRequired] languages the law requires.**

California law says that when 15 percent or more of a school's students speak one language other than English, notices to
parents must also be sent in that language (Education Code 48985). Every district also has to send an Annual Notification of
Parent Rights. I wondered who checks. I could not find anyone who did it across the whole state, so I tried.

**Why it matters for students.** When a school letter only comes in English, a child may be the one who reads it to the family.
In one survey of teens who translate for their families, notes and letters from school were the thing they translated most
(Tse, [s:tseYear], [s:tseSurveyed] teens, as summarized in a UC Berkeley dissertation). In that dissertation, translating in high-stakes situations
was linked to lower school results (everyday translating was linked to better ones). In a study of [s:shenTeens] Mexican American teens,
stress from translating went with more anxiety and depression. So a missing notice can land on a student. In the
"Not found online" pairs alone, [m:studentsInNotFoundPairs] students speak that language.

**Why now.** In [s:guidanceWithdrawnYear] the U.S. Education Department withdrew its [s:guidanceYear] guidance that said schools must, "to the extent
practicable, translate certain notices for parents into a language they can understand" (Chalkbeat). That was guidance, not law,
and the laws behind it did not change. But California's 15 percent rule is a plain, written rule families here can point to, and
I could not find anyone checking it. On the screen-reader side, a federal rule says the web content of state and local governments, public schools
included, must meet WCAG [s:wcagVersion] AA by [s:adaBigDate] (governments serving [s:adaPopulationCut] people or more) or [s:adaSmallDate] (smaller ones; a school district's date follows the city or county it serves). That covers many PDFs, not just web pages.

## What it does
Fair Notice works out which schools and districts owe which languages, using the state's own data files. Then it looks for each
district's annual notice on its website and opens every PDF it finds. For each district and language it gives one of three
answers: Found, Not found online, or Can't tell. It never says a district broke the law, because posting online is not the only
way a district can send notices, and every page says so.

It also checks whether a screen reader can read each PDF, with three plain checks: does it have tags (so the reading order is marked),
does it have a title, and does it say which language it is in. Those three lead on the home page, on every district page and on the Method page. The full PDF/UA test, a very
strict international standard, is a smaller second line. A "What a screen reader does with these files" section explains in plain words what a screen reader will probably do with each file, and a request box
writes the letter a family can send to ask for a copy.

So far my crawler visited [m:districtsCrawled] districts. It found a current notice for [m:districtsWithCurrentNotice]. Of the
[m:heroPdfsChecked] annual-notice PDFs it opened, [m:heroPdfsTagged] have tags, [m:heroPdfsTitled] have a title and [m:heroPdfsLangSet] say their language.
[m:heroPdfsThreeChecks] of the [m:heroPdfsChecked] have all three. On the strict second line, the full PDF/UA test, [m:heroPdfUaPassed] of
[m:heroPdfUaTested] passed. These checks only look at whether a title and a language are set, not whether they are right: a title that is just a Word file name still counts. [m:heroSkippedRobots] notices were not opened because the district's robots.txt asked robots to stay out, and the site shows that number openly.

The language side, from CDE's 2025-26 files: [m:schoolLanguagePairs] school-and-language pairs are at 15 percent or more, in [m:schoolsAt15Percent] schools. Counted by district, that is [m:pairsRequired] district-and-language pairs in [m:districtsOwingALanguage] districts. I found a posted notice for [m:found] of them ([m:foundOpened] where I opened the file, and [m:foundLinkOnly] where I only saw a link whose words name the language and the school year, and the page says "file not opened"), did not find one online for [m:notFoundOnline], and can't tell for [m:cantTell]. Spanish was Found [m:foundRateSpanishPercent] percent of the time; every other language [m:foundRateNonSpanishPercent] percent. In the "Not found online" pairs, [m:studentsInNotFoundPairs] students speak that language (English learners plus fluent-English students at those schools; this counts students, not parents).

"Can't tell" is the biggest group on purpose. I only say "Not found online" when I could read the district's current English notice on a website I verified. Otherwise I say I can't tell. Chinese is counted the way the law is written ("a single primary language"): each language is counted on its own, and the Method page says so.

**How sure am I?** I tested it twice, blind, and I report both. Each time, two separate AI checkers (Claude Sonnet) looked for the notice on the district's website without seeing my answer, and a third was called in when they disagreed. No person checked. Pairs were drawn at random within each answer type. Ranges are 95% confidence ranges (Wilson); the samples are small, so the ranges are wide.
- First test, Dec 14 ([a:scored] random pairs, before I fixed the crawler): Found was right [a:foundConfirmed] of [a:foundSettled] times the checkers could settle (range [a:foundLowPct] to 100 percent; this test came before I added link-only finds). "Not found online" was wrong [a:notFoundWrong] of [a:notFoundSettled] times ([a:notFoundWrongPct] percent, range [a:notFoundWrongLowPct] to [a:notFoundWrongHighPct] percent), mostly handbooks, Google Drive files and translation links my crawler did not follow. I fixed those gaps and re-crawled.
- Fresh test, Dec 17 ([f:scored] new random pairs the fixes never saw): Found was right [f:foundRight] of [f:foundSettled] settled ([f:foundRightPct] percent, range [f:foundLowPct] to [f:foundHighPct] percent). The one wrong Found was a Spanish insurance letter my crawler took for the notice. "Not found online" was wrong [f:notFoundWrong] of [f:notFoundSettled] settled ([f:notFoundWrongPct] percent, range [f:notFoundWrongLowPct] to [f:notFoundWrongHighPct] percent), about one in three, and [f:notFoundUnsettled] more could not be settled. Every "Not found online" pair in this sample was Spanish (none in other languages were left to draw), so it says nothing about other languages.
- So: Found holds up. "Not found online" only means my crawler did not find it, and it is wrong often enough that I would not use it alone. Many of the checkers' "yes" answers rest on a file title they could not open, because robots.txt blocked the file.
- [m:aiDependent] of [m:pairsRequired] answers would come out differently without an AI label, and each one is marked on its district page. "Use of AI" below shows how I checked those labels. Anything here that rests on AI is labeled as AI. The next step is a trained person checking a random set of them by hand.

How hard is the notice to read? For the [m:readabilityEnglishMeasured] English notice PDFs where I could measure it, the middle one reads at about grade [m:readabilityMedianGrade] on the Flesch-Kincaid scale, and [m:readabilityAbove8thGradePercent] percent are above eighth grade. That scale is built for plain prose, so legal text scores high; I read it as "much harder than a letter to a parent", not as an exact grade.

The PDF/UA rule that most notices fail: [m:pdfUaTopRule1Pdfs] of [m:pdfUaRulesTested] fail "Content shall be marked as Artifact or tagged as real content" and [m:pdfUaTopRule2Pdfs] fail "The PDF/UA version and conformance level of a file shall be specified…". Links without a description fail in [m:pdfUaTopRule3Pdfs].

**How that compares.** I did not find a published study that tested the PDFs on US school district websites, so I can only compare
with checks of government PDFs elsewhere. In [s:luxYear], Luxembourg checked [s:luxPdfs] PDFs on its [s:luxSites] busiest public websites and found
[s:luxUntaggedPct] percent of the ones that had to be accessible were untagged. A [s:germanyYear] study of German public-sector PDFs, by a PDF-software
company, found [s:germanyPassedPct] percent passed its checker. They used different tools from mine, so the numbers are not directly comparable.
Here, [m:heroPdfsThreeChecks] of [m:heroPdfsChecked] yearly notices pass all three plain checks ([m:heroPdfsTagged] are tagged), and [m:heroPdfUaPassed] passed the full PDF/UA test.

## How it fits the judging
### Ryze Hacks
- **Innovation and Creativity.** Nobody I could find checks EC 48985 statewide. Fair Notice joins two kinds of access, language and screen readers, for the same notice.
- **Impact and Relevance.** [m:pairsRequired] district-and-language pairs owe a notice; [m:studentsInRequiredPairs] students speak those languages at those schools. A family gets a request letter in its own language.
- **Technical Execution.** A Python pipeline (15 percent engine, polite crawler, veraPDF), two blind accuracy tests reported with their misses, a second AI reader that re-read [j:n] AI-labeled documents, a recount test, and every number checked against one data file.
- **Design and User Experience.** The answer comes first on every district page, every status is a word (not only a color), and the whole site is in Spanish too.
- **Presentation and Demo.** The video, in my own voice, starts with one real district (Irvine Unified: what it owes and what I found), then shows the statewide answers and how often they are wrong.
- **Use of AI.** AI only labels documents; code decides every answer, and the [m:aiDependent] answers that depend on an AI label are marked. See "Use of AI" below.
### Hack4Service AccessHack
- **Impact & Relevance.** Language access and screen-reader access to the one notice that tells parents their rights, checked for [m:districtsCrawled] districts.
- **Creativity & Originality.** It checks the law's own threshold from state data, instead of asking districts to report on themselves.
- **Execution & Functionality.** It works on real data for the whole state, with search, district pages, a by-language view, a method page, a research page and a free data download.
- **Accessibility & Inclusive Design.** Keyboard only, axe tests with no serious or critical problems, a reading font for low vision, plain language, Spanish, and a letter in fourteen languages. Details below.

## How I built it
I built it alone, from Dec 12 to Dec 17, during the hackathon. The first commit is from Dec 12.
- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, zod for the data contract, vitest, Playwright and axe.
- Python pipeline: the 15 percent engine (school by school, from CDE's enrollment, English learner and fluent-English files), a polite crawler that respects robots.txt, a PDF checker, and a publish step that writes one JSON set the site reads.
- veraPDF for the PDF/UA test.
- Claude Code as my coding assistant.
- AI in the product: Claude Haiku (run headless on a subscription, no paid API) proposes labels (language, school year, kind of document). Code checks every AI language label against the text. Where code could not tell, the AI's answer set the kind of [m:aiChangedKind] documents and the school year of [m:aiChangedSchoolYear]. Code applies the same rules to every verdict, a validator checks the data, and every AI-labeled file is marked on its district page.

## Challenges I ran into
Many districts host notices on Google Drive or behind scripts, so "not found" can really mean "I couldn't tell", and I made that its own answer. Robots.txt: I could not open some files, so I count them and say so, and they never count as a notice. I also had to keep my own numbers honest: the home page, the data file and this write-up are checked against each other.

The hardest part was measuring how often I am wrong. My first blind test showed "Not found online" was wrong about one time in four. I fixed the gaps it showed and re-scored the same pairs, and the result looked much better. But those were the pairs I had used to find the gaps, so I drew a fresh sample. There, "Not found online" was wrong about one time in three. I report the fresh number, and I changed what the label means: my crawler did not find it, nothing more.

## Accomplishments that I'm proud of
Every number on the site comes from a file you can open. A test recounts the headline numbers from the raw notices and they match the site. The whole thing works with a keyboard only.

## What I learned
Most of the work is deciding what you are allowed to say. "Not found online" is a fact about a website. "Not sent" would be a claim I can't prove.

I also learned that a test on the same examples you used to fix something will flatter you; only a fresh sample is fair, and mine was worse. And "agree" is not "right": two AI readers agreeing shows they are consistent, not that they are correct. So the honest next step is a trained person checking a random set by hand.

## Experts I asked
I wrote to researchers who study this, and two answered. I name only them, and I quote only the one who said I could.
- **Royce Kimmons, PhD, Brigham Young University** (email to me, Dec 17, 2026, quoted with permission): "Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective". What changed: the Method page now puts his words next to the split I use. Code measures what can be measured (which languages a school owes, reading level, the PDF checks). An AI only suggests labels, every answer that would change without an AI label is marked, and a second AI re-read a random sample of those labels. That split was already in the build. I put his words on the Method page next to it.
- **Jonathan Lazar, University of Maryland** advised me to report a few key PDF features instead of only PDF/UA, which very few files pass. What changed: the home page, every district page and the Method page now lead with the three plain checks ([m:heroPdfsThreeChecks] of [m:heroPdfsChecked] yearly notices have all three), and the full PDF/UA result ([m:heroPdfUaPassed] of [m:heroPdfUaTested]) is a smaller second line.

## For researchers: the Research page and the open data
The site has a Research page (/research) for people who want to study this. It gives the method, the limits, the numbers from the checks above, and a list of questions I cannot answer alone. Three of them: do districts that post a translated notice online also send it home; how often do trained human coders agree with the AI labels and with my verdicts; and how much of "Not found online" is my crawler missing.

Everything behind the verdicts is a free download, linked from the Method page: findings.csv (one row for each of the [m:pairsRequired] district-and-language pairs), findings.json (the same rows with the list of notices behind each), districts.csv ([m:districtsCrawled] rows), notices.csv (every notice and document the crawler read, with its PDF checks), and a data dictionary. Each row has its link, the date I checked and how it was found. There is no PDF text, staff name, email or phone number in them. There is also a CITATION.cff file. I would like to work with someone who can code answers by hand, test with screen reader users, or ask districts what they send home.

## What's next
Have a professional translator review the Spanish site, crawl more districts (the language files list districts I did not crawl: [m:districtsNotCrawled] districts with [m:schoolPairsInUncrawledDistricts] school-language pairs), and let a district fix its own page and ask for a re-check.

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, zod, vitest, Playwright, axe-core, Python, veraPDF, Claude Code, Claude Haiku, Vercel, California Department of Education public data files, NCES district list.

## Use of AI (for Ryze: what AI does, what code decides, and how I checked the AI)
What code decides:
- Which schools and districts owe which languages: plain integer math on CDE's files.
- Which links to open, and what robots.txt allows. A file robots.txt blocks is never opened and never sent to the AI.
- Whether a PDF is tagged, has a title, has its language set, and passes veraPDF's PDF/UA test.
- Whether a document's text holds the parent-rights notice (phrase rules, never AI).
- Every verdict (Found, Not found online or Can't tell), by the same rules for every pair. A validator (zod contracts) checks the published data before the site is built.

What AI does:
- **Labels documents.** Claude Haiku (run headless through my Claude subscription, no paid API) reads a document and suggests its language, kind and school year. Its language can never overrule the code: code checks it against the text, and if they disagree the answer is Can't tell. Where code could not tell, the AI's answer set the kind of [m:aiChangedKind] documents and the school year of [m:aiChangedSchoolYear]. Every prompt and answer is logged, and the site marks AI-labeled files.
- **[m:aiDependent] answers depend on it.** I re-ran the rules with every AI label removed. [m:aiDependent] of [m:pairsRequired] answers come out differently ([m:aiDependentFound] Found, [m:aiDependentNotFoundOnline] Not found online, [m:aiDependentCantTell] Can't tell). Each one is marked on its district page, in words: "This answer relies on an AI label". The other answers do not depend on AI.
- **The request letter.** The letter a parent can send to ask for a copy is written in English and machine-translated into thirteen other languages. Each translated letter says on the page that it was machine-translated and that no person has checked the wording.
- **The Spanish site.** An AI helped translate the site into Spanish. Code checks that every text has a Spanish version and that no English is left on those pages. No professional translator has reviewed it yet, and the Spanish pages say so.
- **Building it.** I used Claude Code as my coding assistant. I understand each part and can explain it.

How I checked the AI:
- **A second, blind AI reader.** Claude Sonnet, with different instructions and never shown the first answers, re-read [j:n] documents drawn at random from the [j:frame] AI-labeled documents I had a saved copy of (every language got a few first, so small languages show up). The second reader is also an AI. No trained human coder has checked these labels yet.
  - **Language:** when both readers named a language, they matched [j:languageBothAgree] of [j:languageBothAnswered] times ([j:languageBothPct] percent; 95% range [j:languageBothLowPct] to [j:languageBothHighPct]). Across all [j:n] documents they matched [j:languageAgree] times ([j:languageAgreePct] percent). Most of that gap is [j:englishVsCantTell] documents where the first reader said English and the second said it could not tell.
  - **School year:** when both named a year, they matched [j:yearBothAgree] of [j:yearBothAnswered] times ([j:yearBothPct] percent; range [j:yearBothLowPct] to [j:yearBothHighPct]). Across all [j:n], they matched [j:yearAgree] times ([j:yearAgreePct] percent).
  - **Kind of document:** this is the weak label. They matched [j:kindAgree] of [j:n] times ([j:kindPct] percent; range [j:kindLowPct] to [j:kindHighPct]). That is why code decides the kind first, and the AI's answer is used only where code could not.
- **A swap test**, on the earlier [r:sampled]-document sample. I ran the real pipeline again with the second reader's labels in place of the first AI's. [r:swapSame] of [r:swapPairs] answers stayed the same. [r:swapChanged] changed (some of them were not among the [m:aiDependent] answers I had marked), and none of them was a Found.
- **Two blind tests of the answers themselves** (above), where AI checkers searched district websites without seeing my answer.
- **What is missing.** Every check here is AI checking AI, and two Claude models can share blind spots. No trained person has checked these labels yet. The next step is two trained people labeling a random set of the same documents by hand, then comparing their answers with each AI's.

## Accessible Education track (Ryze)
I am opting in to the Accessible Education track. Fair Notice is about two kinds of access to school: whether a family can read the notice in its own language, and whether a blind or low-vision parent's screen reader can read the file at all.

## Accessibility and inclusive design (for Hack4Service)
Who it helps: families who speak a language other than English at home, blind and low-vision parents who use screen readers, and the advocates and journalists who help them. A site about access has to be easy to use itself:
- **Plain language.** I aim for about an eighth-grade reading level and short sentences. Each district page gives the answer first, in one line, then the details. A "What the words mean" list explains every label.
- **Built for neurodivergent readers too.** The same layout on every district page, no moving parts, big text and plenty of space, and no wall of numbers: on the home page each number is a sentence with one big figure. The site honors "reduce motion" settings.
- **A font made for reading.** The body text is Atkinson Hyperlegible Next, a free font from the Braille Institute for low-vision readers. Letters that look alike, like capital I, small l and the number 1, are drawn differently on purpose.
- **Not just color.** Every status is written as a word. Its color and its small shape (a check, a square with an x, a dashed circle with a question mark) only repeat the word.
- **Keyboard and screen reader.** Real headings on every page, a skip link, and a keyboard alone can search and open a district. Automated axe tests find no serious or critical problems on the main pages at phone and desktop width, and nothing scrolls sideways at 200 percent zoom or at 375 pixels wide.
- **"What a screen reader does with these files."** For each notice, the district page says in plain words what a screen reader will probably do with it: read the file name instead of a title, guess the reading order, or use an English voice for a Spanish notice.
- **In Spanish too.** The whole site is also in Spanish. The Spanish pages say an AI helped translate them and that no professional translator has reviewed them yet.
- **Something a parent can do.** The request letter is ready to copy in English and thirteen other languages.
What I have not done: a full test with a person using a real screen reader.

## Required items per event
### Ryze Hacks (ryzehacks.devpost.com) — due Fri Dec 18, 2026, 11:45 PM PT (extended)
- Ryze Submission ID: RYZE-684YEH
- Project title and short description of the problem and who it helps: above.
- Demo video, up to 3 minutes, on YouTube or Vimeo: {{VIDEO_URL}} (script: docs/SCRIPT.md, target 2:45 max).
- Public link to the code (GitHub) or a working demo link: https://github.com/Vedu-2011/fair-notice (must be made public first) and {{DEMO_URL}}.
- List of tools, APIs and AI models: "Built with" above.
- Screenshots: optional but encouraged.
- Opt in to the track prizes: Best Accessible Education Project (main track), plus Best AI in Education Project and Best Design.
- Project started inside the event window (Dec 10-17): first commit Dec 12, 2026.
### Hack4Service AccessHack (hack4service-neurohack.devpost.com) — due Fri Dec 18, 2026, 2 PM PT (planned submit 10 AM PT)
- Public project link: {{DEMO_URL}}. Description incl. how it promotes accessibility: above.
- At least three screenshots. Technology stack. Source code link.
- Optional demo video, 1-5 minutes: same video ({{VIDEO_URL}}).
- Exact text and links to paste, field by field: docs/SUBMIT-CHECKLIST.md.
- Note: the same project is entered in both events.
