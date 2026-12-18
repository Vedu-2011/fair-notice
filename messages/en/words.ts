// Data words: verdicts, file status words, kinds of file and language names. Every page that shows one of these gets it
// from here, so the two languages can never drift apart.
import type { Notice, Verdict } from "@/lib/schema";
import type { AccessStatus } from "@/lib/data/notice-view";

export const words = {
  verdict: { Found: "Found", "Not found online": "Not found online", "Can't tell": "Can't tell" } as Record<Verdict, string>,
  foundLinkOnly: "Found (link only)",
  notCheckedYet: "Not checked yet",
  /** Said next to a link-only "Found" wherever there is room. */
  linkOnlyNote: "I could not open the file. A link on the district's page names the language and the school year.",
  access: {
    readable: "Readable",
    partly: "Partly readable",
    "not-readable": "Not readable",
    "not-checked": "Not checked",
    "web-page": "Web page",
  } as Record<AccessStatus, string>,
  kind: {
    "annual-parent-rights": "yearly parent rights notice",
    handbook: "family handbook",
    "uniform-complaint": "complaint procedures notice",
    other: "document",
  } as Record<Notice["kind"], string>,
  noLanguage: "Language not identified",
  /** A language name as the data writes it ("Spanish", "Chinese (Simplified)"), for a heading, table cell or list. */
  language: (name: string): string => name,
  /** The same name in the middle of a sentence. English keeps the capital letter. */
  languageInSentence: (name: string): string => name,
};
