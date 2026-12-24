// The one district the home page opens with. Every number in the story is read from the published data, never typed in.
import { districtView, type DistrictView } from "@/lib/data/derive";
import { districtAnswer } from "@/lib/data/notice-view";
import type { DataSet, Notice } from "@/lib/schema";

/** Irvine Unified: owes Chinese and Spanish, and posts its yearly notice only in English. */
export const LEAD_DISTRICT_CDS = "30736500000000";

export type LeadStory = {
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
    name: view.district.name,
    owed: view.required
      .map((r) => ({ language: r.language, schools: r.schools.length }))
      .sort((a, b) => b.schools - a.schools || a.language.localeCompare(b.language)),
    englishYear: english.notice.schoolYear,
    pages: pdf.pages,
    tagged: pdf.tagged,
  };
}

export type HomeExample = { district: DistrictView["district"]; required: DistrictView["required"]; english: Notice };

/**
 * The checked district pictured on the first screen: Irvine, or (sample data) the first district by name that owes a language
 * and has a current English notice. Its verdict is shown as it stands, whatever it is, so this stays true after a new crawl.
 * If Irvine is in the data but can no longer be pictured, there is no example: another district is never put there by accident.
 */
export function homeExample(data: DataSet, cds = LEAD_DISTRICT_CDS): HomeExample | null {
  const byName = [...data.districts].sort((a, b) => a.name.localeCompare(b.name));
  const lead = byName.filter((d) => d.cds === cds);
  const order = lead.length > 0 ? lead : byName;
  for (const d of order) {
    const rows = districtAnswer(data.notices.filter((n) => n.districtCds === d.cds)).rows;
    const english = rows.find((r) => r.language === "English")?.notice;
    if (!english) continue;
    const view = districtView(data, d.cds);
    if (view && view.required.length > 0) return { district: view.district, required: view.required, english };
  }
  return null;
}
