// One row per California county for the home map and the county list: how many required languages it owes, how many
// I found online, and which color step that share falls in. Pure: counted from languageTables(), never typed in.
import type { CountyRow } from "@/lib/data/languages";
import { sharePercent } from "@/lib/data/languages";

/** Color steps, light to dark: the share of required languages found online. Checked with the dataviz palette validator. */
export const SHARE_STEPS = [
  { min: 0, max: 0, fill: "#8fb4aa" },
  { min: 1, max: 24, fill: "#66998c" },
  { min: 25, max: 49, fill: "#417a6d" },
  { min: 50, max: 74, fill: "#225b51" },
  { min: 75, max: 100, fill: "#0b3d37" },
] as const;

/** Counties that owe fewer languages than this can swing a whole step on one answer; the page says so. */
export const SMALL_COUNTY_PAIRS = 5;

export type CountyShare = {
  county: string;
  /** Anchor id of the county's row in the list ("county-san-luis-obispo"). */
  id: string;
  districts: number;
  /** Districts that owe at least one language besides English. */
  districtsOwing: number;
  /** Required (district, language) pairs. 0 = no school reaches 15% in one language besides English. */
  required: number;
  found: number;
  /** Whole percent found, or null when nothing is owed. */
  percent: number | null;
  /** Index into SHARE_STEPS, or null when nothing is owed. */
  step: number | null;
};

export const countyId = (county: string) => `county-${county.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;

export function stepFor(percent: number): number {
  const i = SHARE_STEPS.findIndex((s) => percent >= s.min && percent <= s.max);
  return i === -1 ? SHARE_STEPS.length - 1 : i;
}

export function countyShares(counties: CountyRow[]): CountyShare[] {
  return counties.map((c) => {
    const percent = c.pairs > 0 ? sharePercent(c.counts.Found, c.pairs) : null;
    return {
      county: c.county,
      id: countyId(c.county),
      districts: c.districts,
      districtsOwing: c.districtsOwing,
      required: c.pairs,
      found: c.counts.Found,
      percent,
      step: percent === null ? null : stepFor(percent),
    };
  });
}
