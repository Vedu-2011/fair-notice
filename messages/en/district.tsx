// Words for the district page (/district/[cds]) and everything it shows: the answer box, the language table and cards,
// file rows, the screen reader section, the request box and the word list. Copied word for word from the page, with the
// same text pieces in the same order, so the English page renders exactly as before.
import type { ReactNode } from "react";
import { CCR_11316, EC_48985 } from "@/lib/content/law";
import { plural } from "@/lib/content/format";
import { words } from "./words";

export type TopSchool = { school: string; percent: string } | null;
export type SchoolCount = { school: string; percent: string; speakers: string; enrollment: string; speaks: string | null };
export type LinkParts = { language: string | null; kind: string; year: string | null; pages: number | null; format: "pdf" | "html" };
export type AltKey = "no-pictures" | "all" | "some" | "none" | "pictures-untagged";
export type StructureParts = { elements: number; headings: number; lists: number; tables: number; tableHeaders: number; links: number };
export type ReadingParts = { pages: number; grade: number | null; score: number | null; longPct: number | null };

/** Above US grade 12 is college-level text by definition of the grade scale. */
const COLLEGE_AFTER_GRADE = 12;
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const joinList = (items: string[]) => (items.length <= 1 ? (items[0] ?? "") : `${items.slice(0, -1).join(", ")} and ${items.at(-1)}`);

function gradeWords(grade: number): string {
  const g = Math.round(grade);
  if (g > COLLEGE_AFTER_GRADE) return "very hard to read (college level)";
  if (g < 1) return "reads at about grade 1";
  return `reads at about grade ${g}`;
}

const AI_FIELD_LABEL: Record<string, string> = {
  kind: "kind of document",
  language: "language",
  schoolYear: "school year",
  containsNotice: "answer on whether it holds the parent rights notice",
};

export const district = {
  metaTitle: (name: string, county: string): string => `${name}, ${county} County`,
  metaNotFound: "District not found",
  backToSearch: "Back to search",
  printLink: "Print a one-page summary",
  /** "Fremont, Alameda County · 34,000 students (2025-26)" */
  placeLine: (city: string | null | undefined, county: string, students: string, year: string): ReactNode => (
    <>
      {city ? `${city}, ` : ""}{county} County · {students} students ({year})
    </>
  ),

  answer: {
    heading: "What I found",
    /** After the big number: "of 3 required languages: notice found online." */
    foundOf: (count: number): ReactNode => (
      <>
        of {plural(count, "required language", "required languages")}: notice found online.
      </>
    ),
    noneRequired: (threshold: number, year: string | null): ReactNode => (
      <>
        No school here reached {threshold}% for one language other than English{year ? ` in ${year}` : ""}, so the law does not
        require translated notices in this district.
      </>
    ),
    plainSummary: (all: number, pdfs: number): string =>
      `${all} of ${pdfs} ${pdfs === 1 ? "PDF" : "PDFs"} below ${all === 1 ? "passes" : "pass"} all 3 plain checks a screen reader needs: tags for reading order, a title, and its language.`,
    rowsIntro: (named: number): ReactNode => (
      <>
        Yearly parent rights notice for 2026-27 or 2025-26, found on this district&apos;s website{named > 0 ? ` in ${plural(named, "language", "languages")}` : ""}:
      </>
    ),
    notOpened: (count: number): ReactNode => (
      <>
        {plural(count, "other file that may be a yearly notice was", "other files that may be yearly notices were")} not opened,
        because the website asked automated tools not to download {count === 1 ? "it" : "them"}.
      </>
    ),
    noneFound: (notOpened: number): ReactNode => (
      <>
        I did not find a 2026-27 or 2025-26 yearly parent rights notice on this district&apos;s website.
        {notOpened > 0 ? ` ${plural(notOpened, "file that may be one was", "files that may be one were")} not opened, because the website asked automated tools not to download them.` : ""}{" "}
        The district may still send it on paper or by app.
      </>
    ),
    pending: (
      <>
        Which languages this district must use comes from the state&apos;s count of the languages students speak. Those counts are not
        loaded yet, so I can&apos;t say which translations are missing.
      </>
    ) as ReactNode,
    /** Under the big number: how this compares with the whole state. Numbers come from the manifest. */
    compare: (pct: string, found: string, pairs: string, notFound: string, cantTell: string): string =>
      `Across the districts I checked, I found the notice online for ${pct} of required languages (${found} of ${pairs}). The rest are Not found online (${notFound}) or Can't tell (${cantTell}).`,
    askLink: "Ask the district for the notice in your language",
    getLetter: "Get a letter asking for this notice",
    /** Under the big number when Found answers rest on links I could not open. */
    linkOnlyShare: (linkOnly: number, found: number): string =>
      linkOnly === found
        ? found === 1 ? "It rests on a link I could not open." : `All ${found} rest on links I could not open.`
        : `${linkOnly} of them ${linkOnly === 1 ? "rests on a link" : "rest on links"} I could not open.`,
    noneOpened:
      "I could not open a 2026-27 or 2025-26 yearly parent rights notice on this district's website. The Found (link only) answers above rest on links on the district's own page that name the file.",
  },

  parent: {
    heading: (language: string) => `What a parent who reads ${language} finds online`,
    headingFound: "What a parent finds online",
    english: "English",
    /** Under a picture: "Yearly notice, 2026-27, 24 pages". */
    fileLine: (kind: "annual" | "handbook", year: string | null, pages: number | null) =>
      [kind === "annual" ? "Yearly notice" : "Family handbook", year, pages ? plural(pages, "page", "pages") : null].filter(Boolean).join(", "),
    picture: (language: string) => `Small, blurred picture of the first page of the ${language} notice`,
    notFound: (language: string) => `No ${language} version found online`,
    cantTell: (language: string) => `Can't tell if a ${language} version is online`,
    noEnglish: "No English notice found online",
    requiredAt: (schools: number, pct: number) => `Required: ${plural(schools, "school", "schools")} at ${pct}% or more`,
    alsoMissing: (list: string) => `Also not found online: ${list}.`,
    askFor: (language: string) => `Get a letter asking for it in ${language}`,
    otherWays: "Posting online is not the only way to send the notice. It may still go home on paper or by app.",
  },
  table: {
    heading: "Languages this district must use",
    intro: (threshold: number, year: string | null): ReactNode => (
      <>
        Each language has at least one school where {threshold}% or more of students speak it{year ? ` (state counts for ${year})` : ""}.
      </>
    ),
    language: "Language",
    posted: "Notice posted online?",
    schoolsAt: (threshold: number): ReactNode => <>Schools at {threshold}% or more</>,
    file: "The file",
    reader: "Can a screen reader read it?",
    couldNotOpen: "I could not open the file.",
    linkOnlyDefinition: (word: string): ReactNode => (
      <>
        <strong>{word}</strong> means a link on the district&apos;s page names the file; I did not open it.
      </>
    ),
    schoolsAtLine: (threshold: number, line: string): ReactNode => <>Schools at {threshold}% or more: {line}</>,
    noFileFound: "No file found.",
    noneFound: "None found",
    noFile: "No file",
    /** "Lincoln High 18.2%; Adams Elementary 16.0%; and 4 more schools" */
    andMore: (count: number): string => `; and ${plural(count, "more school", "more schools")}`,
  },

  /** Under a verdict that would come out differently with no AI label (finding.aiDependent). */
  aiDependent: { lead: "This answer relies on an AI label —", link: "see how I checked it" },
  card: {
    sectionHeading: "Each required language, in detail",
    requiredBecause: (count: number, threshold: number, top: TopSchool, spoken: string[] | null, language: string): ReactNode => (
      <>
        Required because {count === 1 ? "1 school is" : `${count} schools are`} at {threshold}% or more
        {top ? ` (highest: ${top.school}, ${top.percent})` : ""}.
        {spoken ? ` The state counts it as ${spoken.join(" and ")}; the notice is written in ${language}.` : ""}
      </>
    ),
    whyLabel: "Why I can't tell:",
    whatToDoLabel: "What you can do:",
    goToRequest: "Get the letter",
    handbookLink: "The link names a family handbook, which may include the yearly notice. I did not open it to check.",
    notChecked: "This language has not been checked yet.",
    whatWasChecked: "What was checked",
    schoolsSummary: (threshold: number, language: string): ReactNode => (
      <>
        Schools at {threshold}% or more for {language}
      </>
    ),
    schoolLine: (s: SchoolCount): ReactNode => (
      <>
        {s.school}: {s.percent} ({s.speakers} of {s.enrollment} students
        {s.speaks ? ` speak ${s.speaks}` : ""})
      </>
    ),
  },

  files: {
    foundHeading: "Files I found on the district website",
    otherHeading: "Other versions found",
    moreLabel: "Handbooks, other documents and older files",
    checked: (date: string, note: string | null): ReactNode => (
      <>
        Checked {date}.{note ? ` ${note}` : ""}
      </>
    ),
    checksBehind: "The checks behind this",
    /** "Spanish yearly parent rights notice, 2025-26 (PDF, 4 pages)" */
    linkText: (l: LinkParts): string => {
      const year = l.year ?? "year not shown";
      const size = l.pages !== null ? `PDF, ${l.pages} ${l.pages === 1 ? "page" : "pages"}` : l.format === "pdf" ? "PDF" : "web page";
      return `${l.language ?? words.noLanguage} ${l.kind}, ${year} (${size})`;
    },
    status: {
      plainAll: "Passes all 3 plain checks: it has tags for reading order, a title, and says its language.",
      plainSome: (passed: number, missing: string[]): string => `Passes ${passed} of 3 plain checks. Missing: ${joinList(missing)}.`,
      plainNone: "Passes none of the 3 plain checks: it has no tags for reading order, no title, and does not say its language.",
      missing: { tagged: "tags for reading order", titleSet: "a title", langSet: "which language it is in" },
      fullTest: (passed: boolean, failed: number): string =>
        `Full PDF/UA test (very strict): ${passed ? "passed" : `not passed, ${failed} ${failed === 1 ? "rule" : "rules"} broken`}.`,
      fullTestNotRun: "Full PDF/UA test (very strict): not run on this file.",
      pictures: "The pages are pictures, so a screen reader has no words to read.",
      robots: "Not opened: the website asked automated tools not to download this file, so I did not.",
      couldNotOpen: "This PDF could not be opened, so I could not check it.",
      webPage: "This is a web page, so the PDF checks do not apply.",
    },
  },

  pdfChecks: {
    hasText: "Has real text (not just pictures of pages)",
    tagged: "Has tags (reading order)",
    langSet: "Says its language",
    titleSet: "Has a title",
    plainHeading: "3 plain checks",
    alsoHeading: "Also checked",
    yes: "Yes: ",
    no: "No: ",
    strict: (passed: boolean, failed: number): ReactNode => (
      <>
        Full PDF/UA test (very strict): {passed ? "passed" : `not passed, ${failed} ${failed === 1 ? "rule" : "rules"} broken`}.
      </>
    ),
    insideHeading: "What is inside the file",
    /** One sentence on pictures. `figures` = picture tags, `withAlt` = those with alt text, `images` = images drawn on the pages. */
    alt: (status: AltKey, p: { figures: number; withAlt: number; images: number }): string => {
      const pictures = (n: number) => plural(n, "picture", "pictures");
      if (status === "no-pictures") return "Pictures: none, so no alt text is needed.";
      if (status === "all") return p.figures === 1 ? "Pictures: the 1 picture has alt text." : `Pictures: all ${pictures(p.figures)} have alt text.`;
      if (status === "some") return `Pictures: ${p.withAlt} of ${pictures(p.figures)} have alt text.`;
      if (status === "none") return p.figures === 1 ? "Pictures: the 1 picture has no alt text." : `Pictures: no alt text on any of the ${pictures(p.figures)}.`;
      return `Pictures: ${pictures(p.images)} on the pages that are not tagged as pictures, so I found no alt text for them.`;
    },
    /** One sentence on the tags inside (headings, lists, tables, links). */
    structure: (s: StructureParts): string => {
      if (s.elements === 0) return "Tags inside: none, so a screen reader gets no headings, lists or tables.";
      const list = `${plural(s.headings, "heading", "headings")}, ${plural(s.lists, "list", "lists")}, ${plural(s.tables, "table", "tables")}, ${plural(s.links, "link", "links")}`;
      const note = s.tables > 0 && s.tableHeaders === 0 ? " None of the tables marks a header cell." : "";
      return `Tags inside: ${list}.${note}`;
    },
  },

  /** The small "PDF access" panel near the top of a district page, counted over its yearly notice PDFs. */
  pdfAccess: {
    heading: "PDF access",
    intro: (files: number): string =>
      `I opened ${files === 1 ? "the yearly notice PDF" : `the ${files} yearly notice PDFs`} on this district's website and read what is inside ${files === 1 ? "it" : "each one"}. This shows what the files contain. It is not a test with a screen reader, and these counts are not a score.`,
    sectionNote: "Only files I could open are counted.",
    of: (x: number, n: number): string => `${x} of ${n}`,
    basics: "Basics",
    basicRows: { tagged: "Has tags (reading order)", langSet: "Says its language", titleSet: "Has a title", hasText: "Has real text" },
    structureHeading: "Tags inside the file",
    structureRows: { headings: "Has headings", lists: "Has lists", tables: "Has tables", tablesWithHeaderCells: "Tables that mark header cells", links: "Has tagged links" },
    altHeading: "Pictures and alt text",
    altRows: {
      "no-pictures": "No pictures",
      all: "Every picture has alt text",
      some: "Some pictures have alt text",
      none: "No picture has alt text",
      "pictures-untagged": "Pictures that are not tagged, so no alt text was found",
    },
    notRead: (n: number): string => `${n === 1 ? "1 file" : `${n} files`} could not be read for these lines.`,
    more: "How I read these files",
  },

  /** One sentence on length and reading level, or null when nothing was measured. */
  reading: (r: ReadingParts): string | null => {
    const pages = r.pages > 0 ? plural(r.pages, "page", "pages") : null;
    const parts: string[] = [];
    if (r.grade !== null) parts.push(gradeWords(r.grade));
    else if (r.score !== null) parts.push(`has a Spanish reading ease score of ${r.score} out of 100 (higher is easier)`);
    if (parts.length === 0) return pages ? capitalize(`${pages}.`) : null;
    const sentence = `${pages ? `${pages}, ` : "It "}${parts.join(", ")}.`;
    const long = r.longPct !== null ? ` ${r.longPct}% of its sentences are longer than 25 words.` : "";
    return capitalize(sentence) + long;
  },

  /** Short note for a file with AI-suggested labels. The model name is on the "How it works" page, not on every file. */
  aiNote: (fields: string[]): string => {
    if (fields.every((f) => f === "language")) return "Language suggested by an AI helper. Code checked it against the text.";
    const others = joinList(fields.filter((f) => f !== "language").map((f) => AI_FIELD_LABEL[f] ?? f));
    if (fields.includes("language")) {
      return `Language suggested by an AI helper and checked by code. The ${others} come from the AI helper only.`;
    }
    return `The ${others} come from an AI helper. Code could not check them.`;
  },

  cantTell: {
    blocked: "The district's website asked automated tools not to download its notice files, so I could not open them to check.",
    noYear: "I found notice files on the website, but none shows a school year, so I can't tell if any is this year's.",
    oldOnly: "I only found notices from older school years on the website.",
    handbookWithoutNotice: "I found a handbook for this school year, but it does not include the yearly parent rights notice.",
    oldCopy: (language: string): string => `I found a ${language} copy, but it is from an older school year or shows no year, so it does not count.`,
    languageUnclear: "I found this year's notice, but could not tell which language it is in.",
    crawlGap: "My search tool could not finish reading this district's website, or could not open a page or file that may hold a copy. So I can't say it is missing.",
    nothingFound: "I could not find the yearly notice anywhere on the website. It may be on a page my search tool could not reach.",
    next: (language: string): string => `Ask the school office for this year's notice in ${language}. The request below is ready to copy.`,
  },

  hearIt: {
    heading: "What a screen reader does with these files",
    intro: "This is not a recording. I checked each file, and the lines below say what a screen reader usually does because of what I found.",
    harder: "Harder to hear",
    easier: "Easier to hear",
    elsewhere: "From another district: this one has no example of this kind.",
    notYearly: "This is not the yearly parent rights notice. It is the closest file of this kind I could check.",
    reading: "Length and reading level: ",
    title: { lead: "It has a title.", heard: "The reader says the title when it opens." },
    noTitle: { lead: "It has no title.", heard: "The reader says the file name instead, often a string of letters and numbers." },
    pictures: { lead: "The pages are pictures.", heard: "The reader says nothing, or \"blank\", on every page. There are no words to read." },
    tags: { lead: "It has tags.", heard: "The reader follows the order the author set." },
    noTags: {
      lead: "It has no reading-order tags.",
      heard: "The reader guesses the order. Columns, page numbers and headers can come out mixed together.",
    },
    lang: { lead: "It says which language it is in.", heard: "The reader picks the right voice." },
    noLang: {
      lead: "It does not say which language it is in.",
      heard: "The reader uses its default voice. A Spanish or Vietnamese notice read by an English voice is hard to follow.",
    },
  },

  /** "Ask the district for this notice": the button on a card, and the form and letters it opens (components/district/ask-for-it.tsx). */
  ask: {
    button: "Ask the district for this notice",
    heading: (language: string): string => `A letter asking for the ${language} notice`,
    intro: "The letter asks. It does not say the district did anything wrong: a district may have sent the notice some other way. Nothing is sent from this site and nothing is saved. I make the letter here in your browser, and you send it yourself.",
    nameLabel: "Your name (optional)",
    schoolLabel: "Your child's school (optional)",
    hint: "Leave a box empty and the letter leaves it out.",
    yourLanguage: "Letter in your language",
    english: "Same letter in English",
    onlyLetter: "The letter",
    machine: "Machine translation. I wrote the English. An AI model translated it, and a second AI read it back in English to check the meaning. No person who speaks this language has read it. If something looks wrong, send the English one.",
    noParent: (language: string): string => `I do not have a ready-made ${language} version of this letter yet. The English letter is below.`,
    otherLanguages: "Other languages are in the request box lower on this page.",
    copy: "Copy the letters",
    print: "Print the letters",
    email: "Open in email",
    emailNote: "Your email app opens with the English letter filled in (a link with both letters is too long for some email apps). To send the one in your language, use Copy and paste it in. The To line is empty: I have no district email address with a source I can show, so I do not guess one.",
    copied: "Copied. Paste the letters into an email or a note to the school office.",
    copyFailed: "Copying did not work here. Select the letter above and copy it yourself.",
    close: "Close",
    findHeading: "Find your district office",
    findIntro: "To send the letter, you need an address. These two places have it:",
    siteLink: (district: string): string => `${district}'s website (the site I checked)`,
    directoryLink: "California School Directory, from the California Department of Education (look up the district office)",
    directoryNote: "I could not open the directory page with my tools, so check that the link works.",
  },

  reply: {
    heading: "Is something here wrong? Tell me",
    intro: "If a notice I missed is on this district's website, or a number here looks wrong, tell me. It opens a public GitHub issue with this district already filled in. You will need a free GitHub account.",
    link: "Report a problem with this page",
    checked: (date: string): string => `Data checked ${date}.`,
    issueTitle: (name: string): string => `Problem on the page for ${name}`,
    issueBody: (name: string, cds: string): string =>
      `District: ${name}\nCDS code: ${cds}\n\nWhat looks wrong (and a link to the notice if you have one):\n`,
  },
  request: {
    heading: "What you can do",
    intro: (ec: ReactNode, ccr: ReactNode): ReactNode => (
      <>
        Ask the district for the notice in your language and in a form your screen reader can read. Here is a short request you can copy
        and send to the school office or the district. It cites{" "}
        {ec} and{" "}
        {ccr}. You can answer any
        notice in English or in your language.
      </>
    ),
    ecCite: EC_48985.cite as string,
    ccrCite: CCR_11316.cite as string,
    pickerLabel: "Language of the request",
    mustUse: "Languages this district must use",
    other: "Other languages",
    all: "Languages",
    /** Said around the list of languages with no ready-made request: "No ready-made version yet in <list>. The English…" */
    missingLead: "No ready-made version yet in ",
    missingTail: ". The English one has a blank where you can write your language.",
    machineWords: "Machine-translated. Code checked that it uses common words of this language. No person has checked the wording.",
    machineText: "Machine-translated. Code checked that it is written in this language. No person has checked the wording.",
    copy: "Copy the request",
    print: "Print the letter",
    copied: "Copied. Paste it into an email or a note to the school office.",
    copyFailed: "Copying did not work here. Select the letter above and copy it yourself.",
    /** The picker label for one ready-made request, by its lang tag. English keeps the label from request-letters.ts. */
    letterLabel: (_lang: string, label: string): string => label,
    /** "Turkish, Mixteco" — the languages with no ready letter. */
    joinMissing: (items: string[]): string => items.join(", "),
  },

  meaning: {
    heading: "What the words mean",
    readable: "A screen reader can read the file in order, and it passes the strict PDF/UA test.",
    partly: "A screen reader can read it in order, but it does not pass the full PDF/UA test, or I did not run that test on it.",
    notReadable: "The pages are pictures, or the file has no tags, so a screen reader has to guess.",
    notChecked: "I did not open the file, or could not.",
    found: "A 2026-27 or 2025-26 notice in that language is posted on the district's website. The year is shown next to it.",
    foundLinkOnly:
      "I could not open the file, but a link on the district's own page names the language and a 2026-27 or 2025-26 year. This is weaker proof than a file I opened.",
    notFound: "I looked on the pages listed and did not find one. It may still be sent home on paper or by app.",
    cantTell:
      "I could not check for sure. The website blocked downloads, a file showed no school year, only an older notice was posted, or I could not find the notice at all. Each language says which.",
  },

  /** The last line on a district page. The footer under it says "Posting online is not the only way…" (shown trimmed). */
  closing: " A district may hand out or mail notices, or send them by app. This page only shows what is posted on its website.",
};
