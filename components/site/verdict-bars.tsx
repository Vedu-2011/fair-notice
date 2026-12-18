import { StatusMark, type MarkShape } from "@/components/site/status-mark";
import { formatNumber } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

type Row = { label: string; count: number; mark: MarkShape; fill: string; text: string };

/**
 * Found / Not found online / Can't tell as three labelled bars, one per row, all on the same 0-to-total scale.
 * The words and numbers are real text (they zoom and copy); a screen reader hears one short sentence per row instead, and the bars are hidden from it.
 */
type BarsProps = { found: number; notFound: number; cantTell: number; total: number; captionId: string; locale?: Locale };

export function VerdictBars({ found, notFound, cantTell, total, captionId, locale = "en" }: BarsProps) {
  const { words, home } = getMessages(locale);
  const v = words.verdict;
  const rows: Row[] = [
    { label: v.Found, count: found, mark: "check", fill: "var(--found)", text: "text-found" },
    { label: v["Not found online"], count: notFound, mark: "cross", fill: "var(--ink)", text: "text-ink" },
    { label: v["Can't tell"], count: cantTell, mark: "question", fill: "var(--unknown)", text: "text-unknown" },
  ];
  return (
    <figure aria-labelledby={captionId} className="space-y-4">
      <figcaption id={captionId} className="text-lg font-semibold">
        {home.bars.caption(formatNumber(total, locale), total === 1)}
      </figcaption>
      <ul className="space-y-4">
        {rows.map((r) => {
          const share = total > 0 ? r.count / total : 0;
          return (
            <li key={r.label} className="space-y-1">
              <span className="sr-only">{home.bars.srRow(r.label, formatNumber(r.count, locale), r.count === 1, sharePercent(r.count, total))}</span>
              <p aria-hidden="true" className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg">
                <span className={`inline-flex items-center gap-2 font-semibold ${r.text}`}>
                  <StatusMark shape={r.mark} />
                  {r.label}
                </span>
                <span className="tabular-nums">
                  <strong>{formatNumber(r.count, locale)}</strong> ({sharePercent(r.count, total)}%)
                </span>
              </p>
              <svg aria-hidden="true" focusable="false" viewBox="0 0 100 4" preserveAspectRatio="none" className="block h-4 w-full">
                <rect x="0" y="0" width="100" height="4" fill="var(--muted)" />
                <rect x="0" y="0" width={Math.max(share * 100, r.count > 0 ? 0.6 : 0)} height="4" fill={r.fill} />
              </svg>
            </li>
          );
        })}
      </ul>
    </figure>
  );
}

/** One thin bar split into Found / Not found online / Can't tell. Decoration only: the table cells next to it hold the numbers. */
export function MiniStack({ found, notFound, cantTell }: { found: number; notFound: number; cantTell: number }) {
  const total = found + notFound + cantTell;
  if (total === 0) return null;
  const parts = [
    { w: (found / total) * 100, fill: "var(--found)" },
    { w: (notFound / total) * 100, fill: "var(--ink)" },
    { w: (cantTell / total) * 100, fill: "var(--unknown)" },
  ];
  const starts = parts.map((_, i) => parts.slice(0, i).reduce((sum, p) => sum + p.w, 0));
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 100 3" preserveAspectRatio="none" className="mt-2 block h-2 w-full max-w-40">
      {parts.map((p, i) => (p.w > 0 ? <rect key={i} x={starts[i]} y="0" width={p.w} height="3" fill={p.fill} stroke="var(--background)" strokeWidth="1.2" vectorEffect="non-scaling-stroke" /> : null))}
    </svg>
  );
}
