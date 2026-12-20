import { sharePercent } from "@/lib/data/languages";

export type RightRow = { label: string; right: number; of: number };

type RightChartProps = {
  title: string;
  rows: RightRow[];
  testCol: string;
  rightCol: string;
  /** "27 of 27 (100%)" in the page's language and number format. */
  say: (right: number, of: number, pct: number) => string;
};

/**
 * One bar per check: how often an answer was right. Built as a real table (caption, row headers, the numbers in
 * words), so a screen reader reads the table and the bars are only a picture of the numbers beside them.
 * Every bar runs on the same 0 to 100% track, so lengths compare across rows and across the two charts.
 */
export function RightChart({ title, rows, testCol, rightCol, say }: RightChartProps) {
  const shown = rows.filter((r) => r.of > 0);
  if (shown.length === 0) return null;
  return (
    <table className="w-full table-fixed text-lg">
      <caption className="pb-3 text-left font-display text-xl font-semibold">{title}</caption>
      <colgroup>
        <col className="w-[44%] sm:w-[40%]" />
        <col />
      </colgroup>
      <thead className="sr-only">
        <tr>
          <th scope="col">{testCol}</th>
          <th scope="col">{rightCol}</th>
        </tr>
      </thead>
      <tbody>
        {shown.map((r) => {
          const pct = sharePercent(r.right, r.of);
          return (
            <tr key={r.label}>
              <th scope="row" className="py-2 pr-4 text-left align-middle text-base font-normal">
                {r.label}
              </th>
              <td className="py-2 align-middle">
                <span className="flex flex-col gap-1 sm:flex-row sm:items-center sm:gap-3">
                  <span className="whitespace-nowrap font-semibold tabular-nums sm:order-2 sm:min-w-[8.5rem] sm:shrink-0">{say(r.right, r.of, pct)}</span>
                  <span aria-hidden="true" className="relative block h-3 w-full rounded-full bg-muted sm:order-1 sm:min-w-0 sm:flex-1">
                    <span className="absolute inset-y-0 left-0 rounded-full bg-primary" style={{ width: `${pct}%` }} />
                  </span>
                </span>
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}
