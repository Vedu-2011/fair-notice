# Fair Notice — rules for EVERY builder job (planner, Sat Dec 12, 2026, 4:20 PM PT) — CLAUDE CODE ONLY
Read ~/Hackathons/CLAUDE.md (incl. rule 11), this file, Hack4Service/docs/FAIR-NOTICE-PLAN.md and
Hack4Service/_research/district-evidence.md first. Where they differ, THIS FILE WINS.

What it is: California Education Code 48985 says when 15% or more of a school's K-12 students speak one language other than
English, notices to parents must also be sent in that language. Fair Notice works out, from CDE's own files, which schools/districts
owe which languages, then checks whether each district's Annual Notification of Parent Rights (EC 48980) is posted online in
each required language, and whether each posted PDF can be read by a screen reader. Entered in Ryze Hacks (due Thu Dec 17
11:45 PM PT; impact on students, AI use, Accessible Education track) and Hack4Service AccessHack (due Fri Dec 18 2 PM PT;
accessibility + inclusive design).

1. CODEX IS OFF. Never run `codex`, /codex:review or any Codex plugin. Review = ONE fresh Sonnet subagent (Task tool) given only
   `git diff <base>...HEAD` + the prompt file. Fix real findings; 2nd round only if round 1 found a real bug.
2. $0 paid API. AI labeling (which notice / which language / which year, only for cases code can't settle) is done with headless
   `claude -p --model haiku` (subscription, no API key) and logged per item. Code decides the verdict; AI only proposes.
3. Code decides, AI proposes, a validator proves. Every finding keeps: district, language, URL, year seen, how it was found,
   date checked. Verdicts: Found / Not found online / Can't tell. NEVER "illegal", "noncompliant" or "violates": posting online
   is not the only way to send notices; every page says so.
4. Real data only. District and school names come from CDE files and district websites (public bodies — fine to show).
   No private person's name, email or phone anywhere (staff names on PDFs are not stored). Never invent a number or source.
5. Plain human wording (8th-grade level), no AI-sounding copy. No thin gray hairline borders. "I", never "we", in anything he presents.
6. Accessibility is judged: WCAG 2.2 AA, keyboard-only works, axe 0 serious/critical, prefers-reduced-motion, real headings,
   alt text, 200% zoom, 375px wide. Spanish UI is a stretch goal after the core works.
7. Git: commit + push after EVERY numbered step. PROGRESS line after every step:
   ~/Hackathons/_coord/handoffs/2026-12-1X--fair-notice--<lane>--<job>.PROGRESS.md
8. Never merge to main; integration branch is `next`. Never Vercel production. Never pkill/killall/pattern kills; stop servers by port.
   Never touch other hackathons' folders or lanes tab1–tab6.
9. If a step fails after two honest tries: write what you tried on BOARD + PROGRESS, take the safest undoable choice, move on.
   A job never waits for a person or for another job.
10. Handoff at the end: ~/Hackathons/_coord/handoffs/2026-12-1X-HHMM--fair-notice--<lane>--<job>.md with honest PASS/FAIL/NOT RUN.
Schedule: build Sat Dec 12 → Tue Dec 15; feature freeze Wed Dec 16 8 PM PT; video + submit Ryze Thu Dec 17 by 6 PM PT;
Hack4Service Fri Dec 18 by 10 AM PT. Lead port 3030, lane b 3031, lane c 3032.
