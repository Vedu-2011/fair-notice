// The one expert quote on the site. Quoted with permission, word for word: never edit the text.
// Source: Royce Kimmons's email to Vedhanth, Dec 17, 2026 (permission given in the same email thread).
export const KIMMONS_QUOTE = {
  text: "Some checks can be determined with strong reliability (such as the Flesch-Kincaid reading level or whether an alt text for an image exists), while others are more subjective",
  name: "Royce Kimmons, PhD",
  org: "Brigham Young University",
} as const;

// The paper behind leading with three plain PDF checks. Checked against Crossref (doi 10.1145/2993420), Dec 18, 2026.
// It is cited, not quoted, and its author is not described as someone who advised me.
export const LAZAR_2017 = {
  text: "Lazar, J., et al. (2017). Making the Field of Computing More Inclusive. Communications of the ACM, 60(3), 50–59.",
  doi: "10.1145/2993420",
  url: "https://doi.org/10.1145/2993420",
} as const;

// Duff Johnson's two quotes. Word for word, never edit. He reviewed these exact sentences and the credit line
// and approved them by email on Dec 23, 2026 ("Those quotes are fine"). Source: his email to Vedhanth, Dec 18, 2026.
export const DUFF_QUOTES = {
  texts: [
    "I applaud your efforts to hold these agencies to account for accessible content!",
    "Equally, the number of failures reported by an automated validator is not, by itself, a reliable measure of the document's accessibility. A single failure can render a document unusable, while dozens of technical failures might have little immediately discernible effect.",
  ],
  credit: "Duff Johnson, CEO, PDF Association (email to the author, December 2026)",
} as const;
