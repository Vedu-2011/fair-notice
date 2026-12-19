# Parent guide in more languages: translation record (fn8 job 600, Dec 19, 2026)

Pages: `/parents` (English original), `/zh` (Chinese, Simplified), `/vi` (Vietnamese), `/hy` (Armenian). Spanish at `/es` is the older, separate site and is not part of this record.
Text lives in `lib/content/parent-guides.ts`. Numbers on each page are filled in at build time from `public-data` (never typed by hand).

## Which languages, and why Armenian
The job said: Chinese (Simplified), Vietnamese, "and the next largest language by EL count from the threshold data".
"Threshold data" = `public-data/live/language-needs.json`: the schools where one language reaches 15 percent, English learners (EL) counted at those schools only.

| Rank | Language | EL at 15% schools |
|---|---|---|
| 1 | Spanish (already at /es) | 665,478 |
| 2 | Chinese | 13,531 |
| 3 | Vietnamese | 5,652 |
| 4 | **Armenian** | **5,093** |
| 5 | Farsi | 2,206 |

I took the job's words literally, so the third new language is **Armenian**.
Another reading is possible. Counting every English learner statewide (CDE file `elsch25`, 925,907 EL in all), Persian/Farsi is 16,202 and Armenian is 7,564, so Farsi would be next after Vietnamese. Farsi also reads right to left, which this build does not handle. Question for Vedhanth/planner: swap in Farsi? (Written into NEEDS-VEDHANTH.md.) Adding a language means one more entry in `GUIDES`; the request letters already exist in Farsi.

## Method (per language)
1. **AI draft.** I wrote the page in the target language from the English original (`GUIDE_EN`), reusing the wording of the existing request letters where they overlap.
2. **Blind back-translation.** A fresh Sonnet 5.5 subagent saw only the foreign-language text (no English original, no hints) and translated it into English, and listed anything it found unclear or risky.
3. **Meaning diff.** I compared each back-translation with the English, sentence by sentence, looking for added, dropped or shifted claims (especially anything that sounds like an accusation, or any number or law reference).
4. **Fix, then repeat** once on the fixed text.
Evidence is saved: `docs/translations-r2/en-source.json`, `round1/` (first draft, its back-translation, flags) and `round2/` (final text back-translations).

## Round 1: findings and what I did
| Finding | Languages | Action |
|---|---|---|
| Parents were sent to a search page that is English and Spanish only, with no help offered | all | Added: "If you need help with the search, ask someone you trust, or go straight to Who to ask." |
| "Can't tell" came back as "decide/judge", which sounds like a verdict | all | Reworded to "I could not work out the answer"; the numbers line matches |
| Armenian "enrollment" came back as "admission" | hy | Changed to "students registered, by school" wording |
| Vietnamese numbers sentence was clumsy | vi | Rephrased |
| "Điều" came back as "Article", not "Section" | vi | Left. It is the standard Vietnamese word for a numbered article of a code |
| Mixed "I" voice | all | Left on purpose: one person built this |
| Chinese note: "Chinese" is the written language, but schools count by Mandarin, Cantonese etc. | zh | Added the English note and kept it in the zh text |
| The CDE line gives no contact path | all | Left on purpose. I have no verified source for a CDE contact route, so I do not invent one |

## Round 2 (final text): result
All three back-translations kept the meaning of every section: the 15 percent rule, EL and fluent students both counting, the 48985 and 48980 references, the August 1 line, the three answers, the "not the only way to send notices" lines, the request letters, and the numbers sentence. Self-rated confidence of each blind reader: 4 out of 5.

Remaining flags, and what I did:
| Finding | Languages | Action |
|---|---|---|
| Armenian "խնդրագիր" read as "petition", which sounds like a protest | hy | **Fixed**: now "խնդրանքի կարճ նամակ" (a short request letter) |
| "fluent students" came back as "fluent in English", losing "have become" | vi, hy | Left. The meaning for a parent is the same; the English says "have become fluent" and the CDE term is the same group |
| "Who to ask" came back as "Who can be asked" / "Whom to ask" | zh, vi | Left. Fine wording |
| "Not found online" explanation states "I found the district's English notice" | all | Left. This is how the site's own verdict is defined (`/method`) |
| "trust the English guide" may not help a parent who cannot read English | all | Left. It is the honest instruction. The pages also say to ask the school |
| Double negative "does not mean the district did not comply" (zh) | zh | Left. It is the non-accusing wording we want |

## Honest limits
- **No person who speaks these languages has checked these pages.** The back-translators are AI of the same model family as the writer, so they are not an independent check. A shared mistake could pass both ways. Every page says this in its banner.
- Chinese is **Simplified only**. The request letters exist in Simplified and Traditional.
- law[3] ("CDE tells each district by August 1 which schools and languages need translated notices; CDE also checks whether districts follow the rule") rests on Education Code 48985 (b) and (c). I read the text on a secondary legal-text site (california.public.law), not leginfo.legislature.ca.gov. Treat as to-verify.
- The 15 percent counts both English learners and fluent students; source is State Auditor report 2005-137 (see `docs/SOURCES.md`).
- The three verdict words (Found / Not found online / Can't tell) and "Each required language, in detail" stay in English on purpose, so they match what a parent sees on the site.
- Spanish (`/es`) was not re-checked in this job.

## Numbers on the pages (data year 2025-26, live set, checked 2026-12-12 to 2026-12-18)
| Language | Schools | Districts | Found | Not found online | Can't tell |
|---|---|---|---|---|---|
| Chinese | 211 | 45 | 8 | 3 | 34 |
| Vietnamese | 99 | 16 | 7 | 0 | 9 |
| Armenian | 42 | 3 | 2 | 0 | 1 |

Each page reads these from `languageTables()` (`lib/data/guide-stats.ts`). `tests/schema/parent-guides.test.ts` recounts the schools and districts straight from `language-needs.json` and checks the counts add up.

## Independent review (fresh Sonnet reader, diff only) and what I did
Fixed: made-up sample numbers could show on the guide pages when the build is not on live data (now hidden); English words inside translations now carry `lang="en"` (WCAG 3.1.2); a test now fails if any district was not checked, because the sentence says "I looked at those districts".
Left, and why:
- The Vietnamese page may use a system font for some stacked-accent letters (the body font has no Vietnamese subset). Not seen as broken in the screenshots, not tested on other devices.
- law[3] and ask[2] (CDE monitors districts) rest on EC 48985(b), read via a secondary site. The "fluent students count" rule comes from the State Auditor report 2005-137, which the page's source line does not name. Both are listed in the handoff for the planner.
- No link from the home page or footer to the guides yet; and `/es` is not in the guides' hreflang group. The planner decides where to link.
- One-day check dates would read "between X and X". Live data spans Dec 12 to 18, so it does not show today.
