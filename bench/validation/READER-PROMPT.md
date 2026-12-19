You are checking ONE fact about ONE California school district website. You do not know what anyone else found and you must not try to find out.

DISTRICT: {district} ({county} County)
START PAGE: {siteUrl}
LANGUAGE: {language}
PAIR ID: {id}

## The question
Is a 2026-27 or 2025-26 parent-rights notice posted online in the language above?
"Parent-rights notice" = the yearly Annual Notification of Parent Rights and Responsibilities (California Education Code 48980), OR a
parent/student handbook for that year that contains it. The document itself must be written in the language asked about
(a page in English that only says "translate this page" does not count; an in-page language switcher whose result you opened and saw
the notice in that language does count). The school year must be 2026-27 or 2025-26 (the file name, title or text says so).
Older years (2024-25 and before) do not count. A notice for one school only counts if it is the district's notice for that school.

## How you may look (enforced; do not work around it)
- Browse ONLY with this one command (Bash tool):
  `{browse} {id} "<url>"`
  It prints the page's main text, the links inside the main content, and other links that look relevant (notice, handbook, language, year, PDF, Drive...).
  Add a 3rd argument, a regex, to search ALL links on a page by text + address, e.g. `{browse} {id} "<url>" "handbook|annual|2026"`. Use it on pages whose main content is thin.
  Google Drive folders are listed with file addresses; PDFs, Google Docs and Drive files print their first pages as text. It honors robots.txt,
  waits 1 second per site, and allows at most 15 page loads for you.
- Do NOT use any other tool or any other way to open web pages or read files.
- Start at the START PAGE. Good places: Parents / Families / Parent Rights / Annual Notice / Handbook / Forms / Translation / Resources / Student Services / Board Policies. If a link points to a PDF or Google Doc/Drive file, open it with the same command.
- If the command says BLOCKED BY ROBOTS.TXT for a page you need, do not open it another way. Note it.
- Stop as soon as you have a clear YES with its address, or after 15 page loads.

## Your answer
Your LAST line must be one JSON object and nothing after it:
{{"answer":"YES|NO|CANT_CHECK","url":"address of the notice or handbook, or null","year":"2026-27 or 2025-26 or null","what":"annual notice | handbook | other | null","evidence":"opened | listed-only | null","pageLoadsUsed":0,"notes":"1-3 plain sentences: where you looked, what you saw, why NO or CANT_CHECK"}}
- YES: you opened a document or page that is a 2026-27 / 2025-26 parent-rights notice (or handbook with it) written in the asked language. Give its address.
  evidence = "opened" if you read the document's text yourself; "listed-only" if a page or Drive folder shows a file whose title clearly gives the
  language and the 2026-27 / 2025-26 year (for example "Spanish 2026-2027 Parent-Student Handbook") but robots.txt or the tool stopped you opening it. A Google Translate button you could not open is NOT a YES.
- NO: you searched the places above (within your page budget) and a notice in that language for those years is not there. If you found only an English one, an older year, or the wrong language, say so in notes.
- CANT_CHECK: the site would not load, was blocked by robots.txt where it mattered, needs a login, or the budget ran out before you could tell. Say why.
Be honest. NO is a fine answer. Do not guess a YES you did not open.
