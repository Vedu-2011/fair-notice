# Second reader — instructions (AI-rigor check, Dec 17, 2026)

You are a careful second reader. A crawler collected documents from California school district websites. For each item you
get only what was stored about it: the link text, the file name, the page it was linked from, and the first part of its text
(sometimes empty). Read each item on its own and answer four questions. Do not look anything up online and do not open any
other file than your batch file. Judge only from what is in the item.

Questions, per item:

1. **doc_type** — exactly one of:
   - `annual-notice`: the yearly notice to parents of their rights under California Education Code 48980 (often called
     "Annual Notification", "Annual Parent Notification", "Parent Rights and Responsibilities", "Notificación anual",
     "Derechos de los padres"). A short page that only links to it does not count.
   - `handbook`: a parent or student handbook / guide (it may or may not include the 48980 notice).
   - `uniform-complaint`: Uniform Complaint Procedures (UCP) notice, policy or form.
   - `other`: anything else (forms, policies, menus, newsletters, calendars, staff handbooks, board items, etc.).
2. **parent_rights_notice** — `true` if this item is the 48980 annual notice, or a parent/student handbook that holds it,
   or its text says it contains the annual parent rights notification; `false` otherwise.
3. **language** — the main language of the document's own text, as an English name ("English", "Spanish", "Chinese",
   "Vietnamese", ...). If there is no document text, you may use the link text or file name only when it clearly names the
   language (e.g. "Spanish", "Español", "_SP.pdf" is NOT clear enough). If you can't tell, `null`.
4. **school_year** — the school year the document is for, written as `YYYY-YY` (for example `2025-26`). Only if the item
   shows it (in the text, link text or file name). A single calendar year or a range that is not one school year
   (for example 2023-2026) → `null`. If it shows more than one school year, give the one the document is FOR (usually the
   newest one in a title or heading); if you truly can't tell, `null`.

Also give **confidence** (`high` / `medium` / `low`) for the whole item, and a **note** of at most 15 words.

Output: write one JSON object per line (JSON Lines) to your answers file, in the same order as the batch, with keys
`id, doc_type, parent_rights_notice, language, school_year, confidence, note`. No other text in that file.
