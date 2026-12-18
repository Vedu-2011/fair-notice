// Words for the "How it works" page (/method). Copied word for word from the page; JSX keeps the same inline marks.
import type { ReactNode } from "react";

/** The data files keep a run note next to the model name; the page shows only the name. */
const modelName = (model: string): string => model.replace(/\s*\(headless, subscription\)$/, "");

export const method = {
  /** Spanish only: how the translation was made. Empty in English, so nothing renders. */
  translationNote: "",
  title: "How Fair Notice works",
  /** The whole method in three steps, before the details. */
  steps: ["Count languages from state files.", "Search each district's website.", "Test each PDF."],
  stepsLabel: "The three steps",
  showRuleText: "Show the exact rule text",
  lead: "Code applies the same rules to every answer. An AI model helps sort files, and this page says where its labels can change an answer. Here is the law, the math, how I look for notices, and what the check cannot see.",
  aiField: {
    kind: "what kind of document it is",
    language: "its language",
    schoolYear: "its school year",
    containsNotice: "whether a handbook holds the parent rights notice",
  } as Record<string, string>,

  accuracy: {
    heading: "How often is it right?",
    intro: (scored: string): ReactNode => (
      <>I picked {scored} district and language pairs at random before checking any of them. Two separate AI agents (Claude Sonnet, no person) checked each pair on the district&apos;s website, without seeing my answer. When they disagreed, a third one decided.</>
    ),
    morePair: "more pair",
    morePairs: "more pairs",
    found: (yes: string, of: string): ReactNode => <>Found: right {yes} of {of}</>,
    notChecked: (pairs: string): ReactNode => <>{pairs} could not be checked.</>,
    notFound: (no: string, of: string, pct: string): ReactNode => <>Not found online: right {no} of {of} ({pct})</>,
    noPairs: "no pairs",
    notFoundBody: (yes: string, tail: string): ReactNode => (
      <>In {yes}, the checkers found the notice. Most were inside handbooks, on Google Drive, or in translation links my search tool did not follow.{tail}</>
    ),
    notFoundTail: (pairs: string): string => ` ${pairs} could not be checked.`,
    cantTell: (yes: string, of: string): ReactNode => <>Can&apos;t tell: posted in {yes} of {of}</>,
    cantTellBody: (no: string, cantCheck: string): ReactNode => (
      <>Not posted in {no}; {cantCheck} could not be checked. So &quot;Can&apos;t tell&quot; really means I don&apos;t know.</>
    ),
    rescore: (fRight: string, fOf: string, nRight: string, nOf: string, pct: string): ReactNode => (
      <>After I fixed the gaps this check showed, I re-scored the same pairs (not a fresh blind test): Found right {fRight} of {fOf}, Not found online right {nRight} of {nOf} ({pct}).</>
    ),
    fresh: (pairs: string, fRight: string, fOf: string, nRight: string, nOf: string, pct: string, nfAllSpanish: boolean): ReactNode => (
      <>Then I ran a fresh blind test on {pairs} new pairs the fixes never saw: Found right {fRight} of {fOf}, Not found online right {nRight} of {nOf} ({pct}).{nfAllSpanish ? " Every Not found online pair in it was Spanish." : ""} Trust these numbers over the re-score.</>
    ),
    closing: "These are small samples, so treat the numbers as rough. \"Not found online\" is the weakest answer: it can miss a notice that is posted.",
    chart: {
      heading: "The three checks side by side",
      title: (verdict: string) => `When I said "${verdict}", how often was I right?`,
      testCol: "Check",
      rightCol: "Right",
      first: "First blind test",
      rescore: "Same pairs, re-scored after fixes",
      fresh: "New blind test",
      right: (right: string, of: string, pct: number) => `${right} of ${of} (${pct}%)`,
      note: "Only pairs the checkers could settle are counted. The re-score is not blind, so the new blind test is the fairer number.",
    },
  },

  law: {
    heading: "The law",
    copiedNote: "Text copied December 12, 2026 from california.public.law, which republishes the official text.",
    history: (h: string): string => `History: ${h}`,
    /** Spanish only: the label above the official English text of each quote. Empty in English. */
    officialLabel: "",
    body: (pct: number): ReactNode => (
      <>The notice I look for is the yearly notification of parent rights that every district sends at the start of the school year (Education Code § 48980). § 48980 itself says nothing about translation. The translation duty comes from § 48985(a): the yearly notice is sent to every family, so where a school is at {pct}%, it is one of the notices that must also be in that language. (5 CCR § 11316 says the same for notices under the state&apos;s English learner rules.)</>
    ),
  },

  math: {
    heading: (pct: number): ReactNode => <>How the {pct}% is worked out</>,
    step1: "For each school, I take the California Department of Education's counts of students by home language.",
    step2: "For one language, I add English learners and students who were English learners or were found fluent in English (\"fluent English proficient\"). CDE counts both groups by the language spoken at home.",
    step3: (pct: number): ReactNode => (
      <>The law says &quot;a single primary language&quot;, so I follow it literally: each language is counted alone. At one school, Mandarin and Cantonese add up as Chinese only when each one is already at {pct}% by itself. CDE&apos;s files list Mandarin and Cantonese separately, and Fremont&apos;s own list matched mine (20 of 20).</>
    ),
    step4: (pct: number): ReactNode => (
      <>I divide by the school&apos;s total enrollment. If the result is {pct}% or more, that school must translate notices into that language.</>
    ),
    step5: "A district owes a language if at least one of its schools does. The yearly notice goes to every family, so the district needs that language version.",
    formula: (pct: number): ReactNode => <>(English learners + fluent English proficient) ÷ enrollment × 100 ≥ {pct}</>,
    year: (year: string): ReactNode => <>The counts come from the {year} school year. The law uses the year before the notice goes out.</>,
    notLoaded: "The state's language counts are not loaded into this version yet. Until they are, the site shows the screen reader checks only and does not say which translations a district owes.",
  },

  find: {
    heading: "How notices are found",
    madeUp: "The crawler is still being built. Right now the site shows made-up sample data.",
    step1: "A crawler visits each district's website and its parent pages, and uses the site's own search.",
    step2: "It saves every link that looks like the yearly notice, and keeps the address and the date it checked.",
    step3: "Code reads the file and finds its language and school year. When code cannot tell, a small AI model suggests an answer (see below).",
    step4: (
      <>
        Code then decides one of three answers for each required language: <strong>Found</strong> (a 2026-27 or 2025-26 notice in
        that language), <strong>Not found online</strong> or <strong>Can&apos;t tell</strong>.
      </>
    ) as ReactNode,
    step5: (
      <>
        A <strong>Found</strong> has two kinds, and I never mix them. <em>Opened</em>: I read the file and found its language.{" "}
        <em>Link only</em>: I did not open the file (the site&apos;s robots rule, or it is a web page), but a link on the
        district&apos;s own page spells out the language and a 2026-27 or 2025-26 year, in the link text or the file name. Link only
        is weaker, and the reason on each district page says which kind it is.
      </>
    ) as ReactNode,
    countsHeading: "How the numbers fit together",
    countsIntro: "The home page and this page count different things, so the numbers differ. Both are right.",
    everyFile: "Every file I found",
    districts: (n: string): ReactNode => <><strong>{n}</strong> districts in this data set</>,
    withDocuments: (n: string): ReactNode => <><strong>{n}</strong> of them had at least one parent file on their website</>,
    documents: (n: string): ReactNode => <><strong>{n}</strong> files found: notices, handbooks, complaint procedures and others, from any year</>,
    pdfs: (n: string): ReactNode => <><strong>{n}</strong> PDFs opened and checked</>,
    robots: (n: string): ReactNode => <><strong>{n}</strong> files not opened because of the robots rule below</>,
    other: (n: string): ReactNode => <><strong>{n}</strong> more were web pages, or PDFs that could not be opened</>,
    yearlyOnly: "Only the yearly parent rights notice (the home page)",
    yearlyPdfs: (n: string): ReactNode => <><strong>{n}</strong> yearly notice PDFs opened and checked, from any year</>,
    yearlyTagged: (n: string): ReactNode => <><strong>{n}</strong> of them have tags</>,
    yearlyUa: (tested: string, passed: string): ReactNode => (
      <><strong>{tested}</strong> got the strict PDF/UA test, and <strong>{passed}</strong> passed</>
    ),
    yearlyRobots: (n: string): ReactNode => <><strong>{n}</strong> yearly notices not opened because of the robots rule</>,
    yearlyCurrent: (n: string): ReactNode => (
      <><strong>{n}</strong> districts have a 2025-26 or 2026-27 notice (or a handbook that holds it) that I could open</>
    ),
    robotsHeading: "Robots rule",
    robotsBody: (marked: string): ReactNode => (
      <>
        Some websites have a robots.txt file that asks automated programs not to download certain files. I follow it. A file it
        covers is still listed, with the link text and the page it was on, but it is marked &quot;Not checked: the site asked robots
        not to download it.&quot; {marked}{" "}
        The crawler also waits between requests to the same site.
      </>
    ),
    fileIs: "file is",
    filesAre: "files are",
    markedThatWay: (files: string): string => `${files} marked that way.`,
    noneMarked: "No file in this data set is marked that way.",
  },

  ai: {
    heading: "What code measures vs what AI decided",
    table: {
      caption: "Who decides each step",
      what: "What",
      who: "Who decides",
      rows: (kindChanged: string, yearChanged: string, dependent: string, pairs: string): [string, string][] => [
        ["Which districts owe which languages (the 15% math)", "Code, from CDE's files"],
        ["Which links to open, and what robots.txt allows", "Code"],
        ["Screen reader checks on each PDF", "Code"],
        ["Whether the text holds the parent-rights notice", "Code"],
        ["Language of a document", "The AI suggests it; code checks it against the text. If they disagree, the answer is \"Can't tell\"."],
        ["Kind of document (notice, handbook, other)", `Code first. The AI's answer is used only when code said "other" (${kindChanged} documents).`],
        ["School year of a document", `Code first. The AI's answer is used only when code found no year (${yearChanged} documents).`],
        ["The answer for each district and language", `Code, with the same rules for every pair. ${dependent} of ${pairs} answers would come out differently with no AI label; each one is marked.`],
      ],
    },
    checked: (c: { read: string; langAgree: string; langOf: string; yearAgree: string; yearOf: string; kindAgree: string; kindOf: string; kindPct: string; marked: string; dependent: string; unmarked: number; found: number }): string =>
      `How I checked the AI: a second, separate AI reader re-read ${c.read} random documents the first AI had labeled, without seeing its answers. When both named a language, they matched ${c.langAgree} of ${c.langOf} times. When both named a school year, ${c.yearAgree} of ${c.yearOf}. On the kind of document they matched only ${c.kindAgree} of ${c.kindOf} times (${c.kindPct}), so that is the weakest label. With the second reader's labels in place, ${c.marked} of the ${c.dependent} marked answers change${c.unmarked === 0 ? " and no other answer does" : `, and so do ${c.unmarked} unmarked ones`}.${c.found === 0 ? " No Found answer changes." : ""} The second reader is also an AI, and no trained person has checked these labels yet. That is my next step.`,
    body: "Verdicts are worked out by code, but AI labels can feed into them. When code cannot tell what a file is from its name, link text and first page, a small AI model suggests a label. The suggestion is logged with the file. For language, code checks the suggestion against the text itself; if they disagree, the answer is \"Can't tell\". For the other labels (what kind of file it is, its school year, and whether a handbook holds the notice) code has nothing to measure them against, so it uses the AI's answer, and the district page says so next to that file.",
    documentHas: "document has",
    documentsHave: "documents have",
    labeled: (docs: string, models: string): ReactNode => (
      <>In this data set, {docs} at least one AI-suggested label{models}. Each such file says so on its district page.</>
    ),
    models: (list: string[]): string => (list.length > 0 ? ` (model: ${list.map(modelName).join(", ")})` : ""),
    field: (label: string, n: string): ReactNode => <>{label}: {n}</>,
    noneLabeled: "No document in this data set has an AI-suggested label.",
    item: "item",
    items: "items",
    run: (model: ReactNode, items: string, overridden: string, note: ReactNode): ReactNode => (
      <>The labeling run used {model} on {items}{overridden}.{note}</>
    ),
    overridden: (n: string): string => `; code overrode ${n} of its labels`,
    /** The run's note from the manifest, after a space. */
    note: (note: string): ReactNode => ` ${note}`,
    /** The model name from the manifest. */
    model: (model: string): ReactNode => modelName(model),
    letters: (n: number): ReactNode => (
      <>
        The parent request on each district page was written in English and machine-translated into{" "}
        {n} languages. Code checks that each version is in the right
        language. No person has checked the wording, and each version says so.
      </>
    ),
  },

  pdf: {
    heading: "The screen reader check",
    intro: "For every notice that is a PDF, I check four things:",
    check1: "It has real text, not just pictures of pages.",
    check2: "It is tagged: it is marked as tagged and has a structure tree, which tells a screen reader what to read and in what order. I count only files that have both.",
    check3: "It says which language it is in, so the screen reader uses the right voice.",
    check4: "It has a title.",
    basic: "A PDF passes the basic screen reader checks only if it has both real text and tags.",
    strict: "Then a stricter test: veraPDF, a free, open-source checker, tests each PDF against PDF/UA-1, the international standard for accessible PDFs. A file passes only if it breaks none of the rules veraPDF can test by machine. This is the number on the home page.",
    rulesHeading: "The rules files break most often",
    rulesIntro: (tested: string): ReactNode => (
      <>Out of {tested} yearly parent rights PDFs that went through the full test, these are the rules the most files break. One file usually breaks several.</>
    ),
    ruleCount: (failing: string, tested: string): ReactNode => <>{failing} of {tested} files:</>,
    veraRule: (rule: string, description: string): ReactNode => <>veraPDF rule {rule}: &quot;{description}&quot;</>,
  },

  reading: {
    heading: "How hard the words are to read",
    p1: "For each PDF I opened, I count its pages and words from the file's own text. For English files I also work out a US school grade with the Flesch-Kincaid formula, which looks at sentence length and syllables per word. Grade 13 and up is college-level text. For Spanish files I use the Fernández-Huerta score instead: a number from 0 to 100 where higher is easier. It is not a grade, so I don't show it as one. Other languages get pages only.",
    p2: "These formulas are rough. Legal words are long, so legal text scores high, and the score covers the whole file, forms included. Read it as \"how this compares to a short letter home\", not as an exact grade.",
  },

  design: {
    heading: "How this site is built to be read",
    font: "The body text is Atkinson Hyperlegible Next, a free font from the Braille Institute made for readers with low vision. Letters that often look alike, like capital I, small l and the number 1, are drawn differently on purpose. Headlines use Source Serif 4.",
    status: "Every status is written out in words. Its color and its small shape (a check, a square with an x, a dashed circle with a question mark) only repeat the word, so nothing depends on seeing color.",
    tests: "Every page has real headings for screen readers. Automated tests check the main pages at phone size (375 pixels wide) and desktop size: axe finds no serious or critical problems, nothing scrolls sideways at 200% zoom, and a keyboard alone can search and open a district.",
  },

  limits: {
    heading: "What this check cannot see",
    notWholeStory: (lead: string): ReactNode => <>{lead} Districts also mail notices, hand them out, or send them through apps. Fair Notice only sees websites.</>,
    notFound: "\"Not found online\" means I did not find it on the pages I checked. It does not mean the district broke the law.",
    blocked: "Some sites block automated checks. Those show as \"Can't tell\".",
    lastYear: (pct: number): ReactNode => <>The {pct}% list uses last year&apos;s counts. A school near {pct}% can move above or below it.</>,
    fourChecks: "Passing the four PDF checks does not prove a file is fully accessible. Failing them means a screen reader will likely struggle.",
    vera: "Even veraPDF cannot check everything PDF/UA asks for, such as whether alt text is accurate. A person still has to read the file for that.",
    robots: "Files covered by a site's robots.txt are not downloaded, so their screen reader checks are missing.",
    older: "A notice older than 2025-26 does not count as Found. A district may have a newer one I did not find.",
  },
};
