# DEVPOST DRAFT — Fair Notice (one project, entered in Ryze Hacks 2026 and Hack4Service AccessHack)
Numbers are tagged with m: and a manifest key in square brackets and proved by `npm run script:check` against public-data/live/manifest.json. Strip the tags when pasting
(`npm run script:check -- --render` prints the clean text). The manifest mode is FULL (CDE 2025-26 language files published Dec 14, 2026).

## Title
Fair Notice

## Tagline
Which California school districts post parents' rights notices in the languages families speak, and can a screen reader read them?

## Inspiration
California law says that when 15 percent or more of a school's students speak one language other than English, notices to
parents must also be sent in that language (Education Code 48985). Every district also has to send an Annual Notification of
Parent Rights. I wondered who checks. I could not find anyone who did it across the whole state, so I tried.

## What it does
Fair Notice works out which schools and districts owe which languages, using the state's own data files. Then it looks for each
district's annual notice on its website and opens every PDF it finds. For each district and language it gives one of three
answers: Found, Not found online, or Can't tell. It never says "illegal" or "violates", because posting online is not the only
way a district can send notices, and every page says so.

It also checks whether a screen reader can read each PDF: is it tagged, does it have a title, is the language set, does it pass the
full PDF/UA test. A "Hear it" box explains in plain words what a screen reader will probably do with that file, and a request box
writes the letter a family can send to ask for a copy.

So far my crawler visited [m:districtsCrawled] districts. It found a current notice for [m:districtsWithCurrentNotice]. Of the
[m:heroPdfsChecked] annual-notice PDFs it opened, [m:heroPdfsTagged] are tagged, and [m:heroPdfUaPassed] of [m:heroPdfUaTested]
passed the full PDF/UA test. [m:heroSkippedRobots] notices were not opened because the district's robots.txt asked robots to stay out, and the site shows that number openly.

The language side, from CDE's 2025-26 files: [m:schoolLanguagePairs] school-and-language pairs are at 15 percent or more, in [m:schoolsAt15Percent] schools. Counted by district, that is [m:pairsRequired] district-and-language pairs in [m:districtsOwingALanguage] districts. I found a posted notice for [m:found] of them ([m:foundOpened] where I opened the file, and [m:foundLinkOnly] where I only saw a link whose words name the language and the school year, and the page says "file not opened"), did not find one online for [m:notFoundOnline], and can't tell for [m:cantTell]. Spanish was Found [m:foundRateSpanishPercent] percent of the time; every other language [m:foundRateNonSpanishPercent] percent. In the "Not found online" pairs, [m:studentsInNotFoundPairs] students speak that language (English learners plus fluent-English students at those schools; this counts students, not parents).

"Can't tell" is the biggest group on purpose. I only say "Not found online" when I could read the district's current English notice on a website I verified. Otherwise I say I can't tell. Chinese is counted the way the law is written ("a single primary language"): each language is counted on its own, and the Method page says so.

How accurate is it? I drew [a:scored] district-and-language pairs at random and had two separate AI checkers look for the notice without seeing my answer. No person checked. Of the Found pairs they could settle, [a:foundConfirmed] of [a:foundSettled] were right. "Not found online" was right [a:notFoundConfirmed] of [a:notFoundSettled] times, so about one in four was wrong, mostly files the crawler could not open. "Can't tell" hid a posted notice in [a:cantTellPosted] of [a:cantTellTotal] pairs. I ran this before I added the link-only rule, so it does not cover those pairs. The Method page shows the whole check.

How hard is the notice to read? For the [m:readabilityEnglishMeasured] English notice PDFs where I could measure it, the middle one reads at about grade [m:readabilityMedianGrade] on the Flesch-Kincaid scale, and [m:readabilityAbove8thGradePercent] percent are above eighth grade. That scale is built for plain prose, so legal text scores high; I read it as "much harder than a letter to a parent", not as an exact grade.

The PDF/UA rule that most notices fail: [m:pdfUaTopRule1Pdfs] of [m:pdfUaRulesTested] fail "The PDF/UA version and conformance level of a file shall be specified" and [m:pdfUaTopRule2Pdfs] fail "Content shall be marked as Artifact or tagged as real content". Links without a description fail in [m:pdfUaTopRule3Pdfs].

## How I built it
- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, zod for the data contract, vitest, Playwright and axe.
- Python pipeline: the 15 percent engine (school by school, from CDE's enrollment, English learner and fluent-English files), a polite crawler that respects robots.txt, a PDF checker, and a publish step that writes one JSON set the site reads.
- veraPDF for the PDF/UA test.
- Claude Code as my coding assistant.
- AI in the product: Claude Haiku (run headless on a subscription, no paid API) only proposes which language a notice is in when the file doesn't say. Code makes the verdict, a validator checks the data, and every AI label is marked on the page.

## Challenges I ran into
Many districts host notices on Google Drive or behind scripts, so "not found" can really mean "I couldn't tell", and I made that its own answer. Robots.txt: I could not open some files, so I count them and say so, and they never count as a notice. I also had to keep my own numbers honest: the home page, the data file and this write-up are checked against each other.

## Accomplishments that I'm proud of
Every number on the site comes from a file you can open. A test recounts the headline numbers from the raw notices and they match the site. The whole thing works with a keyboard only.

## What I learned
Most of the work is deciding what you are allowed to say. "Not found online" is a fact about a website. "Not sent" would be a claim I can't prove.

## What's next
Add Spanish for the site itself, crawl more districts (the language files list districts I did not crawl: [m:districtsNotCrawled] districts with [m:schoolPairsInUncrawledDistricts] school-language pairs), and let a district fix its own page and ask for a re-check.

## Built with
Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, zod, vitest, Playwright, axe-core, Python, veraPDF, Claude Code, Claude Haiku, Vercel, California Department of Education public data files, NCES district list.

## AI-use disclosure (Ryze: "be honest about how you used them")
I used Claude Code to help write code, and Claude Haiku inside the pipeline to suggest a language label for notices where the file name did not say. The AI never decides a verdict. I understand each part and can explain it.

## Required items per event
### Ryze Hacks (ryzehacks.devpost.com) — due Thu Dec 17, 2026, 11:45 PM PT (planned submit 6 PM PT)
- Ryze Submission ID: {{RYZE_ID}} (Vedhanth registers at ryzeapp.org/hackathon himself)
- Project title and short description of the problem and who it helps: above.
- Demo video, up to 3 minutes, on YouTube or Vimeo: script is docs/SCRIPT.md (target 2:45 max).
- Public link to the code (GitHub) or a working demo link: {{REPO_URL}} and {{DEMO_URL}}.
- List of tools, APIs and AI models: "Built with" above.
- Screenshots: optional but encouraged.
- Opt in to the track prizes: Best Accessible Education Project, Best AI in Education Project, Best Design.
- Project started inside the event window (Dec 10-17): first commit Dec 12, 2026.
### Hack4Service AccessHack (hack4service-neurohack.devpost.com) — due Fri Dec 18, 2026, 2 PM PT (planned submit 10 AM PT)
- Public project link: {{DEMO_URL}}. Description incl. how it promotes accessibility: above.
- At least three screenshots. Technology stack. Source code link.
- Optional demo video, 1-5 minutes: same video.
- Note: the same project is entered in both events.
