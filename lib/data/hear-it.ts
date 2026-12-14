// Picks one hard-to-read and one easier-to-read PDF for the "Hear it" side-by-side. Uses only stored checks; no fetching.
import type { DataSet, Notice, PdfCheck } from "@/lib/schema";

export type CheckedNotice = Notice & { pdf: PdfCheck };
export type HearItPair = {
  untagged: CheckedNotice;
  tagged: CheckedNotice;
  /** true when that example comes from another district because this one has none. */
  untaggedFromElsewhere: boolean;
  taggedFromElsewhere: boolean;
};

const RANK_KIND: Record<Notice["kind"], number> = { "annual-parent-rights": 0, handbook: 1, "uniform-complaint": 2, other: 3 };
const checked = (n: Notice): n is CheckedNotice => n.pdf !== null;
const isUntagged = (n: CheckedNotice) => !n.pdf.tagged;
const isTagged = (n: CheckedNotice) => n.pdf.tagged && n.pdf.hasText;
const failed = (n: CheckedNotice) => n.pdf.verapdf?.failedRules ?? Number.MAX_SAFE_INTEGER;
const misses = (n: CheckedNotice) => [n.pdf.hasText, n.pdf.langSet, n.pdf.titleSet].filter((x) => !x).length;

/** Best tagged example: the yearly notice first (that is the file a parent needs), then PDF/UA pass, language + title set, fewest failed rules. */
function bestTagged(list: CheckedNotice[]): CheckedNotice | null {
  const score = (n: CheckedNotice) => [RANK_KIND[n.kind], n.pdf.verapdf?.passed ? 0 : 1, misses(n), failed(n)];
  return pick(list.filter(isTagged), score);
}

/** Clearest untagged example: annual notice first, then most missing checks. */
function clearestUntagged(list: CheckedNotice[]): CheckedNotice | null {
  const score = (n: CheckedNotice) => [RANK_KIND[n.kind], -misses(n)];
  return pick(list.filter(isUntagged), score);
}

function pick(list: CheckedNotice[], score: (n: CheckedNotice) => number[]): CheckedNotice | null {
  const cmp = (a: CheckedNotice, b: CheckedNotice) => {
    const sa = score(a), sb = score(b);
    for (let i = 0; i < sa.length; i++) if (sa[i] !== sb[i]) return sa[i] - sb[i];
    return a.id.localeCompare(b.id);
  };
  return [...list].sort(cmp)[0] ?? null;
}

/** null when the district has no checked PDF at all (nothing of its own to compare). */
export function hearItPair(data: DataSet, districtCds: string): HearItPair | null {
  const all = data.notices.filter(checked);
  const own = all.filter((n) => n.districtCds === districtCds);
  if (own.length === 0) return null;
  const ownUntagged = clearestUntagged(own);
  const ownTagged = bestTagged(own);
  const untagged = ownUntagged ?? clearestUntagged(all);
  const tagged = ownTagged ?? bestTagged(all);
  if (!untagged || !tagged) return null;
  return { untagged, tagged, untaggedFromElsewhere: !ownUntagged, taggedFromElsewhere: !ownTagged };
}
