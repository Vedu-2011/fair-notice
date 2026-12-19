# Ryze Hacks — final Devpost text (Fair Notice) — paste-ready

Built Fri Dec 18, 2026 7:47 PM PT by job fn4/570 (Claude Code) from `docs/DEVPOST.md` rendered by `npm run script:check -- --render` against `public-data/live/manifest.json`
(publishedAt 2026-12-18T06:36:39-08:00, main b849bf0 = production fair-notice.vercel.app: Found 227 / Not found online 20 / Can't tell 556 of 803; 160 of 504 notices pass all three plain checks). `npm run script:check` PASSES on this branch.
Paste everything inside the fence into the Devpost "About the project" box. Nothing outside the fence goes to Devpost. No placeholders are left in it.

## Do these in the Devpost form (outside the About text)
- **Elevator pitch / tagline:** `I checked 966 California school district websites. Of the 803 languages districts owe parents by law, I found the rights notice online in 227.`
- **Ryze Submission ID:** `RYZE-684YEH`. **Tracks:** Best Accessible Education Project (main) and Best Design. **Best AI in Education:** your call. Fair Notice's AI labels documents; it does not teach or tutor, so a judge may see it as a stretch (see docs-draft/RYZE-JUDGES.md edit 5b).
- **Try it out:** https://fair-notice.vercel.app and https://github.com/Vedu-2011/fair-notice (the repo is public now).
- **Video:** if the YouTube video still says "195 of 803", it no longer matches the site (227 / 20 / 556). Say so in the video description or re-cut the number; do not leave the two disagreeing.
- **Gallery images:** docs/gallery/ and docs/GALLERY.md were rendered from the old 195 / 75 / 533 numbers. Re-check captions 4 and 7 before uploading.

## Facts I typed by hand (not from the manifest), and where each comes from
- Re-score after the fixes (75 to 20, 12 / 43 / 20, 1 of 19 settled wrong, Found 41 of 42 = 97.6% (87.7 to 99.6), 250 pages vs 60, 5 clicks vs 3): docs/ACCURACY.md, section "After the 'Not found online' fixes and the new gate".
- Experts: docs/FEEDBACK.md (read at 7:45 PM PT: Kimmons quote = YES in writing; Lazar = no quote, paper may be cited; three other experts = permission ASKED, not granted, so they are described by field with no name and no quote; one more reply had nothing to quote). Quote and paper citation match lib/content/expert-quote.ts on main. The "What experts told me" wording follows the /research page that is live.
- School-website pilot (28 of 75, 176 sites tried, 99 read, ~1,760 pages, no answer changed): docs-draft/SCHOOL-SITES-PILOT.md (fn5, commit 1fb883b on hack4service--fn5-560). It ran on the Dec 17 data (75 Not found pairs), and the text says so.
- Irvine line (Chinese at 20 schools, only an English notice found): checked on the live district page 30736500000000 at 7:50 PM PT.
- "I could not find anything that joins these three things": that is my search only, hedged on purpose. Nobody did a prior-art search.

## The text

````markdown
## Inspiration
**Fair Notice checks whether California school districts post parents' rights notices in the languages their families speak, and whether a screen reader can read them. I found the notice online for 227 of the 803 languages the law requires.**

**When a school's notice only comes in English, a student is often the one who has to read it to the family.** Try it: https://fair-notice.vercel.app (Irvine Unified is a good first look: it owes Chinese at 20 schools, and I found only an English notice online). Code: https://github.com/Vedu-2011/fair-notice

California law says that when 15 percent or more of a school's students speak one language other than English, notices to
parents must also be sent in that language (Education Code 48985). Every district also has to send an Annual Notification of
Parent Rights. I wondered who checks. I could not find anyone who did it across the whole state, so I tried.

**Why it matters for students.** When a school letter only comes in English, a child may be the one who reads it to the family.
In one survey of teens who translate for their families, notes and letters from school were the thing they translated most
(Tse, 1995, 35 teens, as summarized in a UC Berkeley dissertation). In that dissertation, translating in high-stakes situations
was linked to lower school results (everyday translating was linked to better ones). In a study of 604 Mexican American teens,
stress from translating went with more anxiety and depression. So a missing notice can land on a student. In the
"Not found online" pairs alone, 11236 students speak that language.

**Why now.** In 2025 the U.S. Education Department withdrew its 2015 guidance that said schools must, "to the extent
practicable, translate certain notices for parents into a language they can understand" (Chalkbeat). That was guidance, not law,
and the laws behind it did not change. But California's 15 percent rule is a plain, written rule families here can point to, and
I could not find anyone checking it. On the screen-reader side, a federal rule says the web content of state and local governments, public schools
included, must meet WCAG 2.1 AA by April 26, 2027 (governments serving 50,000 people or more) or April 26, 2028 (smaller ones; a school district's date follows the city or county it serves). That covers many PDFs, not just web pages.

## What it does
Fair Notice works out which schools and districts owe which languages, using the state's own data files. Then it looks for each
district's annual notice on its website and opens every PDF it finds. For each district and language it gives one of three
answers: Found, Not found online, or Can't tell. It never says a district broke the law, because posting online is not the only
way a district can send notices, and every page says so.

I could not find anything that joins these three things: the 15 percent rule worked out school by school from CDE's own files, whether the notice is posted in each of those languages, and whether a screen reader can read it, with my own error rate printed next to it.

It also checks whether a screen reader can read each PDF, with three plain checks: does it have tags (so the reading order is marked),
does it have a title, and does it say which language it is in. Those three lead on the home page, on every district page and on the Method page. The full PDF/UA test, a very
strict international standard, is a smaller second line. A "What a screen reader does with these files" section explains in plain words what a screen reader will probably do with each file, and a request box
writes the letter a family can send to ask for a copy.

So far my crawler visited 966 districts. It found a current notice for 265. Of the
504 annual-notice PDFs it opened, 323 have tags, 257 have a title and 294 say their language.
160 of the 504 have all three. On the strict second line, the full PDF/UA test, 1 of
455 passed. These checks only look at whether a title and a language are set, not whether they are right: a title that is just a Word file name still counts. 513 notices were not opened because the district's robots.txt asked robots to stay out, and the site shows that number openly.

The language side, from CDE's 2025-26 files: 6511 school-and-language pairs are at 15 percent or more, in 6346 schools. Counted by district, that is 803 district-and-language pairs in 692 districts. I found a posted notice for 227 of them (140 where I opened the file, and 87 where I only saw a link whose words name the language and the school year, and the page says "file not opened"), did not find one online for 20, and can't tell for 556. Spanish was Found 29.2 percent of the time; every other language 23 percent. In the "Not found online" pairs, 11236 students speak that language (English learners plus fluent-English students at those schools; this counts students, not parents).

"Can't tell" is the biggest group on purpose. I only say "Not found online" when I could read the district's current English notice on a website I verified. Otherwise I say I can't tell. Chinese is counted the way the law is written ("a single primary language"): each language is counted on its own, and the Method page says so.

**How sure am I?** I tested it twice, blind, with AI checkers who never saw my answer, and I report both. On the first test "Not found online" was wrong about one time in four; on a fresh sample, about one in three. Found held up. So I fixed the gaps and made the crawler more careful: "Not found online" fell from 75 pairs to 20, and most of the rest became "Can't tell". It only ever means my crawler did not find the notice, never that it was not sent. The tests, their limits and the AI checks are under "Proof and limits" below.

## How it fits the judging (Ryze Hacks)
- **Innovation and Creativity.** Nobody I could find checks EC 48985 statewide. Fair Notice joins two kinds of access, language and screen readers, for the same notice.
- **Impact and Relevance.** 803 district-and-language pairs owe a notice; 1480865 students speak those languages at those schools. A family gets a request letter in its own language.
- **Technical Execution.** A Python pipeline (15 percent engine, polite crawler, veraPDF), two blind accuracy tests reported with their misses and a re-score after my fixes, a second AI reader that re-read 1000 AI-labeled documents, a recount test, and every number checked against one data file.
- **Design and User Experience.** The answer comes first on every district page, every status is a word (not only a color), and the whole site is in Spanish too.
- **Presentation and Demo.** The video, in my own voice, starts with one real district (Irvine Unified: what it owes and what I found), then shows the statewide answers and how often they are wrong.
- **Use of AI.** AI only labels documents; code decides every answer, and the 6 answers that depend on an AI label are marked. See "Use of AI" below.

## How I built it
I built it alone, from Dec 12 to Dec 18, during the hackathon. The first commit is from Dec 12.
- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, zod for the data contract, vitest, Playwright and axe.
- Python pipeline: the 15 percent engine (school by school, from CDE's enrollment, English learner and fluent-English files), a polite crawler that respects robots.txt, a PDF checker, and a publish step that writes one JSON set the site reads.
- veraPDF for the PDF/UA test.
- Claude Code as my coding assistant.
- AI in the product: Claude Haiku (run headless on a subscription, no paid API) proposes labels (language, school year, kind of document). Code checks every AI language label against the text. Where code could not tell, the AI's answer set the kind of 62 documents and the school year of 85. Code applies the same rules to every verdict, a validator checks the data, and every AI-labeled file is marked on its district page.

## Challenges I ran into
Many districts host notices on Google Drive or behind scripts, so "not found" can really mean "I couldn't tell", and I made that its own answer. Robots.txt: I could not open some files, so I count them and say so, and they never count as a notice. I also had to keep my own numbers honest: the home page, the data file and this write-up are checked against each other.

The hardest part was measuring how often I am wrong. My first blind test showed "Not found online" was wrong about one time in four. I fixed the gaps it showed and re-scored the same pairs, and the result looked much better. But those were the pairs I had used to find the gaps, so I drew a fresh sample. There, "Not found online" was wrong about one time in three. I report the fresh number, and I changed what the label means: my crawler did not find it, nothing more. Then I made the crawler read more of each site (up to 250 pages a district, not 60) and say "Can't tell" whenever a page may be unread, which is why "Not found online" shrank from 75 pairs to 20.

## Accomplishments that I'm proud of
Every number on the site comes from a file you can open. A test recounts the headline numbers from the raw notices and they match the site. The whole thing works with a keyboard only.

## What I learned
Most of the work is deciding what you are allowed to say. "Not found online" is a fact about a website. "Not sent" would be a claim I can't prove.

I also learned that a test on the same examples you used to fix something will flatter you; only a fresh sample is fair, and mine was worse. And "agree" is not "right": two AI readers agreeing shows they are consistent, not that they are correct. So the honest next step is a trained person checking a random set by hand.

## Proof and limits
### How sure am I?
I tested it twice, blind, and I report both. Each time, two separate AI checkers (Claude Sonnet) looked for the notice on the district's website without seeing my answer, and a third was called in when they disagreed. No person checked. Pairs were drawn at random within each answer type. Ranges are 95% confidence ranges (Wilson); the samples are small, so the ranges are wide.
- First test, Dec 14 (80 random pairs, before I fixed the crawler): Found was right 27 of 27 times the checkers could settle (range 87.5 to 100 percent; this test came before I added link-only finds). "Not found online" was wrong 9 of 37 times (24.3 percent, range 13.4 to 40.1 percent), mostly handbooks, Google Drive files and translation links my crawler did not follow. I fixed those gaps and re-crawled.
- Fresh test, Dec 17 (79 new random pairs the fixes never saw): Found was right 35 of 36 settled (97.2 percent, range 85.8 to 99.5 percent). The one wrong Found was a Spanish insurance letter my crawler took for the notice. "Not found online" was wrong 10 of 31 settled (32.3 percent, range 18.6 to 49.9 percent), about one in three, and 8 more could not be settled. Every "Not found online" pair in this sample was Spanish (none in other languages were left to draw), so it says nothing about other languages.
- **Then I fixed the gaps and re-scored the same two samples (Dec 18). This is not a new blind test.** I ran no new checkers. I compared my new answers with the checkers' saved answers. The fixes were written from these same misses, so these numbers are the best case, not a fair test. The crawler now reads up to 250 pages per district (it was 60), follows a notice or translation page up to 5 clicks down (it was 3), and says "Can't tell" when a page may be unread.
  - Of the 75 old "Not found online" pairs, 12 became Found, 43 became Can't tell and 20 stayed. 20 old Can't tell pairs became Found. No old Found was lost.
  - After the fixes, 1 of the 19 settled "Not found online" pairs in the two samples was wrong: a county office page that draws its list of files with JavaScript, which my crawler cannot see. Nobody has checked all 20 published "Not found online" pairs by hand.
  - Found, fresh sample: 41 right and 1 wrong among 42 settled (97.6 percent, 95% range 87.7 to 99.6). Across both samples the 2 wrong Found answers were a Spanish insurance letter taken for the notice and a Punjabi link to a file I could not open (the site marks link-only finds).
  - The price is coverage: "Can't tell" is now the largest group on purpose.
- So: Found holds up. "Not found online" only means my crawler did not find it, and a trained person should still look at the 20. Many of the checkers' "yes" answers rest on a file title they could not open, because robots.txt blocked the file.
- 6 of 803 answers would come out differently without an AI label, and each one is marked on its district page. "Use of AI" below shows how I checked those labels. Anything here that rests on AI is labeled as AI. The next step is a trained person checking a random set of them by hand.

How hard is the notice to read? For the 279 English notice PDFs where I could measure it, the middle one reads at about grade 15.3 on the Flesch-Kincaid scale, and 99.3 percent are above eighth grade. That scale is built for plain prose, so legal text scores high; I read it as "much harder than a letter to a parent", not as an exact grade.

The PDF/UA rule that most notices fail: 310 of 455 fail "Content shall be marked as Artifact or tagged as real content" and 307 fail "The PDF/UA version and conformance level of a file shall be specified…". Links without a description fail in 298.

**How that compares.** I did not find a published study that tested the PDFs on US school district websites, so I can only compare
with checks of government PDFs elsewhere. In 2023, Luxembourg checked 25,398 PDFs on its 17 busiest public websites and found
59 percent of the ones that had to be accessible were untagged. A 2026 study of German public-sector PDFs, by a PDF-software
company, found 9.5 percent passed its checker. They used different tools from mine, so the numbers are not directly comparable.
Here, 160 of 504 yearly notices pass all three plain checks (323 are tagged), and 1 passed the full PDF/UA test.

## What experts told me, and what I changed
I wrote to researchers who study schools, language access and accessible PDFs, and sent them this site. Their advice changed how I measure and how I report. I name and quote only the one person who said I could. The others are described by their field. None of them checked my data, and none of them endorses Fair Notice. Any mistakes are mine.

- **Royce Kimmons, PhD, Brigham Young University** (email to me, Dec 17, 2026, quoted with his permission): "Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective". He also told me to re-check a random sample of anything an AI decides, and to be humble when I report AI results. **What I changed:** code measures what can be measured (which languages a school owes, reading level, the PDF checks). An AI only suggests labels, and every answer that would change without an AI label is marked. A second AI reader then re-read 1000 documents picked at random, and the Method and Research pages show how often the two agreed. That check is AI checking AI, and I say so.
- **A professor of education policy** told me that students who are still learning English and students who are now fluent in English both count toward the 15% line, and that school boundaries and students moving between schools make exact counts hard. **What I changed:** that is how I already counted, so the count stayed the same. I added school boundaries and transfers to the limits on the Method page.
- **An expert on PDF accessibility standards** told me the worst problems for screen reader users are files with no real text, a wrong reading order, missing structure, and tables, images, forms and links that are not marked up. veraPDF cannot check most of these, and a count of broken rules is not an accessibility score. **What I changed:** the Method page now says what veraPDF cannot check, like reading order, tables and whether alt text is right, and that the number of broken rules is not a score.
- **A language-access policy researcher** told me the notice should be online, but a district may put it inside a handbook or a calendar, or only on its school websites. **What I did:** I ran a pilot on the 75 "Not found online" pairs from the Dec 17 data. For 28 of the 75 I read at least one school's own website (176 school sites tried, 99 read, about 1,760 pages). None had the notice in the missing language for this school year, so no answer changed. For the other 47, the school sites were missing, were the district's own site, or were blocked or timed out, so I can't say. The pilot does not show a notice was never sent: a school can send it on paper, by email or in a parent app.
- **An accessibility researcher** said PDF/UA is a very high bar and a few key PDF features may say more. **What I changed:** the home page, every district page and the Method page lead with three plain checks (tagged, has a title, language set), and the full PDF/UA test is a smaller second line. Background reading: Lazar, J., et al. (2017), "Making the Field of Computing More Inclusive", Communications of the ACM 60(3), 50-59, https://doi.org/10.1145/2993420. I cite the paper; I am not quoting anyone.

Thank you to every expert who took the time to answer a high school student.

## For researchers: the Research page and the open data
The site has a Research page (/research) for people who want to study this. It gives the method, the limits, the numbers from the checks above, and a list of questions I cannot answer alone. Three of them: do districts that post a translated notice online also send it home; how often do trained human coders agree with the AI labels and with my verdicts; and how much of "Not found online" is my crawler missing.

Everything behind the verdicts is a free download, linked from the Method page: findings.csv (one row for each of the 803 district-and-language pairs), findings.json (the same rows with the list of notices behind each), districts.csv (966 rows), notices.csv (every notice and document the crawler read, with its PDF checks), and a data dictionary. Each row has its link, the date I checked and how it was found. There is no PDF text, staff name, email or phone number in them. There is also a CITATION.cff file. I would like to work with someone who can code answers by hand, test with screen reader users, or ask districts what they send home.

## What's next
Have a professional translator review the Spanish site, read more school websites (the pilot covered only some),  crawl more districts (the language files list districts I did not crawl: 21 districts with 24 school-language pairs), and let a district fix its own page and ask for a re-check.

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
- **Labels documents.** Claude Haiku (run headless through my Claude subscription, no paid API) reads a document and suggests its language, kind and school year. Its language can never overrule the code: code checks it against the text, and if they disagree the answer is Can't tell. Where code could not tell, the AI's answer set the kind of 62 documents and the school year of 85. Every prompt and answer is logged, and the site marks AI-labeled files.
- **6 answers depend on it.** I re-ran the rules with every AI label removed. 6 of 803 answers come out differently (3 Found, 3 Not found online, 0 Can't tell). Each one is marked on its district page, in words: "This answer relies on an AI label". The other answers do not depend on AI.
- **The request letter.** The letter a parent can send to ask for a copy is written in English and machine-translated into thirteen other languages. Each translated letter says on the page that it was machine-translated and that no person has checked the wording.
- **The Spanish site.** An AI helped translate the site into Spanish. Code checks that every text has a Spanish version and that no English is left on those pages. No professional translator has reviewed it yet, and the Spanish pages say so.
- **Building it.** I used Claude Code as my coding assistant. I understand each part and can explain it.

How I checked the AI:
- **A second, blind AI reader.** Claude Sonnet, with different instructions and never shown the first answers, re-read 1000 documents drawn at random from the 1346 AI-labeled documents I had a saved copy of (every language got a few first, so small languages show up). The second reader is also an AI. No trained human coder has checked these labels yet.
  - **Language:** when both readers named a language, they matched 613 of 617 times (99.4 percent; 95% range 98.3 to 99.7). Across all 1000 documents they matched 755 times (75.5 percent). Most of that gap is 217 documents where the first reader said English and the second said it could not tell.
  - **School year:** when both named a year, they matched 178 of 181 times (98.3 percent; range 95.2 to 99.4). Across all 1000, they matched 931 times (93.1 percent).
  - **Kind of document:** this is the weak label. They matched 696 of 1000 times (69.6 percent; range 66.7 to 72.4). That is why code decides the kind first, and the AI's answer is used only where code could not.
- **A swap test**, on the earlier 900-document sample. I ran the real pipeline again with the second reader's labels in place of the first AI's. 796 of 803 answers stayed the same. 7 changed (some of them were not among the 6 answers I had marked), and none of them was a Found.
- **Two blind tests of the answers themselves** (above), where AI checkers searched district websites without seeing my answer.
- **What is missing.** Every check here is AI checking AI, and two Claude models can share blind spots. No trained person has checked these labels yet. The next step is two trained people labeling a random set of the same documents by hand, then comparing their answers with each AI's.

## Accessible Education track (Ryze)
I am opting in to the Accessible Education track. Fair Notice is not a study tool. It is about two kinds of access to school: whether a family can read the school's notice in its own language, and whether a blind or low-vision parent's screen reader can read the file at all. For languages: the site is in English and Spanish, and the request letter comes in fourteen languages. For different abilities: screen-reader checks on every notice, a reading font made for low vision, no motion, and plain words.

## Accessibility and inclusive design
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
````
