# Fair Notice — plan (master planner, Sun Dec 6, 2026, 1:50 AM PT). NOT LOCKED: 2 checks left (below).
Stack 1 = Hack4Service AccessHack (Dec 6 9 PM → Fri Dec 18 2 PM PT) + Ryze (Dec 10 → Thu Dec 17 11:45 PM PT) + Syntax
(Dec 13 9 PM → Jan 17 2 PM PT). Code starts Sun Dec 13 9 PM PT (latest start, so it is "built during" all three).
Submit Ryze Dec 17 by 6 PM, Hack4Service Dec 18 by 10 AM; Syntax gets a bigger v2 by Jan 15.
Home folder = Hack4Service; "Ryze Hacks" and "Syntax Hacks" become symlinks to it at lock (old stubs moved to _coord/_to_delete).

## One sentence
California law (EC 48985) says when 15% of a school's students speak one language, every notice to parents must also be
in that language. Fair Notice checks, for every California district, whether the legally required parent notices it posts
online exist in each required language — and whether those PDFs can be read by a screen reader at all.

## Why now (sources in project doc claude/expert-lists-owed-lightson-fairnotice.md)
- State Auditor 2005-137: Spanish 91% vs Mandarin 54% vs Hmong 48% of required notices translated; 46 of 292 schools unaware of the law. No statewide check since.
- 2025: DOJ rescinded its 2002 LEP guidance; ED rescinded the 2015 EL Dear Colleague letter → state law EC 48985 is the clearest rule left.
- 2026 CAA report: Asian-language parents still get poor translations. Kimmons & Smith: 95.5% of K-12 homepages had an accessibility error.
- Look-alikes (Devpost, Dec 6): ~30 "translate my school letter for me" apps (BridgeCare, Bridgeline, Letters I Can't Read,
  PasteClear…). NONE checks whether schools meet the legal duty. Fair Notice = audit at scale (the By the Book shape), not a translator.

## The check (code decides; AI only finds and reads)
1. WHO MUST TRANSLATE: CDE's own 15% list ("Language Groups by School Determined to Meet 15 Percent and Above Translation Need",
   DataQuest, district/school level) — or recompute from CDE downloadable files (EL by language by school + FEP by language
   by school + enrollment; CDE's formula counts EL + FEP, per Fremont USD's posted list). → table: school, district, language.
2. WHICH NOTICE: the Annual Notification of Parent Rights (EC 48980) — every district must send it at the start of the
   year; most post the PDF. Then (stretch) the handbook / uniform complaint notice.
3. FIND: crawl each district site (and its school sites) for the 2025-26/2026-27 annual notice and any translated versions.
   AI (cheap model) only labels: "is this PDF the annual notice? which language? which year?" → language ID by code
   (fastText/cld3) double-checks the AI. Every finding keeps the URL + first page screenshot.
4. DECIDE: for each (district, required language): Found / Not found on the site / Can't tell (site blocked, scanned PDF).
   Wording: "We could not find a <language> version posted online" — never "illegal". Posting online isn't the only way to
   send notices; say so.
5. ACCESSIBILITY (AccessHack fit): every found PDF → veraPDF (PDF/UA) + simple checks (tagged? text layer? language set?
   title?). "A blind parent's screen reader can't read this PDF" = second finding.
6. PROOF: 50-district hand check by the planner/Vedhanth (seeded), the plain-chatbot comparison, "check it yourself in 5 minutes".

## Lanes (hidden runners; new lanes fn1–fn4, ports 3030–3033) — jobs written after lock
fn1 Claude lead (repo, UI: map, district page, school page) · fn2 Claude (method, write-ups, Spanish UI) · fn3 Codex (15% table + crawler)
· fn4 Codex (PDF checks, language ID, bench).

## Checks left before lock (planner)
1. DATA: CDE DataQuest download pages show a Radware CAPTCHA to scripts (tested Dec 6). → NEEDS VEDHANTH (2 min, one time):
   open DataQuest in his browser and download the 2025-26 EL-by-language-by-school file (+ FEP if offered), save to
   ~/Hackathons/_data/fairnotice/raw/. Backup: many districts post their own 15% list (Fremont USD does).
2. HAND CHECK 20 districts (planner, by hand in the browser): is the annual notice posted? in which languages? Early sign:
   Torrance USD's 2025-26 page lists Japanese and Korean as "Coming Soon" (must confirm Torrance schools are on the 15% list for
   those languages before calling it anything).
3. NAME: search "Fair Notice" on Devpost/GitHub before lock.
Experts (after the numbers): Cynthia Curry (NCADEMI), Californians Together, Royce Kimmons; then Sugarman, Affeldt, SEARAC.
