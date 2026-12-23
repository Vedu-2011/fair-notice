/** The paper fan: one sheet per language, all values from one district's real data and already in the page's language. */
export type FanTone = "missing" | "unknown" | "found";
export interface FanSheet {
  name: string;
  /** The district the sheet belongs to. */
  from: string;
  /** English: how many pages. Owed languages: at how many schools. */
  detail: string;
  label: string;
  tone: FanTone;
  /** The blurred first page (public/thumbs), only for a notice that was found. */
  src: string | null;
}
export interface Fan {
  sheets: FanSheet[];
  /** Heading over the checks: "English PDF". */
  checksTitle: string;
  /** The three plain checks on the English PDF. */
  checks: { label: string; ok: boolean }[];
}
