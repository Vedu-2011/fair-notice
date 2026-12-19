// Words for the one-page printable summary of a district (/district/[cds]/print). Plain words, "I" not "we".

export const print = {
  /** Spanish only: how the translation was made. Empty in English, so nothing renders. */
  translationNote: "",
  metaTitle: (name: string): string => `One-page summary: ${name}`,
  metaNotFound: "District not found",
  eyebrow: "Fair Notice · one-page summary",
  /** Screen only, above the sheet. */
  screen: {
    back: "Back to the full page",
    hint: "This page is made to print on one sheet of paper. To keep a file instead, choose Save as PDF in the print window.",
    printButton: "Print this page",
  },
  owed: {
    heading: "Languages this district must use",
    intro: (threshold: number, year: string | null): string =>
      `A language is required when at least one school has ${threshold}% or more of its students speaking it${year ? ` (state counts for ${year})` : ""}.`,
    language: "Language",
    posted: "Notice posted online?",
    plain: "Plain PDF checks",
    schoolCount: (n: number): string => `${n} ${n === 1 ? "school" : "schools"}`,
    /** In the "plain PDF checks" column. */
    plainPassed: (passed: number): string => `${passed} of 3 pass`,
    webPage: "Web page",
    notChecked: "Not checked",
    noFile: "No file found",
    pending: "The state's language counts are not loaded yet, so I can't say which languages are required.",
  },
  found: {
    heading: "What I found",
    aiNote: "Some answers lean on an AI label. How I checked those is on the How it works page.",
  },
  checks: {
    heading: "The three plain PDF checks",
    intro: "A screen reader needs three things from a PDF. Each one is a yes or no that I can see in the file:",
    items: [
      "Tags, so the text is read in the right order.",
      "A title, so the file has a name a screen reader can say.",
      "The language it is written in, so it is read in the right voice.",
    ],
  },
  letter: {
    heading: "A request you can hand in",
    intro: "Give this to the school office, or send it by email. Fill in the blank lines first.",
    machineWords: "Machine-translated. Code checked that it uses common words of this language. No person has checked the wording.",
    machineText: "Machine-translated. Code checked that it is written in this language. No person has checked the wording.",
    others: "The same request in other languages is on the full page.",
  },
  source: {
    heading: "Where this comes from",
    checked: (date: string): string => `District websites checked through ${date}.`,
    counts: (year: string): string => `Language counts: California Department of Education, ${year} school year.`,
    rules: "The law: California Education Code 48985 and California Code of Regulations, title 5, section 11316.",
    fullPage: "Every file, picture and link for this district:",
    madeUp: "This is made-up sample data.",
  },
};
