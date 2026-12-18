# RYZE JUDGES + RUBRIC TAILORING — Fair Notice (job owed5/520, Fri Dec 18, 2026, ~4 PM PT)

Docs only. No app change. Ryze closes **Fri Dec 18, 11:45 PM PT** (organizer page ryzeapp.org/hackathon, read live today); judging Dec 19–23; winners Dec 27.

## How much is verified (read this first)
- **Verified today, live:** ryzeapp.org/hackathon (dates, three tracks, prize list, partners, organizers, "judges announced soon"). I fetched it with curl.
- **Verified Dec 12 by docs/JUDGES.md and docs/RULES.md (not re-readable today):** the 13 judge names + job titles and the 100-mark rubric. ryzehacks.devpost.com now answers curl with a Cloudflare "Just a moment" page, and ryzeapp.org now says "judges announced soon", so I could not re-check the list. **Before relying on a name below, glance at the Devpost Judges section once.**
- **NOT found:** I ran web searches on five judges (Kobi Tioro, Harshita Tanksali, Ani Alang, Jay Thakkar, plus a general "Ryze Hacks" search). **None of them returned a confirmed profile, bio or past judging record.** The only partial hit was Harshita Tanksali: an NLC CitiesSpeak post (Jan 2017) on city infrastructure budgets, no title shown. I did not dig into anyone's LinkedIn or personal pages (planner rule 4). So every "will care about" line below is **inference from the job title only**, and says so.
- **Last year's winners: none exist that I could find.** "Ryze Hacks 2026" is organized by students at Ryze (Ehan KH, Ziyad Syed, Fahim Faisal) and I found no earlier edition, no gallery, no winners page. I will not invent one. Nearest substitute is the rubric text itself plus Ryze's own product (a student study + wellbeing app).
- **Track criteria:** there are no separate criteria per track. All tracks use the same 100-mark rubric (Innovation 20, Impact 25, Technical 25, Design 15, Presentation 15). The tracks only name examples. Accessible Education examples on ryzeapp.org: "Learning tools for different abilities and languages", "Reading, listening and focus aids", "Materials that work on low-cost devices". AI in Education examples: study buddy, teacher marking/planning tools, personalised revision. "Best Design" has no written definition; it presumably follows the 15-mark Design line.
- Sponsors (credits only, no judges known to belong to them): Momen (no-code, $130 credits), .xyz (free domain), Adaption ($1,250 credits), plus two unnamed. Fair Notice uses none of them, so there is nothing to gain by naming them.

## What Ryze itself is (it shapes what "a real student problem" means to them)
Ryze is "built by students, for students": study planning, exams, focus, mood check-ins, a private journal. Its organizers think in terms of a **student's own day**. The rubric asks "does it solve a real *student* problem... could it help many *students*?" Fair Notice's strongest story is therefore the student who translates the school's letter for the family, not the district compliance table. This is the single biggest lever below.

## Per judge — one line each (titles as shown on Devpost Dec 12; the "cares about" part is my inference, not a fact about the person)
| Judge | Title shown | What they'll probably care about | What to give them |
|---|---|---|---|
| Ehan KH | Co-Founder, Ryze (also lists as organizer) | Is this a student problem, is it clearly explained, does it fit their track list. Likely reads many entries fast. | A first paragraph that names the student, and an explicit "why this is Accessible Education" sentence. |
| Drupad Abhilash | Head of Wellbeing, Ryze | Student stress and who carries it. Weak topic fit, but the translating-teen stress evidence is already in the write-up (Tse, Shen). | Keep the "stress from translating" sentence; put it higher. |
| Bhavya | Sr Software Engineer, Microsoft | Does it run, is the build sound. | Live link first; test/validator counts. |
| Rohit Verma | Lead Software Engineer, Dropbox | Architecture, data contract, reproducibility. | "Code decides, AI proposes, a validator proves" plus the one-file manifest check. |
| Divya Chandana | Sr Software Developer, Experian | Data handling and reliability of numbers. | Recount test; every number traced to one file. |
| Ravi Teja | Sr Site Reliability Engineer, Oracle | Deployed and stable; honest error handling. | Production URL; the "Can't tell" design (it fails safe instead of guessing). |
| Divesh Reddy Korem | DevSecOps Engineer | No secrets, robots.txt respected, no personal data. | One sentence: robots.txt honored (409 files unopened), no private names stored, no paid API key. |
| Utkarsh Mehta | Sr Programmer Analyst, Oracle | Technical execution. | Same as Dropbox/Microsoft. |
| Bhagath Siddi | Engineering Manager | Execution and a clear demo. | The demo video's first 20 seconds. |
| Jay Thakkar | Sr AI Product Manager, Auditoria AI (search could not confirm) | Is AI used for real work and are its limits stated; product clarity. | The "Use of AI" section (what code decides vs what AI labels). It is already strong. |
| Ani Alang | Researcher, UC Santa Cruz (search could not confirm) | Method, sample sizes, honesty about error. | The two blind tests with ranges, and "AI checking AI" limit. Already there. |
| Harshita Tanksali | Sr Research Specialist, National League of Cities (search could not confirm the title) | Local-government data and how public bodies are measured; a careful tone toward districts. | The never-say-"illegal" rule and the "may go home on paper" caveat, stated early. |
| Kobi Tioro | Sr Product Manager, Mozilla (search could not confirm) | Accessibility, open web, usability for different users. The most direct judge for Design and Accessible Education. | A one-line screen-reader result a person can hear, and the 3-check summary (tags / title / language). |

Reading of the panel: 8 of 13 are working software people, so **Technical Execution (25) and Design (15) are judged by people who will open the site and click**. Two (Ryze staff) judge Impact and track fit. Only a few judge research method. The write-up should therefore be skimmable, with the working link at the top.

## The rubric, exact (Judging page, read Dec 12)
Innovation and Creativity 20 · Impact and Relevance 25 · Technical Execution 25 · Design and User Experience 15 · Presentation and Demo 15. Devpost tip: "Impact and Technical Execution carry the most marks (25 each), so show clearly who your project helps and that it really works."

## 5 concrete edits to the Ryze Devpost text (docs/DEVPOST.md)
Each is tied to a rubric line. Quote = what to change; numbers shown in `[m:...]` form must stay tagged.

**1. Impact and Relevance (25) — name the student in the first two sentences.**
Now: the bold opener is about districts ("Fair Notice checks whether California school districts post...") and the student appears in paragraph 3 of "Inspiration".
Do: add a second bold sentence right after the opener, e.g.: "When a notice only comes in English, a student is often the one who reads it to the family." Then use the real Irvine example (already on the home page: Chinese at 20 schools and Spanish at 1, only an English, untagged, 80-page notice found online) as the one concrete case.
Why it scores: the rubric text is "real **student** problem... could it help many **students**". Today the home page uses the word "students" only 3 times, all inside the 15% rule definition (checked on the live page), never about what happens to a student. Keep the existing sentence "In the 'Not found online' pairs alone, [m:studentsInNotFoundPairs] students speak that language" but keep its caveat (it counts students, not parents).

**2. Technical Execution (25) — put "it works" proof in the first screen of the write-up.**
Do: open "What it does" with one line: "Live: <production URL>. Try Irvine Unified, or Oakland Unified (all four languages 'Can't tell')." Then one line: "Real data for [m:districtsCrawled] districts; Python pipeline, veraPDF, a validator checks the data before the site builds; recount test matches the site." Move "How sure am I?" bullets below "How I built it" (see edit 3).
Why: the rubric's top band is "fully working, solid and well built". Devpost's `{{DEMO_URL}}` placeholder must be the **public** production link (docs/SUBMIT-CHECKLIST.md says fair-notice.vercel.app is now live data). Do not point at a preview: previews sit behind Vercel login and judges would see a login wall.

**3. Presentation and Demo (15) — shorten the body, move the long proof lower.**
Now: "What it does" is about 800 words, and carries the full two-test accuracy story, readability, the PDF/UA rule list and the Luxembourg/Germany comparison before the reader reaches "How I built it".
Do: keep in "What it does" only: the three verdicts + the three counts + one sentence "I tested myself blind twice and report both; 'Not found online' is wrong about 1 in 3 so I call it 'my crawler did not find it'". Move the bullets, the Flesch-Kincaid paragraph, the PDF/UA rule list and "How that compares" to a new section "Proof and limits" after "What I learned".
Why: "13–15: clear, engaging and complete". Judges read dozens of entries; the honesty is a strength but only if they reach "Use of AI" and the demo link. Nothing is deleted, so "complete" stays.

**4. Innovation and Creativity (20) — say what is new in one sentence, and what already exists.**
Now: "Nobody I could find checks EC 48985 statewide" (good, hedged) but it is one clause inside the rubric map.
Do: add to "What it does" a sentence such as: "What is new is joining three things nobody joined: the law's 15% rule worked out school by school from CDE's own files, whether the notice is actually posted in each of those languages, and whether a screen reader can read it, with my own error rate printed next to it." Only add a sentence naming existing tools or reports **after** someone has checked it; I did not research prior art in this job and will not invent any.
Why: "17–20: highly original... 0–5: copies an existing solution". A judge scoring quickly needs the novelty as a sentence, not a hint.

**5. Track fit — claim Accessible Education in the track's own words; reconsider the AI in Education opt-in.**
Now: DEVPOST.md says opt in to Best Accessible Education (main), Best AI in Education and Best Design. The Accessible Education paragraph is two sentences.
Do: (a) In "Accessible Education track (Ryze)" use the track's wording: "languages" (14-language request letter, Spanish site), "different abilities" (screen-reader checks, Atkinson Hyperlegible, no motion), and say plainly: "This is not a study tool. It is about whether a family can read the school's notice." (b) Planner/Vedhanth decision: the AI in Fair Notice labels documents; it does not teach or tutor. A judge holding the example list (study buddy, marking tools, revision) may mark Impact down for a category stretch. Best Accessible Education + Best Design is the tighter fit. I recommend opting out of Best AI in Education unless he wants the extra chance; it is his call and costs nothing to keep, so it is a judgment about risk, not a rule. (c) Do NOT claim "works on low-cost devices": the home page HTML is 1.78 MB raw (179 KB gzipped, 1.58 MB of it embedded script data) measured today; I have not tested a low-end phone.
Why: Impact "in its category" and Design "including for different learners".

## 3 edits to the home page (fair-notice.vercel.app) — for a later job; not done here
Checked against production fetched today (FN_DATA live, numbers 195 / 803, 966 districts). The branch feat/final-polish may be ahead of production; re-read before applying.

**A. Impact (25) + Presentation (15) — one sentence about the student, under the H1.**
The H1 is the question "Can every California parent read the notice of their rights?" and the next line explains the check. Add: "Often a child ends up translating it for the family." (only if the Tse sentence is kept on /method with its source; otherwise write "A student may be the one who has to explain it.", which needs no study). Today the page never says what happens to a student, only to a "parent".

**B. Technical Execution (25) — make "Can't tell 533 (66%)" read as a design choice, with the accuracy result next to it.**
Right now the largest bar is "Can't tell" with reasons (223 no notice found, 139 blocked, 62 no school year) but the page text has no mention of "How sure" or the blind tests (checked: the strings "How sure" and "1,000" do not appear on the production home). The Dec 17 blind re-score and the 1,000-document re-check (commit 2a05b45 puts it on /method) are the evidence that the 24% / 9% answers can be trusted. Add one line under the three-bar chart: "I check myself: Found was right in the blind tests; 'Not found online' is wrong about 1 in 3, so it only means my tool did not find it. See How sure I am." Link to the existing /method section. Use only numbers that come from rigor.json / the manifest, not typed by hand.

**C. Design (15) — keep the page light and say it.**
Production home is 1.78 MB raw (179 KB gzipped); about 1.58 MB is script payload and the 966-district list. It is fine on a laptop. For "Materials that work on low-cost devices" and "easy for different learners", a small change that does not alter the look: collapse the county list so the district names are not all in the first render, or at least keep the "Skip the map and go to the county list" link (already there). If there is no time, change nothing and do not claim low-cost-device support anywhere.

## Things I'd flag to the planner
- Two judge titles in the Dec 12 list (Kobi Tioro / Mozilla, Harshita Tanksali / NLC) could not be confirmed from the web today. If a judge's real field differs, the one-liners above are wrong for that judge only.
- Ryze rules say a project must be "new" and started Dec 10–17; DEVPOST.md states "first commit is from Dec 12". Not rechecked here.
- Deadline is Dec 18 11:45 PM PT per ryzeapp.org (older notes said Dec 17). docs/DEVPOST.md already says "extended".
- Hack4Service judges (Anshul Sharma, Zubair Zafar) are out of scope for this job and unchanged (docs/JUDGES.md). Its deadline is today 2 PM PT, already passed at the time of this file unless submitted.

## Sources
- https://ryzeapp.org/hackathon (live, today): tracks, prizes, organizers, partners, "judges announced soon".
- https://ryzehacks.devpost.com/ and /rules via docs/RULES.md and docs/JUDGES.md (read Dec 12; curl is now blocked by Cloudflare).
- https://fair-notice.vercel.app/ (live production, fetched today) for the home page facts.
- Web searches for individual judges returned nothing usable (no source to cite).
