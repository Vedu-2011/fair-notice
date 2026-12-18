// Words for the home page and its district search. Copied word for word from the page.
// Kept free of server-only imports: the search box (a client component) reads `search` from here.
import type { ReactNode } from "react";
import type { CantTellCause } from "@/lib/data/cant-tell";

export const home = {
  /** "a, b and c" */
  joinAnd: "and",
  /** [one, many] */
  school: ["school", "schools"] as [string, string],
  page: ["page", "pages"] as [string, string],
  district: ["district", "districts"] as [string, string],
  /** "Spanish at 12 schools" in the story's list. */
  owedAt: (language: string, schools: string) => `${language} at ${schools}`,
  /** The county name in a list: "Alameda County ". The space before the count is part of it. */
  countySummary: (county: string): ReactNode => <>{county} County </>,
  storyOwes: (name: ReactNode, pct: number, where: string, owedList: string): ReactNode => (
    <>
      {name} has schools where {pct}% or more of students speak one language other than English:{" "}
      {where}. The law says its yearly notice of parent rights must also go out in {owedList}.
    </>
  ),
  storyEnglishOnly: (year: string, pages: string, tagged: boolean): ReactNode => (
    <>
      The only copy I found on its website is in English: the {year} notice, {pages} long
      {tagged ? "." : ". The file has no tags, so a screen reader has to guess what order to read it in."}
    </>
  ),
  storyCaveat: (owedList: string): ReactNode => (
    <>
      That does not prove the district never sends it in {owedList}. It may go home on paper or through an app. But I did not
      find it online, so a parent looking there may not either.
    </>
  ),
  storyLink: (name: string): ReactNode => <>Read what I found for {name}</>,
  readerPassRest: (tested: string) => `of ${tested} yearly parent rights PDFs pass the full test for screen readers (PDF/UA).`,
  readerTaggedRest: (checked: string) => `of ${checked} yearly parent rights PDFs have the basic tags a screen reader needs.`,
  heroLine: (count: string, dates: string): ReactNode => (
    <>
      {count} California school districts · websites checked {dates}
    </>
  ),
  title: "Can every California parent read the notice of their rights?",
  intro: (pct: number): ReactNode => (
    <>
      Every school district must send families a yearly notice of their rights. When {pct}% of a school&apos;s students
      speak one language other than English, the notice must be in that language too. I checked whether each district posts it
      online in those languages, and whether a screen reader can read it.
    </>
  ),
  factsHeading: "What I found across California",
  languageRest: (required: string, one: boolean) => `of ${required} required ${one ? "language" : "languages"}: notice found online.`,
  countedPerDistrict: (found: string) =>
    `Counted per district: a district that owes Spanish and Vietnamese counts as 2. "${found}" means a 2026-27 or 2025-26 notice.`,
  notCheckedYet: (n: string): ReactNode => <>{n} not checked yet.</>,
  everyOtherLanguage: "Every other language",
  seeEachLanguage: "See each language",
  noLanguageDataRest: (districts: string) =>
    `of ${districts} districts have a 2025-26 or 2026-27 yearly parent rights notice I could find online.`,
  noLanguageData:
    "Which languages each district owes comes from the state's yearly count of the languages students speak. Those counts are not loaded into this version yet, so this page does not say which translations are missing.",
  splitFound: (found: string, required: string): ReactNode => <>{found} of {required} found</>,
  noneOwed: "None owed",
  readerOpened: (checked: string, tested: string) => `I opened ${checked} of these PDFs and ran the full test on ${tested}. `,
  readerTags: (opened: string, tagged: string, checked: string): ReactNode => (
    <>
      {opened}
      {tagged} of the {checked} have tags, which let a screen reader read them in
      order.
    </>
  ),
  whyNonePass: "Why none pass",
  whyMostFail: "Why most do not pass",
  fullTestRules: ": the full test has many small rules.",
  typicalFile: (n: string) => ` A typical file breaks ${n} of them.`,
  untitled: (untitled: string, checked: string) => ` ${untitled} of ${checked} have no title, so a screen reader reads out the file name.`,
  notRunYet: "The full screen reader test (PDF/UA) has not been run on this data yet.",
  notOpened: (n: number, count: string): ReactNode => (
    <>
      {`${count} ${n === 1 ? "more yearly notice was" : "more yearly notices were"}`} not opened: the district&apos;s
      website asked automated tools not to download {n === 1 ? "it" : "them"}.
    </>
  ),
  whyItMatters: (
    <>
      <strong>Why it matters.</strong> A blind parent&apos;s screen reader can turn an untagged PDF into a jumble, and a scanned one into silence. A parent
      who doesn&apos;t read English can&apos;t use an English-only notice. Either way, they may never learn the rights the notice is
      there to explain.
    </>
  ) as ReactNode,
  onlyYearly: (link: ReactNode): ReactNode => (
    <>
      These numbers count only the yearly parent rights notice.{" "}
      {link} shows how they fit with every other
      file I checked.
    </>
  ),
  howItWorks: "How it works",
  allHeading: "All districts by county",
  methodLink: "How the check works, and its limits",
  search: {
    ariaLabel: "District search",
    label: "Find your school district",
    hint: "Type a district, school, city or county name. Results show below as you type; Enter opens the first one.",
    placeholder: (example: string) => `For example: ${example}`,
    noMatches: "No matches. Try a shorter part of the name.",
    matches: (n: number, max: number) => `${n} ${n === 1 ? "match" : "matches"}${n > max ? `, showing the first ${max}` : ""}.`,
    schoolDistrict: "School district",
    schoolIn: (district: string) => `School in ${district}`,
  },
  bars: {
    caption: (total: string, one: boolean): ReactNode => (
      <>
        What I found for the {total} required {one ? "language" : "languages"}
      </>
    ),
    /** What a screen reader hears for one bar row: "Found: 195 languages (24%)". */
    srRow: (label: string, count: string, one: boolean, pct: number): string => `${label}: ${count} ${one ? "language" : "languages"} (${pct}%)`,
  },
  summary:
    "Fair Notice checks whether each California school district posts its yearly parent rights notice in the languages the law requires, and whether a screen reader can read it.",
  /** "Spanish: 167 of 677 found (25%)" for screen readers; the big percent comes first on screen. */
  splitSr: (label: string, found: string, required: string, pct: number): string => `${label}: ${found} of ${required} found (${pct}%)`,
  cantTellLine: (word: string, reasons: string, many: boolean): string =>
    `${word} means my tool could not settle it, not that the district failed. ${many ? "Most common reasons" : "The reason"}: ${reasons}.`,
  cantTellCause: {
    blocked: "the website blocked downloads",
    "no-year": "no school year on the file",
    "old-only": "only older notices posted",
    "handbook-without-notice": "a handbook without the notice",
    "old-copy": "only an older copy in that language",
    "language-unclear": "the file's language was unclear",
    "nothing-found": "no notice found on the site",
  } as Record<CantTellCause, string>,
};
