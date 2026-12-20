// The one district the home page opens with. Every number in the story is read from the published data, never typed in.
import { districtView, type RequiredLanguage } from "@/lib/data/derive";
import { districtAnswer } from "@/lib/data/notice-view";
import type { DataSet, Notice } from "@/lib/schema";

/** Irvine Unified: owes Chinese and Spanish, and posts its yearly notice only in English. */
export const LEAD_DISTRICT_CDS = "30736500000000";

export type LeadStory = {
  cds: string;
  name: string;
  /** Required languages with how many schools reach 15% for each, most schools first. */
  owed: { language: string; schools: number }[];
  englishYear: string;
  pages: number;
  tagged: boolean;
};

/**
 * The story only runs while it is still true: every required language Not found online, no copy in any other language, and a current English PDF on file.
 * Anything else (sample data, a new crawl that finds a translation) returns null and the home page skips the story.
 */
export function leadStory(data: DataSet, cds = LEAD_DISTRICT_CDS): LeadStory | null {
  const view = districtView(data, cds);
  if (!view || view.required.length === 0) return null;
  if (!view.required.every((r) => r.finding?.verdict === "Not found online")) return null;
  const rows = districtAnswer(data.notices.filter((n) => n.districtCds === cds)).rows;
  // "Only in English" must be literally true: any posted copy in another language (required or not) drops the story.
  if (rows.some((r) => r.language !== "English")) return null;
  const english = rows.find((r) => r.language === "English");
  const pdf = english?.notice.pdf;
  if (!english || !pdf || !english.notice.schoolYear) return null;
  return {
    cds,
    name: view.district.name,
    owed: view.required
      .map((r) => ({ language: r.language, schools: r.schools.length }))
      .sort((a, b) => b.schools - a.schools || a.language.localeCompare(b.language)),
    englishYear: english.notice.schoolYear,
    pages: pdf.pages,
    tagged: pdf.tagged,
  };
}

/** The district the home hero shows as sheets on a door: its English notice next to every language it owes. */
export type DoorView = {
  cds: string;
  name: string;
  english: Notice | null;
  /** Required languages, most schools first (the same order as the story). */
  required: RequiredLanguage[];
};

function doorFor(data: DataSet, cds: string): DoorView | null {
  const view = districtView(data, cds);
  if (!view || view.required.length === 0) return null;
  const english = districtAnswer(data.notices.filter((n) => n.districtCds === cds)).rows.find((r) => r.language === "English")?.notice ?? null;
  const required = [...view.required].sort((a, b) => b.schools.length - a.schools.length || a.language.localeCompare(b.language));
  return { cds, name: view.district.name, english, required };
}

/**
 * The lead district while its story is still true (live data: Irvine Unified). Otherwise (sample data, or a new crawl) the
 * first district with an English notice on file and at least one language Not found online, so the hero always shows real
 * rows from the data it was built with. Null when no district fits.
 */
export function doorDistrict(data: DataSet, cds = LEAD_DISTRICT_CDS): DoorView | null {
  if (leadStory(data, cds)) return doorFor(data, cds);
  for (const d of data.districts) {
    const door = doorFor(data, d.cds);
    if (door?.english && door.required.some((r) => r.finding?.verdict === "Not found online")) return door;
  }
  return null;
}
