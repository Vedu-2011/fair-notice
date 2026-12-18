# SUBMIT CHECKLIST — Fair Notice (Ryze Hacks 2026 + Hack4Service AccessHack)

One Devpost project, entered in both events. Required fields come from docs/RULES.md (rules read Dec 12, 2026). I tried to
re-read both Devpost pages on Dec 17 and Devpost showed a bot check to scripts, so **glance at the submit form for any new field**.

## Still needs Vedhanth (only he can do these)
| # | What | Why | Blocks |
|---|---|---|---|
| 1 | **A public demo link.** The preview deploy sits behind the Vercel login, so judges can't open it. `fair-notice.vercel.app` IS public, but it still shows the old **made-up sample data** from Dec 12. Pick one: (a) planner OKs a production deploy of `next` with `FN_DATA=live`, or (b) turn off Vercel Deployment Protection for this project's previews. Then paste the link in place of `{{DEMO_URL}}` below and in README.md. | Both events require a working public link ("Project Link" for Hack4Service; repo **or** demo for Ryze). | Hack4Service; Ryze if the repo stays private |
| 2 | **Make the GitHub repo public** (github.com/Vedu-2011/fair-notice → Settings → Change visibility). The secret scan below is clean. Before flipping it, read "Before the repo goes public" below. | Both events ask for a source-code link judges can open. | Both |
| 3 | **Demo video** on YouTube (unlisted is fine), up to 3:00 for Ryze (1–5 min for Hack4Service). Script: docs/SCRIPT.md. Paste the link in place of `{{VIDEO_URL}}`. | Required for Ryze. Optional for Hack4Service. | Ryze |
| 4 | **Ryze Submission ID `RYZE-684YEH`** goes in the Devpost "Ryze Submission ID" field. | "Submissions without a valid Submission ID may not be judged." | Ryze |
| 5 | **Opt in to the track prizes** on the Ryze form: Best Accessible Education Project (main), Best AI in Education Project, Best Design. | Track prizes are opt-in only. | Ryze |
| 6 | Press Submit on Devpost for Hack4Service (by 10 AM PT Fri Dec 18; hard deadline **Fri Dec 18, 2 PM PT**), then add the same project to Ryze (hard deadline **Fri Dec 18, 11:45 PM PT**, extended from Thu). | Team leader submits. | Both |

## Ryze Hacks 2026 — https://ryzehacks.devpost.com/ — due Fri Dec 18, 2026, 11:45 PM PT (extended)
| Field | Paste this |
|---|---|
| Project name | `Fair Notice` |
| Elevator pitch / short description (problem + who it helps) | `I checked 966 California school district websites. Of the 803 languages districts owe parents by law, I found the rights notice online in 195.` (the Tagline in docs/DEVPOST.md, rendered; 142 characters) |
| About the project | The block under "Paste-ready About text" at the end of this file. |
| Built with (tools, APIs, AI models) | `Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, zod, vitest, Playwright, axe-core, Python, veraPDF, Claude Code, Claude Haiku, Vercel, California Department of Education public data files, NCES district list` |
| Try it out links | `{{DEMO_URL}}` and `https://github.com/Vedu-2011/fair-notice` (after it is public) |
| Video demo link (up to 3 min, YouTube or Vimeo) | `{{VIDEO_URL}}` |
| Ryze Submission ID | `RYZE-684YEH` |
| Track opt-in | Best Accessible Education Project; Best AI in Education Project; Best Design |
| Image gallery (optional, encouraged) | The screenshots listed below |
| Use of AI ("be honest about how you used them") | Already in the About text ("Use of AI" section). |
| Built during the event? | First commit Dec 12, 2026, 4:04 PM PT, inside the Dec 10–17 window. Every commit is dated Dec 12 or later. |

## Hack4Service AccessHack — https://hack4service-neurohack.devpost.com/ — due Fri Dec 18, 2026, 2 PM PT
| Required ("each submission must include") | Paste this |
|---|---|
| Project Link (public, working) | `{{DEMO_URL}}` |
| Project Description (purpose, problem, audience, how it promotes accessibility or inclusion) | Same About text. Its "Accessibility and inclusive design" section covers audience, plain language, neurodivergent readers, font, keyboard and screen reader. |
| Project Screenshots (at least three) | The screenshots listed below (upload at least 3) |
| Technology Stack | Same "Built with" list as Ryze |
| Source Code | `https://github.com/Vedu-2011/fair-notice` (after it is public) |
| Optional demo video (1–5 min) | `{{VIDEO_URL}}` |
| Note | The same project is entered in Ryze Hacks too. The rules page mentions "relevance to neurodiversity"; the About text answers that in its own bullet. |

## Screenshots to upload (newest look, real data)
Upload the captioned gallery images first. They are 1500 × 1000 (3:2, so Devpost does not crop them). Paste the caption into
Devpost's caption box under each one. Alt text for each: docs/GALLERY.md.

| # | File | Caption to paste |
|---|---|---|
| 1 | `docs/gallery/cover.png` | Fair Notice: can every California parent read the notice of their rights? |
| 2 | `docs/gallery/1-irvine-story.png` | Irvine owes Chinese at 20 schools. I found only English online. |
| 3 | `docs/gallery/2-district-report.png` | Each district's report: the languages it owes, and what I found. |
| 4 | `docs/gallery/3-by-language.png` | I found the notice online for 195 of 803 required languages. |
| 5 | `docs/gallery/4-screen-reader.png` | Only 1 of 455 yearly notices passed the strict PDF/UA test; 138 of 455 passed all three plain checks (tags, title, language). **The headline inside this picture says "full screen-reader test" — that is the strict PDF/UA test, so the caption corrects it. If you want the picture to match, skip this one or ask the planner to rebuild it.** |
| 6 | `docs/gallery/5-request-letter.png` | A request any parent can send, in their own language. |
| 7 | `docs/gallery/6-accuracy.png` | How often is it right? A blind check, misses included. |

Then add these straight screenshots from `docs/screenshots/final4/` (live data, next 00a5f77). They show the phone layout and the
Spanish site, which the gallery images don't. They are full-page shots (tall); Devpost shows them scaled down, which is fine.

| # | File | Caption to paste |
|---|---|---|
| 8 | `home-375.png` | The home page on a phone (375 pixels wide). Nothing scrolls sideways. |
| 9 | `district-30736500000000-375.png` | Irvine Unified's page on a phone: the answer comes first. |
| 10 | `es-home-1440.png` | The whole site is also in Spanish. AI helped translate it, and the How it works page says so. |
| 11 | `es-district-30736500000000-1440.png` | Irvine Unified's page in Spanish. |
| 12 | `method-1440.png` | How it works: the 15 percent math, where AI is used, and how often it is wrong. |
| 13 | `share-image-en.png` | The link preview: 195 of 803 required languages, notice found online. Posting online is not the only way to send it. |

Hack4Service needs at least three; Ryze says optional but encouraged. Upload the same set to both (it is one Devpost project).
(`docs/screenshots/final/`, `final2/` and `final3/` are older looks; don't use them.) Caption numbers are from public-data/live/manifest.json
(found, pairsRequired, spotlightChineseSchools, heroPdfUaPassed, heroPdfUaTested, heroPdfsThreeChecks). The gallery images were rebuilt
on the round-2 design from manifest 2026-12-17 16:30 PT.

## YouTube (Vedhanth)
- **File:** `_video/final/fair-notice-demo.mp4` (2:39, under Ryze's 3:00 and inside Hack4Service's 1–5 min).
- **Title:** `Fair Notice: do California school districts post parents' rights notices in their languages?`
- **Description** (paste as is):
  ```
  I checked 966 California school district websites. Of the 803 languages districts owe parents by law, I found the parents' rights notice online in 195.

  Fair Notice uses the state's own data to work out which schools owe notices in which languages (California Education Code 48985: 15 percent or more of students speak one language other than English). Then it looks for each district's yearly parent rights notice online, and tests whether a screen reader can read each PDF. Each answer is Found, Not found online, or Can't tell. Posting online is not the only way a district can send a notice, so it never says a district broke the law.

  Built solo for Ryze Hacks 2026 (Accessible Education track) and Hack4Service AccessHack.
  Live site: {{DEMO_URL}}
  Code: https://github.com/Vedu-2011/fair-notice
  ```
- **Captions (closed captions, not just burned in):** YouTube Studio → the video → **Subtitles** → **Add language: English** →
  under Subtitles click **Add** → **Upload file** → **With timing** → pick `_video/final/fair-notice-demo.srt` → **Publish**.
  Why: the captions burned into the picture can't be read by a screen reader, resized or auto-translated. The .srt has 39 lines,
  matches the final cut (2:39, the "Hear it" sentence is already removed) and uses the script's spelling.
- **Visibility:** Unlisted is fine. Check it plays in a private window, logged out.
- Paste the link in place of `{{VIDEO_URL}}` in both forms.

## Secret and privacy scan (Dec 17, 2026)
- **Tool:** gitleaks 8.30.1 (installed with Homebrew), `gitleaks git --log-opts="--all"` over every branch on GitHub plus local
  ones: 84 commits with changes, about 8.4 MB scanned.
- **Result: 1 hit, a false positive.** It flagged the `resourcekey=` part of a public Google Drive folder link a district posted on its
  own website (`public-data/live/notices.json`, commit 6fd867f). That is part of a public URL, not a key.
- **Extra grep over the full history (`git log --all -p`):** no Anthropic, OpenAI, GitHub, AWS, Slack, Google API or Vercel tokens, no
  private keys, no `KV_` or `ANTHROPIC_API_KEY` values. No `.env` file, `.pem` or `.key` file was ever committed (`.env*` is in
  .gitignore). No email addresses and no phone numbers in any file's content.
- **People's names:** the data holds district and school names only (some schools are named after people, like "Dr. Martin Luther
  King, Jr. Elementary"). No staff names, emails or phone numbers are stored.
- **Before the repo goes public (Vedhanth / planner decide; nothing changed by me):**
  - Git commit metadata shows the author email Vedhanth's git is set to. GitHub shows it on public commits. If that should stay
    private, say so before flipping (rewriting history is a bigger step, so ask the planner).
  - `AGENTS.md` names the Mac's home folder path (it contains a username). Harmless, but visible.
  - Working notes are in the repo: `docs/JUDGES.md` (judges' names and roles from Devpost, plus my guesses about what each cares
    about), `docs/JUDGE-SWEEP-*.md`, `prompts/`, `CLAUDE.md`, `HANDOFF.md`. Judges may read them. The planner may want to keep them, or
    move them out before going public.
  - This checklist itself (`docs/SUBMIT-CHECKLIST.md`) is a working note, and `docs/DEVPOST.md` lists the Ryze Submission ID.
    Neither is a secret, but the planner may want to move the checklist out before going public.

## Final checks before pressing Submit
- [ ] Demo link opens logged out (try a private window) and shows real data (no "Made-up sample data" banner).
- [ ] Repo link opens logged out and README.md shows.
- [ ] Video plays logged out and is 3:00 or shorter.
- [ ] `npm run script:check` says PASS on the branch the numbers came from.
- [ ] No placeholder like `{{DEMO_URL}}` or `{{VIDEO_URL}}` is left in what you paste.

## Paste-ready About text
<!-- RENDERED:START -->
Rendered by `npm run script:check -- --render` from public-data/live/manifest.json published 2026-12-17T16:30:45-08:00 (and public-data/live/rigor.json, bench/results.json, bench/results-dec17.json, bench/rigor/results.json + swap.json, docs/story-facts.json). If any of them changes, render again (take the DEVPOST part from "## Inspiration" to the end). Paste everything inside the fence.

````markdown
## Inspiration
**Fair Notice checks whether California school districts post parents' rights notices in the languages their families speak, and whether a screen reader can read them. I found the notice online for 195 of the 803 languages the law requires.**

California law says that when 15 percent or more of a school's students speak one language other than English, notices to
parents must also be sent in that language (Education Code 48985). Every district also has to send an Annual Notification of
Parent Rights. I wondered who checks. I could not find anyone who did it across the whole state, so I tried.

**Why it matters for students.** When a school letter only comes in English, a child may be the one who reads it to the family.
In one survey of teens who translate for their families, notes and letters from school were the thing they translated most
(Tse, 1995, 35 teens, as summarized in a UC Berkeley dissertation). In that dissertation, translating in high-stakes situations
was linked to lower school results (everyday translating was linked to better ones). In a study of 604 Mexican American teens,
stress from translating went with more anxiety and depression. So a missing notice can land on a student. In the
"Not found online" pairs alone, 69128 students speak that language.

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

It also checks whether a screen reader can read each PDF, with three plain checks: does it have tags (so the reading order is marked),
does it have a title, and does it say which language it is in. Those three lead on the home page, on every district page and on the Method page. The full PDF/UA test, a very
strict international standard, is a smaller second line. A "What a screen reader does with these files" section explains in plain words what a screen reader will probably do with each file, and a request box
writes the letter a family can send to ask for a copy.

So far my crawler visited 966 districts. It found a current notice for 244. Of the
455 annual-notice PDFs it opened, 284 have tags, 229 have a title and 257 say their language.
138 of the 455 have all three. On the strict second line, the full PDF/UA test, 1 of
455 passed. These checks only look at whether a title and a language are set, not whether they are right: a title that is just a Word file name still counts. 409 notices were not opened because the district's robots.txt asked robots to stay out, and the site shows that number openly.

The language side, from CDE's 2025-26 files: 6511 school-and-language pairs are at 15 percent or more, in 6346 schools. Counted by district, that is 803 district-and-language pairs in 692 districts. I found a posted notice for 195 of them (113 where I opened the file, and 82 where I only saw a link whose words name the language and the school year, and the page says "file not opened"), did not find one online for 75, and can't tell for 533. Spanish was Found 24.7 percent of the time; every other language 22.2 percent. In the "Not found online" pairs, 69128 students speak that language (English learners plus fluent-English students at those schools; this counts students, not parents).

"Can't tell" is the biggest group on purpose. I only say "Not found online" when I could read the district's current English notice on a website I verified. Otherwise I say I can't tell. Chinese is counted the way the law is written ("a single primary language"): each language is counted on its own, and the Method page says so.

**How sure am I?** I tested it twice, blind, and I report both. Each time, two separate AI checkers (Claude Sonnet) looked for the notice on the district's website without seeing my answer, and a third was called in when they disagreed. No person checked. Pairs were drawn at random within each answer type. Ranges are 95% confidence ranges (Wilson); the samples are small, so the ranges are wide.
- First test, Dec 14 (80 random pairs, before I fixed the crawler): Found was right 27 of 27 times the checkers could settle (range 87.5 to 100 percent; this test came before I added link-only finds). "Not found online" was wrong 9 of 37 times (24.3 percent, range 13.4 to 40.1 percent), mostly handbooks, Google Drive files and translation links my crawler did not follow. I fixed those gaps and re-crawled.
- Fresh test, Dec 17 (79 new random pairs the fixes never saw): Found was right 35 of 36 settled (97.2 percent, range 85.8 to 99.5 percent). The one wrong Found was a Spanish insurance letter my crawler took for the notice. "Not found online" was wrong 10 of 31 settled (32.3 percent, range 18.6 to 49.9 percent), about one in three, and 8 more could not be settled. Every "Not found online" pair in this sample was Spanish (none in other languages were left to draw), so it says nothing about other languages.
- So: Found holds up. "Not found online" only means my crawler did not find it, and it is wrong often enough that I would not use it alone. Many of the checkers' "yes" answers rest on a file title they could not open, because robots.txt blocked the file.
- 13 of 803 answers would come out differently without an AI label, and each one is marked on its district page. "Use of AI" below shows how I checked those labels. Anything here that rests on AI is labeled as AI. The next step is a trained person checking a random set of them by hand.

How hard is the notice to read? For the 256 English notice PDFs where I could measure it, the middle one reads at about grade 15.3 on the Flesch-Kincaid scale, and 99.2 percent are above eighth grade. That scale is built for plain prose, so legal text scores high; I read it as "much harder than a letter to a parent", not as an exact grade.

The PDF/UA rule that most notices fail: 310 of 455 fail "Content shall be marked as Artifact or tagged as real content" and 307 fail "The PDF/UA version and conformance level of a file shall be specified…". Links without a description fail in 298.

**How that compares.** I did not find a published study that tested the PDFs on US school district websites, so I can only compare
with checks of government PDFs elsewhere. In 2023, Luxembourg checked 25,398 PDFs on its 17 busiest public websites and found
59 percent of the ones that had to be accessible were untagged. A 2026 study of German public-sector PDFs, by a PDF-software
company, found 9.5 percent passed its checker. They used different tools from mine, so the numbers are not directly comparable.
Here, 138 of 455 yearly notices pass all three plain checks (284 are tagged), and 1 passed the full PDF/UA test.

## How it fits the judging
### Ryze Hacks
- **Innovation and Creativity.** Nobody I could find checks EC 48985 statewide. Fair Notice joins two kinds of access, language and screen readers, for the same notice.
- **Impact and Relevance.** 803 district-and-language pairs owe a notice; 1480865 students speak those languages at those schools. A family gets a request letter in its own language.
- **Technical Execution.** A Python pipeline (15 percent engine, polite crawler, veraPDF), two blind accuracy tests reported with their misses, a second AI reader that re-read 1000 AI-labeled documents, a recount test, and every number checked against one data file.
- **Design and User Experience.** The answer comes first on every district page, every status is a word (not only a color), and the whole site is in Spanish too.
- **Presentation and Demo.** The video, in my own voice, starts with one real district (Irvine Unified: what it owes and what I found), then shows the statewide answers and how often they are wrong.
- **Use of AI.** AI only labels documents; code decides every answer, and the 13 answers that depend on an AI label are marked. See "Use of AI" below.
### Hack4Service AccessHack
- **Impact & Relevance.** Language access and screen-reader access to the one notice that tells parents their rights, checked for 966 districts.
- **Creativity & Originality.** It checks the law's own threshold from state data, instead of asking districts to report on themselves.
- **Execution & Functionality.** It works on real data for the whole state, with search, district pages, a by-language view, a method page, a research page and a free data download.
- **Accessibility & Inclusive Design.** Keyboard only, axe tests with no serious or critical problems, a reading font for low vision, plain language, Spanish, and a letter in fourteen languages. Details below.

## How I built it
I built it alone, from Dec 12 to Dec 17, during the hackathon. The first commit is from Dec 12.
- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, zod for the data contract, vitest, Playwright and axe.
- Python pipeline: the 15 percent engine (school by school, from CDE's enrollment, English learner and fluent-English files), a polite crawler that respects robots.txt, a PDF checker, and a publish step that writes one JSON set the site reads.
- veraPDF for the PDF/UA test.
- Claude Code as my coding assistant.
- AI in the product: Claude Haiku (run headless on a subscription, no paid API) proposes labels (language, school year, kind of document). Code checks every AI language label against the text. Where code could not tell, the AI's answer set the kind of 62 documents and the school year of 81. Code applies the same rules to every verdict, a validator checks the data, and every AI-labeled file is marked on its district page.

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
- **Jonathan Lazar, University of Maryland** advised me to report a few key PDF features instead of only PDF/UA, which very few files pass. What changed: the home page, every district page and the Method page now lead with the three plain checks (138 of 455 yearly notices have all three), and the full PDF/UA result (1 of 455) is a smaller second line.

## For researchers: the Research page and the open data
The site has a Research page (/research) for people who want to study this. It gives the method, the limits, the numbers from the checks above, and a list of questions I cannot answer alone. Three of them: do districts that post a translated notice online also send it home; how often do trained human coders agree with the AI labels and with my verdicts; and how much of "Not found online" is my crawler missing.

Everything behind the verdicts is a free download, linked from the Method page: findings.csv (one row for each of the 803 district-and-language pairs), findings.json (the same rows with the list of notices behind each), districts.csv (966 rows), notices.csv (every notice and document the crawler read, with its PDF checks), and a data dictionary. Each row has its link, the date I checked and how it was found. There is no PDF text, staff name, email or phone number in them. There is also a CITATION.cff file. I would like to work with someone who can code answers by hand, test with screen reader users, or ask districts what they send home.

## What's next
Have a professional translator review the Spanish site, crawl more districts (the language files list districts I did not crawl: 21 districts with 24 school-language pairs), and let a district fix its own page and ask for a re-check.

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
- **Labels documents.** Claude Haiku (run headless through my Claude subscription, no paid API) reads a document and suggests its language, kind and school year. Its language can never overrule the code: code checks it against the text, and if they disagree the answer is Can't tell. Where code could not tell, the AI's answer set the kind of 62 documents and the school year of 81. Every prompt and answer is logged, and the site marks AI-labeled files.
- **13 answers depend on it.** I re-ran the rules with every AI label removed. 13 of 803 answers come out differently (4 Found, 8 Not found online, 1 Can't tell). Each one is marked on its district page, in words: "This answer relies on an AI label". The other answers do not depend on AI.
- **The request letter.** The letter a parent can send to ask for a copy is written in English and machine-translated into thirteen other languages. Each translated letter says on the page that it was machine-translated and that no person has checked the wording.
- **The Spanish site.** An AI helped translate the site into Spanish. Code checks that every text has a Spanish version and that no English is left on those pages. No professional translator has reviewed it yet, and the Spanish pages say so.
- **Building it.** I used Claude Code as my coding assistant. I understand each part and can explain it.

How I checked the AI:
- **A second, blind AI reader.** Claude Sonnet, with different instructions and never shown the first answers, re-read 1000 documents drawn at random from the 1346 AI-labeled documents I had a saved copy of (every language got a few first, so small languages show up). The second reader is also an AI. No trained human coder has checked these labels yet.
  - **Language:** when both readers named a language, they matched 613 of 617 times (99.4 percent; 95% range 98.3 to 99.7). Across all 1000 documents they matched 755 times (75.5 percent). Most of that gap is 217 documents where the first reader said English and the second said it could not tell.
  - **School year:** when both named a year, they matched 178 of 181 times (98.3 percent; range 95.2 to 99.4). Across all 1000, they matched 931 times (93.1 percent).
  - **Kind of document:** this is the weak label. They matched 696 of 1000 times (69.6 percent; range 66.7 to 72.4). That is why code decides the kind first, and the AI's answer is used only where code could not.
- **A swap test**, on the earlier 900-document sample. I ran the real pipeline again with the second reader's labels in place of the first AI's. 796 of 803 answers stayed the same. 7 changed, all of them among the 13 marked answers, and none of them was a Found.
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
````
<!-- RENDERED:END -->
