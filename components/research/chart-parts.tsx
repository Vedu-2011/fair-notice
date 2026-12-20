import type { ReactNode } from "react";

/**
 * The shell every /research chart shares.
 * - The picture is one image to a screen reader: it is named by the title and described by a text alternative (the whole chart in words).
 * - The same numbers sit in a real table, open to the keyboard, under the picture.
 * - Words and numbers are drawn as text (they zoom, copy and print); the SVG bars only add length.
 */
export function ChartFigure({
  id,
  title,
  alt,
  source,
  tableToggle,
  table,
  children,
}: {
  id: string;
  title: string;
  alt: string;
  source: string;
  tableToggle?: string;
  table?: ReactNode;
  children: ReactNode;
}) {
  return (
    <figure className="space-y-4 rounded-[3px] bg-card p-4 sm:p-6">
      <figcaption id={`${id}-title`} className="text-xl font-semibold sm:text-2xl">{title}</figcaption>
      <div role="img" aria-labelledby={`${id}-title`} aria-describedby={`${id}-alt`} className="space-y-4">
        {children}
      </div>
      <p id={`${id}-alt`} hidden>{alt}</p>
      {table && tableToggle ? (
        <details className="rounded-[3px] bg-wall">
          <summary className="cursor-pointer px-4 py-3 text-lg font-semibold">{tableToggle}</summary>
          <div className="px-2 pb-3 sm:px-4">{table}</div>
        </details>
      ) : null}
      <p className="max-w-[65ch] text-base text-muted-foreground">{source}</p>
    </figure>
  );
}

/** A scrollable, keyboard-reachable table: first column is the row header. Numbers are right-aligned. */
export function DataTable({ caption, head, rows, minWidth = "28rem", footRow }: { caption: string; head: string[]; rows: string[][]; minWidth?: string; footRow?: string[] }) {
  const cell = (c: string, i: number, key: string) =>
    i === 0 ? <th key={key} scope="row" className="px-4 py-3 text-left font-semibold">{c}</th> : <td key={key} className="px-4 py-3 text-right tabular-nums">{c}</td>;
  return (
    <div role="region" aria-label={caption} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
      <table className="w-full text-lg" style={{ minWidth }}>
        <caption className="sr-only">{caption}</caption>
        <thead className="bg-door text-on-door">
          <tr>
            {head.map((h, i) => (
              <th key={h} scope="col" className={i === 0 ? "px-4 py-3 text-left" : "px-4 py-3 text-right"}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r[0]} className="even:bg-wall">{r.map((c, i) => cell(c, i, `${r[0]}|${i}`))}</tr>
          ))}
        </tbody>
        {footRow ? (
          <tfoot>
            <tr className="bg-accent font-semibold">{footRow.map((c, i) => cell(c, i, `foot|${i}`))}</tr>
          </tfoot>
        ) : null}
      </table>
    </div>
  );
}

const MIN_SEGMENT = 0.8;

/** Widths that add to 100, with a sliver kept for any part above zero so a tiny count never disappears. */
export function segmentWidths(counts: readonly number[]): number[] {
  const total = counts.reduce((a, b) => a + b, 0);
  if (total <= 0) return counts.map(() => 0);
  const raw = counts.map((c) => (c > 0 ? Math.max((c / total) * 100, MIN_SEGMENT) : 0));
  const sum = raw.reduce((a, b) => a + b, 0);
  return raw.map((w) => (w / sum) * 100);
}

/** One bar split into parts (fills are CSS variables). Decoration: the numbers next to it carry the meaning. */
export function StackedBar({ counts, fills }: { counts: readonly number[]; fills: readonly string[] }) {
  const widths = segmentWidths(counts);
  const starts = widths.map((_, i) => widths.slice(0, i).reduce((a, b) => a + b, 0));
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 100 4" preserveAspectRatio="none" className="block h-5 w-full">
      <rect x="0" y="0" width="100" height="4" fill="var(--muted)" />
      {widths.map((w, i) =>
        w > 0 ? <rect key={i} x={starts[i]} y="0" width={w} height="4" fill={fills[i]} stroke="var(--card)" strokeWidth="1.5" vectorEffect="non-scaling-stroke" /> : null,
      )}
    </svg>
  );
}

/** One bar from 0 to its share of the scale (0 to 1). */
export function ShareBar({ share, fill }: { share: number; fill: string }) {
  const w = Math.min(Math.max(share, 0), 1) * 100;
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 100 4" preserveAspectRatio="none" className="block h-4 w-full">
      <rect x="0" y="0" width="100" height="4" fill="var(--muted)" />
      {w > 0 ? <rect x="0" y="0" width={Math.max(w, MIN_SEGMENT)} height="4" fill={fill} /> : null}
    </svg>
  );
}
