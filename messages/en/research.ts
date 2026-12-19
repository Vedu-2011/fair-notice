// Words for the research page (/research). Numbers are filled in by code from the published files.
// Every sentence that carries a number is a function, so the page can leave it out when the number is missing.

export const research = {
  /** Spanish only: how the translation was made. Empty in English, so nothing renders. */
  translationNote: "",
  title: "Fair Notice for researchers",
  lead: "I am a high school student working alone. I wrote this page so a researcher can see what I measured, how I measured it, how sure I am, and what I could not answer. Everything here can be checked against files you can download.",
  contentsLabel: "On this page",
  contents: {
    question: "The question",
    measured: "How it was measured",
    results: "The results in charts",
    sure: "How sure I am",
    pdf: "Key PDF features",
    experts: "What experts told me",
    limits: "Limits",
    open: "Open questions a study could test",
    elsewhere: "Could this work elsewhere?",
    use: "Use the data",
  },
  madeUp: "This is made-up sample data, so the numbers below are not real results. The real numbers are on the live site.",

  question: {
    heading: "The question",
    body: "California Education Code 48985 says that when 15% or more of a school's students speak one language other than English, the notices the school or district sends to their parents must also be written in that language. Each year districts also owe parents one big notice, the Annual Notification of Parent Rights (Education Code 48980). My question is narrow and checkable: for each school and language that reaches the 15% line, is that district's yearly notice posted on its own website in that language, and can a screen reader read the file?",
    notAsking: "I do not ask whether a district follows the law. Posting online is not the only way to send a notice, so a missing copy is not proof that parents were not told.",
    before: (): string =>
      "Someone has asked a version of this before. In 2006 the State Auditor surveyed schools and found Spanish translations for 91% of the notices that schools answered about, but only 54% for Mandarin and 48% for Hmong. That was a survey about notices that year, not a count of what is posted today.",
    auditorLink: "California State Auditor report 2005-137 (2006)",
  },

  measured: {
    heading: "How it was measured",
    intro: "Code decides every answer. An AI model only proposes labels for the few documents code cannot settle.",
    steps: {
      owe: (year: string, schools: string | null, pairs: string | null): string =>
        `Who owes which language. I use three California Department of Education (CDE) files for the ${year} school year: English learners by school, fluent English proficient students by school, and Census Day enrollment. A language counts for a school when the students who speak it are 15% or more of enrollment, English learners and fluent English proficient students together. ${
          schools && pairs ? `${schools} schools reach the line in at least one language, which is ${pairs} district-and-language pairs.` : ""
        }`.trim(),
      check:
        "Check the math. I compared my counts with the threshold table that Fremont Unified publishes for itself: 20 of 20 schools and languages on its list matched mine exactly.",
      crawl: (from: string, to: string, districts: string | null): string =>
        `Where each district posts. A crawler I wrote reads each district's own website${districts ? ` (${districts} districts)` : ""} between ${from} and ${to}. It follows each site's robots.txt, and it keeps the link, the date I saw it and how I found it for every document.`,
      read: (labeled: string | null, dependent: string | null, pairs: string | null): string =>
        `What each document is. Code reads the text first: language, kind of document, school year. ${
          labeled ? `Where code could not settle it, an AI model (Claude Haiku) proposed a label for ${labeled} documents, and code checked it against the text.` : ""
        } ${
          dependent && pairs ? `${dependent} of ${pairs} answers would come out differently without an AI label, and each of those is marked on its page.` : ""
        }`.replace(/\s+/g, " ").trim(),
      verdict:
        "The verdict. For each district and language: Found (a notice for a current school year is posted), Not found online (I found a current English notice but none in that language), or Can't tell (not enough to say). I never say a district broke the law.",
      pdf: "Can a screen reader read it. For each yearly notice that is a PDF I record whether it is tagged, has real text, names its language and has a title, and I run the veraPDF checker for the PDF/UA-1 standard.",
    },
    sourcesHeading: "Sources",
    sourceYear: (year: string): string => `${year} school year`,
    links: {
      ec48985: "Education Code 48985 (the 15% rule)",
      ec48980: "Education Code 48980 (the yearly notice)",
      ccr11316: "5 CCR 11316 (the same rule for English learner notices)",
      vera: "veraPDF (PDF/UA checker)",
    },
    sourcesNote:
      "The law pages are the official sites; the notes in docs/SOURCES.md say which text I read through a copy and when. CDE's own data page sits behind a bot check, so I downloaded its files by hand in a browser.",
    methodLink: "The full method, step by step",
  },

  sure: {
    heading: "How sure I am",
    intro:
      "I tested my answers against what a person would see on the district's website. The checkers are AI agents, not people, and the samples are drawn on purpose to include many Not found online pairs, so each rate below is for one verdict, not for everything together.",
    cols: { verdict: "Verdict", right: "Right, out of those settled", share: "Share", range: "95% range" },
    ofText: (right: string, of: string): string => `${right} of ${of}`,
    rangeNote: "Ranges are 95% Wilson ranges. A small sample gives a wide range.",
    fresh: (pairs: string): string =>
      `Fresh test, December 17. ${pairs} pairs that my fixes had never seen, drawn before anyone checked them. Two separate AI checkers looked at each district's site without seeing my answer, and a third settled disagreements.`,
    freshFound: (right: string, of: string, pct: string, low: string, high: string): string =>
      `Found: right in ${right} of ${of} pairs the checkers could settle (${pct}%, range ${low}% to ${high}%).`,
    freshNotFound: (right: string, of: string, pct: string, low: string, high: string, wrong: string): string =>
      `Not found online: right in ${right} of ${of} (${pct}%, range ${low}% to ${high}%). That means ${wrong} of them were really posted. I did not find them.`,
    freshSpanish: "Every Not found online pair in this test was Spanish, so it says nothing about the other languages.",
    first: (pairs: string, foundRight: string, foundOf: string, nfRight: string, nfOf: string): string =>
      `First test, December 14, before the crawler fixes. ${pairs} pairs. Found was right in ${foundRight} of ${foundOf}. Not found online was right in ${nfRight} of ${nfOf}. I fixed what I could and then ran the fresh test above, because the first sample was the one I had learned from.`,
    ai: (read: string, langAgree: string, langOf: string, yearAgree: string, yearOf: string, kindAgree: string, kindOf: string): string =>
      `The AI labels. A second AI reader that never saw the first one's answers re-read ${read} labeled documents. It agreed on the language in ${langAgree} of ${langOf} documents where both gave an answer, on the school year in ${yearAgree} of ${yearOf}, and on the kind of document in only ${kindAgree} of ${kindOf}. The kind of document is the weak label.`,
    rigorHeading: "The larger random re-check",
    rigorIntro: (read: string, frame: string): string =>
      `A second AI reader (Claude Sonnet) re-read ${read} documents drawn at random from ${frame} documents that the first AI (Claude Haiku) labeled and that I have a saved copy of. It never saw the first reader's answers and had different instructions. Rare languages got extra weight, so these percentages describe this sample, not every document.`,
    rigorCols: { label: "What was labeled", all: "Same answer, all documents", range: "95% range", kappa: "Kappa", both: "Same answer when both gave one" },
    rigorFields: { language: "Language", schoolYear: "School year", kindOfDocument: "Kind of document", holdsParentRightsNotice: "Holds the parent rights notice" },
    rigorCaption: (read: string): string => `Agreement between the two AI readers on ${read} documents`,
    rigorCell: (agree: string, of: string, pct: string): string => `${agree} of ${of} (${pct}%)`,
    rigorKappa: "Kappa takes out the agreement two readers would reach by luck. Above 0.80 is usually called very strong, 0.61 to 0.80 strong, 0.41 to 0.60 moderate.",
    rigorEnglish: (n: string): string =>
      `Language agreement looks low overall mostly because of one thing: on ${n} documents the first reader said English and the second reader would not say. When both gave a language, they matched almost every time.`,
    rigorText: (langN: string, langFirst: string, langSecond: string, yearN: string, yearFirst: string, yearSecond: string): string =>
      `A plain code check. On ${langN} documents where the text itself names the language, the first reader matched the text ${langFirst}% of the time and the second ${langSecond}%. On ${yearN} documents where the text names a school year, they matched ${yearFirst}% and ${yearSecond}%.`,
    swap: (changed: string, pairs: string, marked: string, dependent: string, foundChanged: string): string =>
      `Swap test. When I put the second reader's labels in place of the first one's and ran everything again, ${changed} of ${pairs} answers changed. ${marked} of those ${changed} were among the ${dependent} that I had already marked as depending on an AI label. ${foundChanged} of the changes involved a Found answer.`,
    validation: {
      heading: "A fresh check of 120 answers",
      intro: (n: string, found: string, nf: string, ct: string): string =>
        `On December 19 I drew ${n} answers at random from the published findings, split by verdict: ${found} Found, ${nf} Not found online (that is every one there is) and ${ct} Can't tell. For each one, a new AI reader (Claude Haiku) that never saw my answer went to the district's site and looked for a 2025-26 or 2026-27 notice in that language. It could only browse through a tool that follows robots.txt and stops after 15 page loads. A script also opened again every file my Found answers point to.`,
      caption: (n: string): string => `Reader against my published answer, ${n} pairs`,
      cols: { verdict: "My answer", agree: "Reader agrees", disagree: "Reader disagrees", unsettled: "Reader could not settle", precision: "Reader agrees, out of those settled", range: "95% range" },
      rowFoundOpened: "Found, counting only files the reader opened",
      cell: (right: string, of: string, pct: string): string => `${right} of ${of} (${pct}%)`,
      foundNote: (listed: string, agree: string): string =>
        `Of the ${agree} Found answers the reader agreed with, ${listed} rest on a district page that lists the file with the language and year in its title, while robots.txt kept the reader from opening it. The last row counts only files the reader opened and my script opened again.`,
      notFoundNote: (nf: string): string =>
        `All ${nf} Not found online answers were checked, so this range is only a rough guide to how sure the reader's check is. It does not come from sampling.`,
      cantTell: (yes: string, opened: string, settled: string, pct: string, low: string, high: string, unsure: string): string =>
        `Can't tell: of ${settled} the reader could settle, it found a current notice posted for ${yes} (${pct}%, range ${low}% to ${high}%). For ${opened} of those it opened the file and my script opened it again. The rest are files a district page lists, but robots.txt kept the reader from opening them. It could not settle ${unsure}. A Can't tell answer can hide a posted notice.`,
      disagreements: (missed: string, wrong: string, missedNf: string, open: string): string =>
        `I looked at every disagreement on Found and Not found online. ${missed} were the reader missing a file that my script could open again, ${wrong} looks like my mistake (a Spanish transportation handbook that my phrase rules marked as the notice), ${missedNf} is a Spanish notice for one county office's own schools that my answer did not count (a judgment call), and ${open} could not be settled. I did not change any published answer. They are listed in docs/VALIDATION-R2.md.`,
      limits: "The reader is an AI, not a person, and it gets only 15 page loads. A No from it means it did not find a notice, not that none exists. No trained person has checked these answers yet.",
    },
    noHuman:
      "No trained person has coded any of these answers yet. That is the most useful next step, and it is one of the open questions below.",
    notRunYet: "No test results are loaded in this copy of the site.",
    docs: "Every miss and its reason is written out in docs/ACCURACY.md and docs/RIGOR.md.",
  },

  /** The statewide count of key PDF features, under /research#pdf. */
  charts: {
    heading: "The results in charts",
    intro: "These charts show the main results. A screen reader hears a text description of each chart, and each chart has a table with the same numbers. Every number is counted from the published data files.",
    tableToggle: "Show the numbers as a table",
    source: (files: string): string => `Source: ${files}`,
    verdicts: {
      title: (pairs: string): string => `What I found, by language (${pairs} district-and-language pairs)`,
      legend: "Each bar is one language. It is split into the three verdicts.",
      other: (n: string): string => `All other languages (${n})`,
      pairsUnit: (n: string, one: boolean): string => `${n} ${one ? "pair" : "pairs"}`,
      caption: "What I found for each language, split into Found, Not found online and Can't tell",
      alt: (pairs: string, rows: string): string =>
        `Bar chart of ${pairs} district-and-language pairs. There is one bar per language, and each bar is split into Found, Not found online and Can't tell. ${rows}`,
      altRow: (name: string, pairs: string, found: string, notFound: string, cantTell: string): string =>
        `${name}, ${pairs}: ${found} Found, ${notFound} Not found online, ${cantTell} Can't tell.`,
      cols: { language: "Language", pairs: "Pairs" },
      note: (cantTell: string, pairs: string): string =>
        `The biggest group is Can't tell: ${cantTell} of ${pairs}. That means I could not settle the answer, so it is not a finding either way.`,
      sources: (year: string): string => `findings.csv (one row per district and language); the same counts are in the manifest. Who owes which language comes from the CDE files${year ? ` for ${year}` : ""}.`,
    },
    students: {
      title: (pairs: string): string => `Students in the ${pairs} "Not found online" pairs, by language`,
      caption: "Students who speak each language at the schools where its yearly notice was Not found online",
      alt: (students: string, pairs: string, rows: string): string =>
        `Bar chart. Each bar is one language whose yearly notice was Not found online, all drawn on the same scale. Together that is ${students} students in ${pairs} district-and-language pairs. ${rows}`,
      altRow: (name: string, students: string, oneStudent: boolean, pairs: string): string => `${name}: ${students} ${oneStudent ? "student" : "students"} in ${pairs}.`,
      rowUnit: (students: string, oneStudent: boolean, pairs: string, onePair: boolean): string => `${students} ${oneStudent ? "student" : "students"} in ${pairs} ${onePair ? "pair" : "pairs"}`,
      cols: { language: "Language", pairs: "Pairs", students: "Students" },
      total: "All languages",
      note: "A student here is an English learner or a fluent former learner who speaks that language, at a school in that district where they are 15% or more of students. I count students, not parents. Not found online means I did not find the notice on the district's website. It does not mean the district did not send one.",
      compare: (found: string, cantTell: string): string => `For comparison, ${found} students are in Found pairs and ${cantTell} are in Can't tell pairs.`,
      sources: (year: string): string =>
        `CDE English learners by school and fluent English proficient students by school${year ? `, ${year}` : ""}, with the verdicts in findings.csv. The same totals are on the Languages page and in the manifest.`,
    },
    pdf: {
      title: (files: string): string => `Key features of ${files} yearly notice PDFs`,
      alt: (files: string, rows: string): string =>
        `Bar chart of key features of ${files} yearly notice PDFs. Each bar is a share of the files in its row, and each row says its own total. ${rows}`,
      altRow: (label: string, x: string, base: string, percent: string): string => `${label}: ${x} of ${base}, ${percent}.`,
      sources: "Counted from the PDFs themselves: notices.csv in the downloads, columns described in the data dictionary. The same numbers are in the table below.",
    },
  },

  pdf: {
    heading: "Key PDF features",
    intro: (files: string): string =>
      `PDF/UA is a very high bar, and almost every file fails it, so pass or fail says little about which files a screen reader can use. Experts told me to report a few plain features instead. So for each of the ${files} yearly parent rights PDFs I opened, I read what is inside the file itself. These counts describe what is in the files. They are not a score, and they are not a test with a screen reader.`,
    cols: { feature: "Feature", files: "Files", share: "Share" },
    caption: (read: string): string => `Key features of ${read} yearly notice PDFs`,
    basicsHeading: "Set in the file",
    tagsHeading: "Tags inside the file",
    altHeading: "Pictures and alt text",
    basics: { tagged: "Has tags (reading order)", langSet: "Says its language", titleSet: "Has a title", hasText: "Has real text (not a scan)" },
    tags: { headings: "Has headings", lists: "Has lists", tables: "Has tables", tablesWithHeaderCells: "Of the files with tables, those that mark header cells", links: "Has tagged links" },
    alt: {
      "no-pictures": "No pictures in the file",
      all: "Every picture has alt text",
      some: "Some pictures have alt text",
      none: "No picture has alt text",
      "pictures-untagged": "Has pictures that are not tagged, so no alt text was found",
    },
    ofText: (x: string, base: string): string => `${x} of ${base}`,
    how: "How I read them. The tags, language and title come from the file's catalog and metadata. For pictures I count every Figure tag in the tag tree, and a picture has alt text if its tag carries an Alt or ActualText entry. Headings, lists, tables and links are the standard tag names in the same tree. A few files hold a tag tree without being marked as tagged, so the first line can be lower than the lines about tags inside the file: I count what is in the tree either way. Real text means words on at least half of up to 8 pages I sampled. I used the open-source libraries pikepdf and PyMuPDF.",
    crossCheck: (same: string, tested: string, rule: string): string =>
      `One check against veraPDF. veraPDF reports missing alt text as one rule, PDF/UA-1 rule ${rule}. On the ${tested} files where I ran both, my alt-text answer and that rule agreed on ${same} of ${tested}. The other features have no single veraPDF rule, so I could not check them that way.`,
    limits: "What these counts cannot say. A tag can be there and wrong: I do not judge whether alt text describes the picture well, or whether the reading order is right. A picture the author marked as decoration has no Figure tag, so it shows up under pictures that are not tagged. A scanned page that was run through text recognition counts as real text.",
    docs: "The full method and every count are in docs/PDF-FEATURES.md.",
  },

  experts: {
    heading: "What experts told me, and what I changed",
    intro:
      "I wrote to researchers who study schools, language access and accessible PDFs, and sent them this site. Their advice changed how I measure and how I report. I name and quote only the one person who said I could. The others are described by their field. None of them checked my data, and none of them endorses Fair Notice. Any mistakes are mine.",
    kimmonsAdvice:
      "Dr. Kimmons also told me to re-check a random sample of anything an AI decides, and to be humble when I report AI results.",
    kimmonsChanged: (read: string | null): string =>
      `What I changed: code measures what can be measured (which languages a school owes, reading level, the PDF checks). An AI only suggests labels, and every answer that would change without an AI label is marked. A second AI reader then re-checked ${read ? `${read} documents picked at random, and the section above shows how often the two agreed.` : "a random sample of them."}`,
    saidLabel: "What they told me:",
    changedLabel: "What I changed:",
    others: [
      {
        who: "A professor of education policy",
        said: "Students who are still learning English and students who are now fluent in English both count toward the 15% line. School boundaries and students moving between schools make exact counts hard.",
        changed: "That is how I already counted, so the count stayed the same. I added school boundaries and transfers to the limits on the Method page.",
      },
      {
        who: "An expert on PDF accessibility standards",
        said: "The worst problems for screen reader users are files with no real text, a wrong reading order, missing structure, and tables, images, forms and links that are not marked up. veraPDF cannot check most of these. A count of broken rules is not an accessibility score.",
        changed: "The Method page now says what veraPDF cannot check, like reading order, tables and whether alt text is right, and that the number of broken rules is not a score.",
      },
      {
        who: "A language-access policy researcher",
        said: "The notice should be online, but a district may put it inside a handbook or a calendar, or only on its school websites.",
        changed: "This is one more reason Not found online is not proof. My next step is to check school websites too, not only district websites.",
      },
    ],
    plainChecks:
      "Why the site leads with three plain PDF checks (tagged, has a title, language set) and shows the full PDF/UA test second: PDF/UA is a very high bar that few files clear, so pass or fail alone says little about which files a screen reader can use. A few key checks show more. Background reading:",
    thanks: "Thank you to every expert who took the time to answer a high school student.",
  },

  limits: {
    heading: "Limits",
    items: {
      online: "Online is not the same as sent home. Districts also mail notices, hand them out, or send them in apps. I only see websites.",
      robots: (files: string | null): string =>
        `Some sites ask robots not to open their files${files ? `: ${files} documents were not opened for that reason` : ""}. I honored that, so those PDFs have no screen reader checks, and some answers are Can't tell.`,
      recall: (pct: string | null): string =>
        `Not found online means my crawler did not find it${pct ? `; in the fresh test, about ${pct}% of the settled pairs with that answer were really posted` : ""}. Files listed on Google Drive or inside long handbooks are the usual misses.`,
      secondReader: "The second reader and the test checkers are AI, not trained human coders.",
      year: (year: string): string =>
        `My 15% list uses the ${year} CDE files. The law says to use the census data from the year before, so a school near 15% can sit on the other side of the line.`,
      notCrawled: (n: string, of: string): string => `I did not crawl ${n} of the ${of} districts that owe a language.`,
      older: "A notice older than 2025-26 does not count as Found. A district may have a newer one that I did not find.",
    },
  },

  open: {
    heading: "Open questions a study could test",
    intro: "These are the questions I cannot answer alone, and what each one would need. None of them has an answer in my data.",
    needs: "Needs:",
    questions: [
      {
        q: "Do districts that post a translated notice online also send it home?",
        needs: "District records (a public records request) or a short survey of parents. My data only shows what is posted.",
      },
      {
        q: "How often do trained human coders agree with the AI labels and with my verdicts?",
        needs: "Two or more bilingual coders labeling a random sample, then agreement scores such as Cohen's kappa. This would replace the AI second reader.",
      },
      {
        q: "How much of Not found online is my crawler missing?",
        needs: "A second, independent method, such as people browsing the same districts or a different crawler, compared pair by pair.",
      },
      {
        q: "Do tagged PDFs actually work with a screen reader such as NVDA or VoiceOver?",
        needs: "Blind and low-vision testers using real notices. veraPDF checks the file's structure; it cannot say whether the file is usable.",
      },
      {
        q: "Is the translated notice as hard to read as the English one?",
        needs: "A reading-level measure for each language. I measured English only, and a second language needs a method that fits it.",
      },
      {
        q: "Does posting change over a year?",
        needs: "The same crawl run again next school year. My crawler, its dates and the data files are the baseline.",
      },
      {
        q: "How many families speak a language that never reaches 15% at any one school but is common across a district?",
        needs: "The same CDE files with the count added up by district. The law's line is by school, so this gap would not show up in my verdicts.",
      },
    ],
  },

  elsewhere: {
    heading: "Could this work elsewhere?",
    intro:
      "Maybe, but not as it is. California is unusual: the law names a number (15% of a school's students), so public data alone can tell me which languages a district owes. I read the rules in ten other states and the federal rules. In those ten I did not find a percent that decides which notices get translated. I did not search the rest of the states.",
    tableCaption: "Rules on translating notices to parents in ten other states",
    cols: { state: "State", rule: "Rule", number: "Number that decides", what: "What it asks for" },
    rows: [
      { id: "ny", state: "New York", rule: "8 NYCRR 154-2.3", number: "No percent found", what: "Notices and meetings for English learners' parents go out in English and the language the parent best understands." },
      { id: "tx", state: "Texas", rule: "Education Code 29.056", number: "No percent for notices. 20 students in one language in a grade start a bilingual program.", what: "The written notice that a child is an English learner goes out in English and the parent's main language." },
      { id: "wa", state: "Washington", rule: "RCW 28A.183.040", number: "No percent. Very small districts with few English learners are exempt.", what: "Each year the district posts its language help plan, translated into the common languages of its families. The text gives no number for \"common.\"" },
      { id: "il", state: "Illinois", rule: "105 ILCS 5/14C-4", number: "No percent for notices. 20 students in one language start a bilingual program.", what: "The notice that a child joined the bilingual program is in English and the child's main language." },
      { id: "ma", state: "Massachusetts", rule: "M.G.L. c. 71A, section 12", number: "No percent found", what: "A yearly notice of program rights, in a language the parent understands \"to the extent possible.\" New rules on interpreters and translators start September 1, 2027." },
      { id: "fl", state: "Florida", rule: "Rule 6A-6.0902", number: "No percent found", what: "The rule lists what the parent notice must say. I did not find a language rule in the text I read. I did not read a related court order." },
      { id: "mn", state: "Minnesota", rule: "Minn. Stat. 124D.61", number: "No percent found in the part I read", what: "Almost nothing on language: a written plan is available to parents on request. I did not read the whole chapter." },
      { id: "or", state: "Oregon", rule: "OAR 581-021-0260", number: "No percent found in the part I read", what: "The yearly notice of student records rights must reach parents whose home language is not English. I could not read the other likely rule." },
      { id: "nj", state: "New Jersey", rule: "N.J.A.C. 6A:15-1.12 and 1.14", number: "No percent for notices. 20 students in one language start a bilingual program.", what: "The placement notice, and key school information such as report cards and handbooks, go out in the parent's main language and in English." },
      { id: "hi", state: "Hawaii", rule: "Board of Education Policy 105-14", number: "Unclear", what: "The policy names no number. I could not open the state's language access law." },
    ],
    federal:
      "Federal rules name no number either. A 2015 federal letter said districts must reach parents with limited English \"in a language they can understand,\" but it was a guidance letter, not a law, and news reports say the Education Department rescinded it in August 2025. In what I read, Title VI and the Equal Educational Opportunities Act are unchanged.",
    meaning:
      "So a copy of Fair Notice for another state would need a different test, such as \"does the district post its English learner notice in the main languages of its own English learners.\" Washington looks like the best next state, because it already asks for a yearly public notice in common family languages.",
    unclear:
      "Rows that say \"unclear,\" \"I did not read\" or \"I could not read\" mean I could not open or finish the official text. This is not legal advice, and no row says any district or state breaks a law. Each rule name links to the text I read; some are public copies, not the state's own site.",
    sourceLabel: (state: string, rule: string): string => `${rule} (${state}), text I read`,
  },

  use: {
    heading: "Use the data",
    intro: "Everything behind the verdicts is open. Each row has its link, the date I checked and how it was found.",
    files: {
      findings: "one row per district and language, with the verdict and the evidence",
      findingsJson: "the same rows, plus the list of notices behind each one",
      districts: "one row per district",
      notices: "every notice and document the crawler read, with its PDF checks",
      dictionary: "what every column means",
    },
    fileLabel: (file: string): string => `Download ${file}`,
    license: "The data comes from the California Department of Education and from district websites. Reuse it freely and say where it came from.",
    citeHeading: "Cite this",
    citeIntro: "A plain citation, and a CITATION.cff file that tools such as GitHub and Zotero can read.",
    citationFile: "Download CITATION.cff",
    contactHeading: "Want to study this with me?",
    contactBody: "I would like to work with someone who can code answers by hand, test with screen reader users, or ask districts what they send home. Email me.",
    subject: "Fair Notice research",
    safety: "Posting online is not the only way a district can send notices.",
  },
};
