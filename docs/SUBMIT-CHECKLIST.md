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
| 6 | Press Submit on Devpost for Ryze (by 6 PM PT Thu Dec 17; hard deadline 11:45 PM PT), then add the same project to Hack4Service (by 10 AM PT Fri Dec 18; hard deadline 2 PM PT). | Team leader submits. | Both |

## Ryze Hacks 2026 — https://ryzehacks.devpost.com/ — due Thu Dec 17, 2026, 11:45 PM PT
| Field | Paste this |
|---|---|
| Project name | `Fair Notice` |
| Elevator pitch / short description (problem + who it helps) | `Which California school districts post parents' rights notices in the languages families speak, and can a screen reader read them?` |
| About the project | The block under "Paste-ready About text" at the end of this file. |
| Built with (tools, APIs, AI models) | `Next.js, React, TypeScript, Tailwind CSS, shadcn/ui, zod, vitest, Playwright, axe-core, Python, veraPDF, Claude Code, Claude Haiku, Vercel, California Department of Education public data files, NCES district list` |
| Try it out links | `{{DEMO_URL}}` and `https://github.com/Vedu-2011/fair-notice` (after it is public) |
| Video demo link (up to 3 min, YouTube or Vimeo) | `{{VIDEO_URL}}` |
| Ryze Submission ID | `RYZE-684YEH` |
| Track opt-in | Best Accessible Education Project; Best AI in Education Project; Best Design |
| Image gallery (optional, encouraged) | The screenshots listed below |
| Use of AI ("be honest about how you used them") | Already in the About text ("Use of AI" section). |
| Built during the event? | First commit Dec 12, 2026, 4:04 PM PT, inside the Dec 10–17 window. Every commit is dated Dec 12–17. |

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
From `docs/screenshots/final2/` (FN_DATA=live build of next 69c43b4, the same code as the preview):
1. `home-1440.png` — home page with the Irvine story and the statewide numbers
2. `district-30736500000000-1440.png` — Irvine Unified's district page (answer first, each language, screen-reader section)
3. `method-1440.png` — how it works, accuracy check, where AI helps
4. `languages-1440.png` — every required language
5. `home-375.png` and `district-30736500000000-375.png` — the same pages on a phone (shows the 375 px layout)
(`docs/screenshots/final/` is the older look; don't use it.)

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
Rendered by `npm run script:check -- --render` from public-data/live/manifest.json published 2026-12-17T13:45:41-08:00 (and bench/results.json). If the manifest changes, render again. Paste everything inside the fence.

````markdown
## Inspiration
California law says that when 15 percent or more of a school's students speak one language other than English, notices to
parents must also be sent in that language (Education Code 48985). Every district also has to send an Annual Notification of
Parent Rights. I wondered who checks. I could not find anyone who did it across the whole state, so I tried.

## What it does
Fair Notice works out which schools and districts owe which languages, using the state's own data files. Then it looks for each
district's annual notice on its website and opens every PDF it finds. For each district and language it gives one of three
answers: Found, Not found online, or Can't tell. It never says a district broke the law, because posting online is not the only
way a district can send notices, and every page says so.

It also checks whether a screen reader can read each PDF: is it tagged, does it have a title, is the language set, does it pass the
full PDF/UA test. A "What a screen reader does with these files" section explains in plain words what a screen reader will probably do with each file, and a request box
writes the letter a family can send to ask for a copy.

So far my crawler visited 966 districts. It found a current notice for 244. Of the
455 annual-notice PDFs it opened, 284 are tagged, and 1 of 455
passed the full PDF/UA test. 409 notices were not opened because the district's robots.txt asked robots to stay out, and the site shows that number openly.

The language side, from CDE's 2025-26 files: 6511 school-and-language pairs are at 15 percent or more, in 6346 schools. Counted by district, that is 803 district-and-language pairs in 692 districts. I found a posted notice for 195 of them (113 where I opened the file, and 82 where I only saw a link whose words name the language and the school year, and the page says "file not opened"), did not find one online for 75, and can't tell for 533. Spanish was Found 24.7 percent of the time; every other language 22.2 percent. In the "Not found online" pairs, 69128 students speak that language (English learners plus fluent-English students at those schools; this counts students, not parents).

"Can't tell" is the biggest group on purpose. I only say "Not found online" when I could read the district's current English notice on a website I verified. Otherwise I say I can't tell. Chinese is counted the way the law is written ("a single primary language"): each language is counted on its own, and the Method page says so.

How accurate is it? I drew 80 district-and-language pairs at random and had two separate AI checkers look for the notice without seeing my answer. No person checked. Of the Found pairs they could settle, 27 of 27 were right. "Not found online" was right 28 of 37 times, so about one in four was wrong, mostly handbooks, Google Drive files or translation links the crawler did not follow. "Can't tell" hid a posted notice in 5 of 10 pairs. I ran this before I added the link-only rule, so it does not cover those pairs. The Method page shows the whole check. Then I fixed the gaps it showed (translation links, handbooks, Google Drive titles, the year in a heading), re-crawled, and re-scored the same pairs against the checkers' saved answers. That is not a fresh blind test, since these are the pairs that showed me the gaps. Found is still never wrong (thirty-two of thirty-two settled), and wrong "Not found online" fell to 5 of thirty-three settled pairs, about one in seven.

How hard is the notice to read? For the 256 English notice PDFs where I could measure it, the middle one reads at about grade 15.3 on the Flesch-Kincaid scale, and 99.2 percent are above eighth grade. That scale is built for plain prose, so legal text scores high; I read it as "much harder than a letter to a parent", not as an exact grade.

The PDF/UA rule that most notices fail: 294 of 438 fail "The PDF/UA version and conformance level of a file shall be specified…" and 294 fail "Content shall be marked as Artifact or tagged as real content". Links without a description fail in 288.

## How I built it
I built it alone, from Dec 12 to Dec 17, during the hackathon. The first commit is from Dec 12.
- Next.js (App Router, TypeScript), Tailwind, shadcn/ui, zod for the data contract, vitest, Playwright and axe.
- Python pipeline: the 15 percent engine (school by school, from CDE's enrollment, English learner and fluent-English files), a polite crawler that respects robots.txt, a PDF checker, and a publish step that writes one JSON set the site reads.
- veraPDF for the PDF/UA test.
- Claude Code as my coding assistant.
- AI in the product: Claude Haiku (run headless on a subscription, no paid API) only proposes a label (language, school year or kind) when code can't tell from the file. In the data I published, every AI label is a language label. Code makes the verdict, a validator checks the data, and every AI label is marked on the page.

## Challenges I ran into
Many districts host notices on Google Drive or behind scripts, so "not found" can really mean "I couldn't tell", and I made that its own answer. Robots.txt: I could not open some files, so I count them and say so, and they never count as a notice. I also had to keep my own numbers honest: the home page, the data file and this write-up are checked against each other.

## Accomplishments that I'm proud of
Every number on the site comes from a file you can open. A test recounts the headline numbers from the raw notices and they match the site. The whole thing works with a keyboard only.

## What I learned
Most of the work is deciding what you are allowed to say. "Not found online" is a fact about a website. "Not sent" would be a claim I can't prove.

## What's next
Add Spanish for the site itself, crawl more districts (the language files list districts I did not crawl: 21 districts with 24 school-language pairs), and let a district fix its own page and ask for a re-check.

## Use of AI (for Ryze: what AI does, and what code decides)
What AI does:
- **Labels, only where code can't settle it.** When a notice's file name and text don't show its language, school year or kind, Claude Haiku (run headless through my Claude subscription, no paid API) proposes a label. In the data I published, every AI label is a language label. Every prompt and answer is logged, and the site marks AI-labeled files.
- **The request letter.** The letter a parent can send to ask for a copy is written in English and machine-translated into thirteen other languages. Each translated letter says on the page that it was machine-translated and that no person has checked the wording.
- **The accuracy check.** Two separate Claude Sonnet agents were the blind checkers described above. They are AI, not people, and I say so on the Method page.
- **Building it.** I used Claude Code as my coding assistant. I understand each part and can explain it.

What code decides:
- Which schools and districts owe which languages: plain integer math on CDE's files.
- Every verdict: Found, Not found online or Can't tell, by fixed rules. An AI label can feed into a verdict: when code can't read a file's school year or kind, it uses the AI's answer, and the district page says so next to that file. But AI can never overrule a language the code detected. If the two disagree, the answer is Can't tell.
- Whether a PDF is tagged, has a title, has its language set, and passes veraPDF's PDF/UA test.
- What the site is allowed to fetch: robots.txt decides, and a file robots.txt blocks is never sent to the AI.
A validator (zod contracts) checks the published data before the site is built.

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
- **Something a parent can do.** The request letter is ready to copy in English and thirteen other languages.
What I have not done: a full test with a person using a real screen reader.
````
<!-- RENDERED:END -->
