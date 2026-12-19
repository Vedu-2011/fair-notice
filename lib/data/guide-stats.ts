// The numbers on a parent guide, read from the published data (never typed in by hand).
import { getData } from "@/lib/data/load";
import { languageTables } from "@/lib/data/languages";
import type { GuideMeta } from "@/lib/content/parent-guides";

export type GuideStats = {
  schools: number;
  districts: number;
  found: number;
  notFound: number;
  /** "Can't tell" plus pairs not checked yet: to a parent both mean "no answer". */
  cantTell: number;
  /** Day the check started and ended, as ISO strings. */
  from: string;
  to: string;
  year: string;
};

/** null when the language data is still pending, nobody owes this language, or the data is the made-up sample set (never show made-up counts as real). */
export function guideStats(guide: Pick<GuideMeta, "dataLanguage">): GuideStats | null {
  const data = getData();
  const tables = languageTables(data);
  const row = tables?.languages.find((l) => l.language === guide.dataLanguage);
  if (data.manifest.madeUp || !row || !data.manifest.languageDataYear) return null;
  return {
    schools: row.schools,
    districts: row.districts,
    found: row.counts.Found,
    notFound: row.counts["Not found online"],
    cantTell: row.counts["Can't tell"] + row.counts.notChecked,
    from: data.manifest.checkedFrom,
    to: data.manifest.checkedTo,
    year: data.manifest.languageDataYear,
  };
}
