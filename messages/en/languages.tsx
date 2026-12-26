// Words for the languages page. Filled from the page itself, word for word.
import type { ReactNode } from "react";

export const languages = {
  title: "By language",
  noData:
    "Which languages each district owes comes from the state's yearly count of the languages students speak. Those counts are not loaded into this version yet, so this page has nothing to show.",
  findDistrict: "Find a district",
  intro: (pct: number, year: string | null): ReactNode => (
    <>
      A district owes a language when at least one of its schools has {pct}% or more students who speak it
      {year ? ` (state counts for ${year})` : ""}. For each language: how many
      districts owe it, and in how many I found the yearly parent rights notice in that language on the website of the district or one of its schools.
    </>
  ),
  eachHeading: "Each language",
  eachCaption: "Districts that owe each language, and what I found on their websites",
  colLanguage: "Language",
  colDistrictsOwe: "Districts that owe it",
  colStudents: "Students who speak it, at those schools",
  /** The note under the table. The three verdict words come in already styled. */
  barNote: (found: ReactNode, notFound: ReactNode, cantTell: ReactNode, pct: number, notChecked: string | null): ReactNode => (
    <>
      The thin bar under each language shows the same three counts:{" "}
      {found}, {notFound} and{" "}
      {cantTell}. &quot;Students who speak it&quot; adds up English learners and students who became fluent in English, at the schools that reach{" "}
      {pct}%. Mandarin and Cantonese count together as Chinese, because the notice is written in Chinese.
      {notChecked ? ` ${notChecked} not checked yet, so a row's three counts can add up to less than its districts.` : ""}
    </>
  ),
  /** [one, many] for the "not checked yet" count in the note. */
  pair: ["district and language pair was", "district and language pairs were"] as [string, string],
  whichHeading: "Which districts",
  whichIntro: "Open a language to see every district that owes it and what I found.",
  district: ["district", "districts"] as [string, string],
  county: (county: string): ReactNode => <>{county} County</>,
  countyHeading: "By county",
  countyIntro: (counties: string): ReactNode => (
    <>
      {counties} at least one district that owes a language besides English. Each
      row counts district and language pairs: a district that owes Spanish and Vietnamese counts twice.
    </>
  ),
  /** [one, many] for the count at the start of countyIntro. */
  countyHas: ["county has", "counties have"] as [string, string],
  countyCaption: "Language pairs owed in each county, and what I found",
  colCounty: "County",
  colDistrictsOweAny: "Districts that owe a language",
  colPairs: "District and language pairs",
  /** "3 of 12" */
  ofTotal: (a: string, b: string): ReactNode => <>{a} of {b}</>,
  /** The closing box. Kept as one text node after the shared sentence, like the original page. */
  closing: (notTheWholeStory: string, notFound: string): ReactNode => (
    <>
      {notTheWholeStory}
      {` "${notFound}" means I did not find it on the website. The district may still send it on paper or by app.`}
    </>
  ),
};
