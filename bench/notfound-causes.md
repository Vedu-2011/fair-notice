# Why "Not found online" was wrong — causes (Dec 17, 2026)

Traced from the saved crawl data (candidates/, docs_cache/, out-honor/) and the cached raw HTML for the
10 wrong "Not found online" verdicts in the fresh blind test (F-ids) and the 5 still-wrong ones in the old test (P-ids).

| Cause | Districts | Fix |
|---|---|---|
| A. A Spanish notice title was not in the link filter ("Derechos y Responsabilidades…", "Parent Notifications", "First Day Packet") | F13 Anaheim, P70 Oak Grove | add the phrases to `keywords.NOTICE` |
| B. Broken link `href="http://%20https//online.flippingbook…"` kept as a dead URL | F42 Denair | repair the href when the crawler reads links |
| C. Spanish handbook opened and read, but marked "no notice inside" because the notice-heading test only knew English | F58 Meridian, F70 Cinnabar | Spanish heading phrases in `STRONG_NOTICE` |
| D. One bilingual file (English + Spanish) was exported as English only | F50 Ravenswood, F52 Auburn, P48 Jurupa | export one extra row per extra language with a real share of the text |
| E. The page that links the Spanish file was never visited (page cap hit, or a school-site link) | F25 Piner-Olivet, F62 LACOE | cannot be fixed by a rule; the new gate says "Can't tell" when the page cap was hit |
| F. Link text lost the language: "(Spanish)" sits after the link; or a Google Doc `?tab=` link collapsed into the English link | F78 Middletown, F33 Windsor | keep a trailing "(Spanish)"; keep the `tab=` part of Docs links |
| G. Google Drive files blocked by robots.txt, so their language was never read | F13, F78, P71 Fremont | none (robots is honored); gate says "Can't tell" |
| H. Notice page with almost no text (heading only, or an embedded viewer) | F12 Union Elementary, F76 Salinas City | gate says "Can't tell" |
| I. Arabic-script language mix-up (the detector says Urdu for Arabic and Farsi) | P24 Grossmont (Arabic), P17 Yuba City (Farsi: the Farsi notice is a Drive link never opened) | an Arabic/Farsi/Urdu mix-up is never a Found or a Not found: "Can't tell" |

Not part of this job: F44 Potter Valley was a wrong *Found* (an insurance letter read as the notice).
