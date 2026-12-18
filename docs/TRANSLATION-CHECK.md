# Translation check — Spanish site + request letters (fn5, job 520, Thu Dec 17, 2026, ~7–8 PM PT)

Checked on `lane-e` = `next` bd27215 (keys re-checked against `next` 00a5f77 before merging: every fix below still applies; S12 and S14 updated for owed1's new keys), built with `FN_DATA=live` and served on port 3034. Read-only: no app file was changed.
The fixes below are posted for owed1 on BOARD under **FN LANGUAGE FIXES FOR OWED1**.

How it was checked:
- **Spanish site:** I read every key in `messages/es/*` next to `messages/en/*`, then read the rendered live pages
  (`/es`, `/es/languages`, `/es/method`, and district pages 19645680000000 Glendale, 41104130000000 San Mateo COE,
  01751010000000) as a Spanish-speaking parent would. The rendered pages show sentences built from several keys, and
  those problems only appear there.
- **Request letters:** `lib/content/request-letters.ts` has 14 letters: English (the original) plus 13 machine
  translations. Each of the 13 went to its own fresh Sonnet subagent, which saw only the foreign text (no English, no
  files, no tools). It back-translated the letter to English, listed every law reference, and flagged awkward or wrong
  words and any accusing words. I then compared each back-translation with the English letter.
- **Limit (honest):** the back-translators are AI models from the same family that likely wrote the translations, so
  they are not independent of the translator. Their "confidence" is a self-rating. No person who speaks these
  languages has checked them. The site already says that, and it stays true after this check.

---

## 1. Spanish site (/es)

**Overall: PASS with fixes.** It reads as plain, friendly Mexican-American Spanish. It uses *usted* everywhere, the
first person singular like the English page, no English leaks in the UI copy (names of districts, schools and
veraPDF rules stay in English on purpose), and nothing that sounds like "illegal".

**Verdict and status words are consistent.** All pages use exactly: Encontrado · Encontrado (solo el enlace) ·
No encontrado en internet · No se sabe · Todavía no revisado. Reader status: Se puede leer · Se puede leer en parte ·
No se puede leer · No revisado. I found no variant spellings of these words in `messages/es` or on the rendered pages.

### Must fix (meaning)

| # | Key (messages/es) | Now | Replace with | Why |
|---|---|---|---|---|
| S1 | `home.storyOwes` | "…hablan **un solo idioma** que no es el inglés" | "…hablan **un mismo idioma** que no es el inglés" | "un solo idioma" reads as "speak only one language" (monolingual). English means "the same one language". The request letter already says "un mismo idioma". |
| S2 | `home.intro` (the new `home.map.intro` already says "un mismo idioma", so the home page currently says both) | "Cuando el {pct}% de los estudiantes de una escuela hablan **un solo idioma** que no es el inglés…" | "Cuando el {pct}% **o más** de los estudiantes de una escuela hablan **un mismo idioma** que no es el inglés…" | Same "un solo" problem. It is also missing "o más", which every other page has. (English `home.intro` also lacks "or more", so fix both: "When {pct}% or more of a school's students…") |
| S3 | `district.aiDependent.lead`, `method.lead`, `method.ai.rows` (last row), `method.ai.checked`, `method.ai.body`, `method.ai.labeled`, `method.ai.noneLabeled`, `NOTE_ES` in method.tsx | "etiqueta(s) de IA" / "etiqueta sugerida por la IA" | "**clasificación de la IA**" / "clasificación sugerida por la IA" (plural: "clasificaciones") | In Spanish, **etiquetas** already means PDF *tags* on the same pages ("No tiene etiquetas", "PDF etiquetado"). English has two words (label / tag); Spanish uses one, so "Esta respuesta depende de una etiqueta de IA" reads as if it were about PDF tags. Keep "etiquetas" for PDF tags only. |
| S4 | `district.card.requiredBecause` | "Es requerido porque 1 escuela está / 20 escuelas están en el 15 % o más" | "Se exige porque 1 escuela llega / 20 escuelas llegan al 15 % o más" | "Es requerido" is an anglicism, and "estar en el 15 %" is not how anyone says it. Matches `noneRequired` ("llegó al"). |
| S5 | `district.request.missingLead` + list join (rendered) | "Todavía no hay una versión lista en lenguas de Filipinas, turco ." | Join the list with "ni": "Todavía no hay una versión lista en lenguas de Filipinas ni en turco." | The comma list reads as unfinished. (A space before the period is a rendering artifact of my text dump, not the page.) |

### Should fix (awkward or stiff)

| # | Key | Now | Replace with |
|---|---|---|---|
| S6 | `district.files.status.robots` | "No lo abrí: el sitio web pidió que las herramientas automáticas no descargaran este archivo, así que no lo hice." | "No lo abrí: el sitio web pidió que las herramientas automáticas no descargaran este archivo." (drop the repeat) |
| S7 | `district.files.status.noTags` | "…así que un lector de pantalla tiene que adivinar el orden de lectura." | "…así que un lector de pantalla tiene que adivinar en qué orden leerlo." (no repeat of "orden de lectura"; same as `home.storyEnglishOnly`) |
| S8 | `method.accuracy.intro` | "…antes de revisar cualquiera de **ellos**." | "…antes de revisar cualquiera de **ellas**." (combinaciones is feminine) |
| S9 | `method.accuracy.noPairs` | "sin pares" | "sin combinaciones" |
| S10 | `languages.countyCaption`, `languages.colPairs` | "Parejas de idioma en cada condado…", "Parejas de distrito e idioma" | "Combinaciones de distrito e idioma en cada condado, y lo que encontré", "Combinaciones de distrito e idioma". The same page already says "combinaciones" in `pair` and `countyIntro`. "Parejas" sounds like couples. |
| S11 | `words.kind["uniform-complaint"]` | "aviso de procedimientos de quejas" | "aviso de procedimientos uniformes de quejas" (the name CDE uses in Spanish for UCP) |
| S12 | `district.request.intro`, `.pickerLabel`, `.copy`, `cantTell.next` (rendered) | Mixed: "Ver la carta" / "Obtener una carta…" (new on next 00a5f77) next to "solicitud" ("Copiar la solicitud", "Idioma de la solicitud") | Pick one word. next 00a5f77 moved the buttons to **carta**, so change the rest to match: "Copiar la carta", "Idioma de la carta", "Aquí hay una carta corta…", "La carta de abajo está lista para copiar." |
| S14 | `method.accuracy.chart.rescore`, `.chart.title` (new on next 00a5f77) | "Los mismos pares, tras los arreglos"; title `Cuando dije "${verdict}"…` | "Las mismas combinaciones, tras los arreglos"; «${verdict}» |
| S13 | `district.pdfChecks.yes` / `.no` + check labels (rendered "✓ Sí: Tiene texto…") | Capital letter after the colon | Lower-case the four check labels when they follow "Sí: " / "No: " ("Sí: tiene texto de verdad…"), or use "Sí —". Spanish does not capitalize after a colon in the middle of a line. |

### Nice to have (style)

- **Quote marks are mixed:** «No se sabe» (home, method AI table, district), "Encontrado" (home `countedPerDistrict`),
  &quot;…&quot; (languages, method). Pick one style. «» is standard in Spanish and already used most in the UI.
  Keys with straight quotes: `home.countedPerDistrict`, `languages.barNote`, `languages.closing`,
  `method.accuracy.cantTellBody`, `.closing`, `method.math.step2`, `method.find.robotsBody`, `method.reading.p2`,
  `method.limits.notFound`, `.blocked`, `district.hearIt.pictures.heard`.
- **Percent spacing is mixed** on rendered district pages: "15 %" (from the number formatter) next to "60.8%" (from the
  data string). Either is fine in US Spanish. One style looks cleaner.
- `method.accuracy.found` / `.notFound` / `.rescore` / `.fresh`: "Encontrado acertó en 32 de 32" reads more clearly with
  the verdict quoted: "«Encontrado» acertó en 32 de 32".
- `words.verdict["Can't tell"]` "No se sabe" is correct and short. Keep it. Changing it now would touch tests, the
  video and screenshots. "No se puede saber" is closer to "can't tell", but that is not worth the churn.

### Checked and fine
Law quotes on /es/method (unofficial translation of EC 48985(a) and (c) and 5 CCR 11316 match the English text shown next
to them) · `common.*` · search hints · `home.storyCaveat` · `whyItMatters` · `cantTell.*` reasons · `hearIt.*` ·
`meaning.*` definitions · `method.math.*` ("un solo idioma principal" there is a faithful quote of the law's "a single
primary language", so keep it) · `method.design.*` ("palomita" is right for California readers) · footer translation note.

---

## 2. Request letters (14 languages)

`lib/content/request-letters.ts` = English + 13 translations: es, vi, zh-Hans, zh-Hant, tl, ko, ar, pa, ru, hmn, hy, fa, uk.
(The job said "14 languages", which counts English. There is **no Khmer letter**. See coverage below.)

**Overall: all 13 PASS on meaning.** Every back-translation came back as the same request: send this year's Annual
Notification of Parent Rights (EC 48980), in my family's language, in a format my screen reader can read (tagged PDF
or web page), because of EC 48985 and 5 CCR 11316 and the 15% rule. All 13 kept the right law numbers
(48980, 48985, title 5 § 11316) and the right number (15 percent). **None** uses "illegal", "violates",
"noncompliant" or a threat. They are all polite requests.

Confidence = the back-translator's self-rating plus mine. **Medium means: do not trust it without a native speaker.**

| Lang | Result | Fixes (exact text in `request-letters.ts`) | Confidence |
|---|---|---|---|
| es Spanish | PASS | Optional: "dicen que" → "establecen que" (sounds more like a law); "un PDF etiquetado" → "un PDF etiquetado (accesible)". "Hola:" is fine but casual. | High |
| vi Vietnamese | PASS | Optional: title in Title Case "Thông Báo Hằng Năm về Quyền của Phụ Huynh" → sentence case "Thông báo hằng năm về quyền của phụ huynh". Citation order "điều 11316, tiêu đề 5 của Bộ Quy Định California" → "Tiêu đề 5, điều 11316 của Bộ Quy định California (California Code of Regulations)". | Medium-high |
| zh-Hans Chinese (Simplified) | PASS | "加州教育法" → "加州教育法典" (Code, not "law"); "加州法规第5编" → "《加州法规汇编》第5编"; "寄给我" (sounds like postal mail) → "发给我". | High |
| zh-Hant Chinese (Traditional) | PASS | "加州教育法" → "加州教育法典"; "加州法規" → "加州法規彙編"; "寄給我" → "提供給我". Vocabulary is Taiwan-style; Cantonese-speaking (Hong Kong) parents will read it fine, but it is not written Cantonese. | Medium-high |
| tl Tagalog | PASS | Subject "sa anyong madaling gamitin" came back as "easy-to-use", not "accessible". → "sa format na mababasa ng screen reader". | Medium-high |
| ko Korean | PASS | Optional: "캘리포니아 규정집" → "캘리포니아주 규정집". | High |
| ar Arabic | PASS | "لوائح كاليفورنيا" → "مدونة لوائح كاليفورنيا" (Code of Regulations, not just "regulations"). Optional: "الوالدين" → "أولياء الأمور" (the usual school word for parents/guardians). | High |
| pa Punjabi | PASS | Greeting "ਸਤ ਸ੍ਰੀ ਅਕਾਲ ਜੀ" is a Sikh greeting; neutral option "ਸਤਿਕਾਰਯੋਗ ਜੀ,". If kept, the standard spelling is "ਸਤਿ ਸ੍ਰੀ ਅਕਾਲ". "ਜਿਸਨੂੰ" → "ਜਿਸ ਨੂੰ". Letter is Gurmukhi only, so Shahmukhi (Pakistani Punjabi) readers are not covered. | Medium |
| ru Russian | PASS | "программа экранного доступа" → "программа чтения с экрана" (the usual term); "Свода правил Калифорнии" (sounds like a technical standard) → "Свода нормативных актов Калифорнии (California Code of Regulations)". | High |
| hmn Hmong | PASS | Written in White Hmong (Hmong Daw); Green Hmong (Mong Leng) readers may find words different. "tag" and "screen reader" left as English loanwords, which is normal for Hmong. Optional: "ib nplooj web" → "ib nplooj ntawv web". **Needs a native reviewer before anyone relies on it.** | Medium |
| hy Armenian | PASS | Title 5 is written "5-րդ բաժին" ("section 5"), so the citation is unclear. Safest fix: add the English in brackets "(California Code of Regulations, title 5, section 11316)". The letter is **Eastern** Armenian; the districts that owe Armenian (Glendale Unified, Burbank Unified, LAUSD) have many **Western** Armenian families. **Needs a native reviewer.** | Medium |
| fa Farsi | PASS, 1 fix | **Small meaning slip:** "به یک زبان غیر از انگلیسی" came back as "*a* language other than English", which drops "the same one". → "به یک زبان مشترک غیر از انگلیسی". Also "مقررات کالیفرنیا" → "مجموعه مقررات کالیفرنیا". | High |
| uk Ukrainian | PASS | "в школі округу {district}" (округ can mean county) → "в школі шкільного округу {district}". | High |

### Points for all 14 letters (English included) — planner decision, not a translation bug
1. **5 CCR 11316 is cited a little too strongly.** The letter says "EC 48985 **and** 5 CCR 11316 say that when 15
   percent or more…". 11316 covers notices *under the English-learner regulations* and points back to 48985 ("to
   the extent required under EC 48985"). The 15% rule itself is in 48985. Safe options: cite only 48985 in that
   sentence, or change the end to "(see also title 5, section 11316)". Either change has to be made in all 14
   letters. I did not change anything. Question in NEEDS-VEDHANTH.
2. "Tagged PDF" is jargon in every language, the same as in English. Fine for a letter the parent's screen-reader
   user may forward to IT, but "a PDF a screen reader can read" is plainer.

### Coverage gap — districts that owe a language with no letter (live findings.json)
28 of 803 required district-language pairs have no letter. The district page then says "Todavía no hay una versión lista
en …" / "No version ready in … yet" and offers the English letter with a blank to fill in, which is honest.

| Language (CDE name) | Pairs | Note |
|---|---|---|
| Pashto | 5 | |
| Mixteco | 4 | Mostly spoken; a written letter may not help. A phone/oral request note would. |
| Chaldean | 3 | Neo-Aramaic |
| Telugu | 3 | |
| Hebrew, Japanese, Somali | 2 each | |
| **Philippine languages** | 2 | **Bug, easy fix.** See below. |
| Mayan languages, Hindi, French, Khmer, Turkish | 1 each | Khmer was named in the job, but no Khmer letter exists. |

**Bug (one-word fix, owed1's file):** `lib/content/request-letters.ts:125` tl `matches: ["tagalog", "filipino", "pilipino"]`
does not match CDE's name **"Philippine languages"** (San Mateo County Office of Education 41104130000000 and
Jefferson Union High 41689240000000). Rendered page today: "Todavía no hay una versión lista en lenguas de Filipinas,
turco". Fix: add `"philippine"` → `matches: ["tagalog", "filipino", "pilipino", "philippine"]`. CDE's "Philippine
languages" group is mostly Tagalog/Filipino, so offering the Tagalog letter is right. `letterLangFor` and `lettersFor`
both lowercase the name before matching, so this one word fixes both.

---

## 3. What still needs a person
- A native speaker for **Hmong** and **Armenian** (Western vs Eastern) before the site says those letters are ready
  to send. The district page already says "Machine-translated … No person has checked the wording" on every translated letter, so this is honest today.
- Optional: one bilingual parent to read `/es` once. My check above is careful, but it is a model's reading.
