import { formatNumber, formatPercent } from "@/lib/content/format";
import { ALT_CROSS_CHECK } from "@/lib/content/pdf-features-check";
import { citedNoticePdfs, pdfFeatureCounts } from "@/lib/data/pdf-features";
import { ALT_STATUSES, type DataSet } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

type Row = { label: string; x: number; base: number };

/** True when real (not made-up) data carries read PDF features, so the section and its contents link can show. */
export function hasPdfFeatures(data: DataSet): boolean {
  return !data.manifest.madeUp && pdfFeatureCounts(citedNoticePdfs(data.notices)).read > 0;
}

/** Statewide count of key PDF features over the yearly parent rights PDFs that were opened. Nothing renders without them. */
export function PdfFeaturesSection({ data, locale }: { data: DataSet; locale: Locale }) {
  if (!hasPdfFeatures(data)) return null;
  const c = pdfFeatureCounts(citedNoticePdfs(data.notices));
  const w = getMessages(locale).research.pdf;
  const n = (x: number) => formatNumber(x, locale);
  const groups: { heading: string; rows: Row[] }[] = [
    {
      heading: w.basicsHeading,
      rows: (["tagged", "langSet", "titleSet", "hasText"] as const).map((k) => ({ label: w.basics[k], x: c[k], base: c.files })),
    },
    {
      heading: w.tagsHeading,
      rows: [
        { label: w.tags.headings, x: c.headings, base: c.read },
        { label: w.tags.lists, x: c.lists, base: c.read },
        { label: w.tags.tables, x: c.tables, base: c.read },
        { label: w.tags.tablesWithHeaderCells, x: c.tablesWithHeaderCells, base: c.tables },
        { label: w.tags.links, x: c.links, base: c.read },
      ],
    },
    { heading: w.altHeading, rows: ALT_STATUSES.map((k) => ({ label: w.alt[k], x: c.alt[k], base: c.read })) },
  ];
  return (
    <section aria-labelledby="pdf-heading" id="pdf" className="scroll-mt-6 space-y-4">
      <h2 id="pdf-heading" className="text-3xl sm:text-4xl">{w.heading}</h2>
      <p className="max-w-[65ch]">{w.intro(n(c.files))}</p>
      <div role="region" aria-label={w.caption(n(c.files))} tabIndex={0} className="overflow-x-auto rounded-lg bg-card focus-visible:outline-3">
        <table className="w-full min-w-[30rem] text-lg">
          <caption className="sr-only">{w.caption(n(c.files))}</caption>
          <thead className="bg-muted">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">{w.cols.feature}</th>
              <th scope="col" className="px-4 py-3 text-right">{w.cols.files}</th>
              <th scope="col" className="px-4 py-3 text-right">{w.cols.share}</th>
            </tr>
          </thead>
          {groups.map((g) => (
            <tbody key={g.heading}>
              <tr className="bg-muted/60"><th scope="rowgroup" colSpan={3} className="px-4 py-2 text-left font-semibold">{g.heading}</th></tr>
              {g.rows.map((r) => (
                <tr key={r.label} className="even:bg-muted/50">
                  <th scope="row" className="px-4 py-3 text-left font-normal">{r.label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{w.ofText(n(r.x), n(r.base))}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r.base > 0 ? formatPercent((r.x / r.base) * 100) : "–"}</td>
                </tr>
              ))}
            </tbody>
          ))}
        </table>
      </div>
      <p className="max-w-[65ch]">{w.how}</p>
      <p className="max-w-[65ch]">{w.crossCheck(n(ALT_CROSS_CHECK.same), n(ALT_CROSS_CHECK.tested), ALT_CROSS_CHECK.rule)}</p>
      <p className="max-w-[65ch]">{w.limits}</p>
      <p className="max-w-[65ch] text-muted-foreground">{w.docs}</p>
    </section>
  );
}
