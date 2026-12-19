# Ask for it — "Ask the district for this notice" (fn7, job 620, Sat Dec 19, 2026)

Live-site upgrade to Fair Notice. NOT part of the closed Ryze Hacks / Hack4Service entries. Branch `lane-fn7-letter` (off `next`). Not merged.

## What it is
On a district page, every language card whose verdict is **Not found online** or **Can't tell** gets a button: **Ask the district for this notice**
(Spanish page: **Pedir este aviso al distrito**). It opens a short form (parent name optional, school optional) and drafts a polite letter asking the district
for this year's Annual Notification of Parent Rights (EC 48980) in that language. Cards that are **Found** get no button.

- The letter shows in the parent's language and in English, side by side (stacked on a phone). Spanish, Chinese (Simplified) and Vietnamese so far.
  Other languages get the English letter only, with a note and a link to the older request box (which has more languages).
- Buttons: **Copy the letters**, **Print the letters** (prints only the two letters), **Open in email**, **Close**.
- **Nothing is sent and nothing is saved.** The letter is built in the browser. No request leaves the page, no cookie, no local or session storage (tested).
- **Open in email** opens `mailto:?subject=…&body=…` with an EMPTY To line and the ENGLISH letter as the body (both letters make a 4–6 KB link, and older Outlook cuts mailto links near 2,000 characters; the English letter alone is about 2 KB, tested under 2,300). To send the letter in the parent's language, use **Copy**; the panel says so. No district email in our data has a source URL, so none is used.
  The panel says so, and shows "Find your district office": the district's own website (only when our crawl has a `page-checked` evidence URL for it) and the
  CDE School Directory link.

## Why
A parent who sees "Not found online" or "Can't tell" has no next step. The letter is the next step, and it asks; it does not accuse. A district may have sent the
notice another way, so the letter says "if you have already sent one, please send me another copy or tell me where to find it."
(Winner playbook row 1.2: ask for it.)

## What the letter says, and where each line comes from
Wording is plain and polite. Never says "illegal", "noncompliant" or "violates" (unit test checks all four languages).

| Part of the letter | Source |
|---|---|
| Asks for the Annual Notification of Parent Rights, "California Education Code section 48980" | docs/SOURCES.md item 3. 48980 is the notice itself; it has no translation duty, and the letter does not say it does. |
| "According to California Department of Education data for {year}, one or more schools in the district have 15 percent or more students who speak {language}" | Our own data (manifest `languageDataYear`). Left out when the year is unknown. |
| EC 48985(a): paraphrase using its exact phrases ("15 percent or more of the pupils enrolled in a public school", "single primary language other than English", "all notices, reports, statements, or records sent to the parent or guardian", "written in the primary language") | docs/SOURCES.md item 1; text in `lib/content/law.ts` (`EC_48985.a`). A unit test checks every quoted phrase is inside that text. |
| 5 CCR 11316, introduced as "the same rule … for English learner notices" (scope per SOURCES.md item 2), then quoted word for word: "All notices and other communications to parents required or permitted by these regulations must be provided in English and in the parents' primary language to the extent required under Education Code section 48985." | docs/SOURCES.md item 2 (law.cornell.edu). Quoted in English; in es/zh/vi it follows "(traducción)", "（中文译文）" or "(bản dịch)". Spanish uses `LAW_ES.ccr11316.text`. |
| Screen-reader line ("a tagged PDF or a web page") | A request, not a legal claim. |

SCOPE (from SOURCES.md item 2): 11316 is quoted only as the same rule for English-learner notices and points back to 48985. The letter never says 11316 by
itself requires the 48980 notice. (The older request box still names both; see open questions.)

## Honest label on the translations
The English is mine. The Spanish, Chinese and Vietnamese were machine-translated by an AI model, and the panel says so:
"Machine translation. … a second AI read it back in English to check the meaning. No person who speaks this language has read it. If something looks wrong,
send the English one."

Back-translation check (like fn8's): each foreign letter was shown on its own, with no English, to a fresh AI reader who wrote it back in English. Three rounds
(3 readers each; round 3 was after the 11316 lead-in was reworded, see Review). Meaning came back intact in es, zh and vi, with a polite tone, nothing accusing. Changes made after round 1: es "estudiantes"→"alumnos",
"Hola"→"Buenos días", "se la agradecería mucho", "(traducción)" before the quote; zh "（中文译文）"; vi "nếu học khu đã gửi", "(bản dịch)", screen-reader
sentence reworded, duplicate "thank you" removed. Left as minor style notes: vi "bản tuyên bố" for "statements", vi name for the Code of Regulations, vi "xác nhận được" and
zh "无法确认" a bit stiff, es "uno/una" agreement. The letters the readers saw are in `docs/ask-for-it/letters-shown-to-readers-round1|2/`; the current letters
are in `docs/ask-for-it/letters/`. The readers' own written answers were not saved as files (summarized above). The readers are the same AI family as the writer,
so this is NOT an independent check. **A person who speaks each language should read them before anyone relies on them.**

## Review (fresh Sonnet subagent, read-only, on `git diff origin/next...HEAD`) and what I changed
Real findings, fixed: (1) the 11316 quote had no scope, so it read like a second source of the duty — every letter now says it is the same rule for English learner
notices, and a unit test checks that phrase in all four languages; (2) the English-letter heading was tagged `lang="en"` on the Spanish page, so a screen reader would
read Spanish words in an English voice — tag removed, Playwright checks it; (3) the mailto was too long — now English letter only (above); (4) "copy it yourself"
message said "below" but the letters are above; (5) a lone English letter was headed "Same letter in English" — now "The letter" (es "La carta"); (6) heading levels
made one step lower inside the card (h4/h5). Round-3 blind readers (es, zh, vi) all read the 11316 sentence as "the same rule for English learner notices", polite, no accusation.
Not changed: iOS Safari may not fire `afterprint`, so after printing, a later Ctrl+P could print only the letters until the page is reloaded (not testable here);
Cantonese cards would get the Simplified letter (today's data only says "Chinese").

## Files
- `lib/content/ask-letter.ts` — letter builder (pure functions), `mailtoHref`, `cleanField` (strips line breaks and control characters, 120-character cap).
- `components/district/ask-for-it.tsx` — button, form, side-by-side letters, copy/print/email.
- `messages/en|es/district.tsx` — `ask` block (the page text; es has the same keys, tested).
- `components/pages/district-page.tsx` — button on each Not found / Can't tell card (replaces the old "Get the letter" links there; the bottom request box stays).
- `app/globals.css` — print rules: while printing from this panel, only the letters print, one per page.
- Tests: `tests/schema/ask-letter.test.ts` (17 unit: language ID by code, citations, word-for-word quotes, no accusing words, no recipient, field limits),
  `tests/ui/ask-for-it.spec.ts` (16 Playwright: flow, copy, mailto, no network/storage, keyboard, print, Spanish page, axe at 375 and 1440 in en and es, 200% text).
- Screenshots: `docs/ask-for-it/screenshots/`.

## Known limits
- No district email → the To line is empty. The user picks the address.
- The CDE School Directory URL is not script-verified (bot check). The panel says so. See SOURCES.md item 13.
- Chinese letter is Simplified only (the older request box also has Traditional).
- At 200% text size the site header (not this panel) already scrolls sideways at 375px; it did before this feature. The test checks only the new panel.
- The old request box's letters still attribute the 15% rule to both 48985 and 11316 (SOURCES.md scope note says 11316 is not independent). Not touched here.
