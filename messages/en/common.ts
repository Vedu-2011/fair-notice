// Words every page shares: the frame around each page (skip link, header, footer, banner, 404).
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";

export const common = {
  siteName: "Fair Notice",
  description:
    "Checks whether California school districts post required parent notices in the languages their families speak, and whether screen readers can read them.",
  skipLink: "Skip to main content",
  tagline: "California parent notices, checked district by district",
  navLabel: "Main",
  menu: "Menu",
  nav: { home: "Find a district", languages: "By language", method: "How it works", research: "For researchers" },
  /** The language switch. Each choice is written in its own language. */
  switchLabel: "Language",
  notTheWholeStory: NOT_THE_WHOLE_STORY,
  /** Shown on phones above a table that is wider than the screen. */
  swipeHint: "Swipe the table sideways to see every column.",
  /** The picture a link preview shows (Open Graph). The numbers come from the data. */
  share: {
    alt: "Fair Notice: how many required parent notice languages California school districts post online",
    found: (found: string, required: string) => `${found} of ${required}`,
    line: "required languages: parent rights notice found online.",
    note: "Posting online is not the only way a district can send the notice.",
  },
  footer: {
    languageCounts: "Language counts",
    languageSource: (madeUp: boolean, year: string) =>
      `${madeUp ? "Made-up numbers" : "California Department of Education"}, ${year} school year`,
    notLoaded: "Not loaded yet",
    websitesChecked: "District websites checked",
    published: "Data published",
    download: "Download the data (CSV)",
    /** "December 12, 2026 to December 13, 2026" */
    dateRange: (from: string, to: string) => `${from} to ${to}`,
    madeUp: "This is made-up sample data.",
    // Spanish only: says the translation had AI help. Empty in English, so nothing renders.
    translationNote: "",
  },
  sampleBanner: "Made-up sample data. These districts are not real. The real check is still being built.",
  notFound: {
    title: "Page not found",
    body: "That page or district is not in Fair Notice.",
    back: "Go back to search",
  },
};
