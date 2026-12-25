# Link checker (after the blind check)

Every link Fair Notice cites for its 20 "Found" answers and every link the chatbot gives is opened again by a fresh subagent with browse.py.
The lists are mixed and shuffled, and the subagent is told only: district, language, link. It is not told where a link came from.

For each link it says one of:
- RIGHT: it opens, and it is the current (2026-27 or 2025-26) yearly parents' rights notice, or a handbook with it, in that language,
  or it is the district's page that lists that file for that language and year.
- WRONG: it opens, but it is something else, another language, an older year, or another district.
- DEAD: page not found, or it will not load on two tries.
- BLOCKED: robots.txt does not allow it, so nobody looked.
