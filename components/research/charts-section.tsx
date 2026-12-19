import { StatusMark } from "@/components/site/status-mark";
import { ChartFigure, DataTable, ShareBar, StackedBar } from "@/components/research/chart-parts";
import { formatNumber } from "@/lib/content/format";
import { languageVerdictChart, studentsNotFoundChart, type LanguageVerdictRow } from "@/lib/data/research-charts";
import type { DataSet } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const FOUND = "var(--found)";
const NOT_FOUND = "var(--ink)";
const CANT_TELL = "var(--unknown)";

/** True when the language tables are ready, so there is something to draw. */
export function hasResultCharts(data: DataSet): boolean {
  const chart = languageVerdictChart(data);
  return chart !== null && chart.totals.pairs > 0;
}

const manifestNumber = (data: DataSet, key: string): number | null => {
  const v = data.manifest.summary?.[key];
  return typeof v === "number" ? v : null;
};

function Legend({ locale }: { locale: Locale }) {
  const v = getMessages(locale).words.verdict;
  const items = [
    { label: v.Found, shape: "check", text: "text-found" },
    { label: v["Not found online"], shape: "cross", text: "text-ink" },
    { label: v["Can't tell"], shape: "question", text: "text-unknown" },
  ] as const;
  return (
    <ul className="flex flex-wrap gap-x-6 gap-y-1 text-base">
      {items.map((i) => (
        <li key={i.label} className={`inline-flex items-center gap-2 font-semibold ${i.text}`}>
          <StatusMark shape={i.shape} />
          {i.label}
        </li>
      ))}
    </ul>
  );
}

function VerdictChart({ data, locale }: { data: DataSet; locale: Locale }) {
  const chart = languageVerdictChart(data);
  if (!chart) return null;
  const { research, words } = getMessages(locale);
  const w = research.charts;
  const v = words.verdict;
  const n = (x: number) => formatNumber(x, locale);
  const name = (r: LanguageVerdictRow) => (r.language === null ? w.verdicts.other(n(r.languageCount)) : words.language(r.language));
  const rows = chart.rows.map((r) => ({ r, name: name(r) }));
  const alt = w.verdicts.alt(
    n(chart.totals.pairs),
    rows.map(({ r, name: label }) => w.verdicts.altRow(label, w.verdicts.pairsUnit(n(r.pairs), r.pairs === 1), n(r.found), n(r.notFound), n(r.cantTell))).join(" "),
  );
  const table = (
    <DataTable
      caption={w.verdicts.caption}
      head={[w.verdicts.cols.language, w.verdicts.cols.pairs, v.Found, v["Not found online"], v["Can't tell"]]}
      rows={rows.map(({ r, name: label }) => [label, n(r.pairs), n(r.found), n(r.notFound), n(r.cantTell)])}
      footRow={[w.students.total, n(chart.totals.pairs), n(chart.totals.found), n(chart.totals.notFound), n(chart.totals.cantTell)]}
      minWidth="36rem"
    />
  );
  return (
    <div className="space-y-3">
      <ChartFigure
        id="chart-verdicts"
        title={w.verdicts.title(n(chart.totals.pairs))}
        alt={alt}
        source={w.source(w.verdicts.sources(data.manifest.languageDataYear ?? ""))}
        tableToggle={w.tableToggle}
        table={table}
      >
        <p className="text-base">{w.verdicts.legend}</p>
        <Legend locale={locale} />
        <ul className="space-y-5">
          {rows.map(({ r, name: label }) => (
            <li key={label} className="space-y-1">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg">
                <span className="font-semibold">{label}</span>
                <span className="tabular-nums">{w.verdicts.pairsUnit(n(r.pairs), r.pairs === 1)}</span>
              </p>
              <StackedBar counts={[r.found, r.notFound, r.cantTell]} fills={[FOUND, NOT_FOUND, CANT_TELL]} />
              <p className="flex flex-wrap gap-x-5 gap-y-1 text-base tabular-nums">
                <span className="inline-flex items-center gap-1.5 text-found"><StatusMark shape="check" />{n(r.found)}</span>
                <span className="inline-flex items-center gap-1.5 text-ink"><StatusMark shape="cross" />{n(r.notFound)}</span>
                <span className="inline-flex items-center gap-1.5 text-unknown"><StatusMark shape="question" />{n(r.cantTell)}</span>
              </p>
            </li>
          ))}
        </ul>
      </ChartFigure>
      {chart.totals.cantTell > 0 && chart.totals.cantTell >= chart.totals.found && chart.totals.cantTell >= chart.totals.notFound ? <p className="max-w-[65ch]">{w.verdicts.note(n(chart.totals.cantTell), n(chart.totals.pairs))}</p> : null}
    </div>
  );
}

function StudentsChart({ data, locale }: { data: DataSet; locale: Locale }) {
  const chart = studentsNotFoundChart(data);
  if (!chart || chart.rows.length === 0) return null;
  const { research, words } = getMessages(locale);
  const w = research.charts;
  const n = (x: number) => formatNumber(x, locale);
  const biggest = Math.max(...chart.rows.map((r) => r.students));
  const unit = (r: { students: number; pairs: number }) => w.students.rowUnit(n(r.students), r.students === 1, n(r.pairs), r.pairs === 1);
  const alt = w.students.alt(
    n(chart.totalStudents),
    n(chart.totalPairs),
    chart.rows.map((r) => w.students.altRow(words.language(r.language), n(r.students), r.students === 1, w.verdicts.pairsUnit(n(r.pairs), r.pairs === 1))).join(" "),
  );
  const table = (
    <DataTable
      caption={w.students.caption}
      head={[w.students.cols.language, w.students.cols.pairs, w.students.cols.students]}
      rows={chart.rows.map((r) => [words.language(r.language), n(r.pairs), n(r.students)])}
      footRow={[w.students.total, n(chart.totalPairs), n(chart.totalStudents)]}
      minWidth="24rem"
    />
  );
  const found = manifestNumber(data, "studentsInFoundPairs");
  const cantTell = manifestNumber(data, "studentsInCantTellPairs");
  return (
    <div className="space-y-3">
      <ChartFigure
        id="chart-students"
        title={w.students.title(n(chart.totalPairs))}
        alt={alt}
        source={w.source(w.students.sources(data.manifest.languageDataYear ?? ""))}
        tableToggle={w.tableToggle}
        table={table}
      >
        <ul className="space-y-4">
          {chart.rows.map((r) => (
            <li key={r.language} className="space-y-1">
              <p className="flex flex-wrap items-baseline justify-between gap-x-4 text-lg">
                <span className="inline-flex items-center gap-2 font-semibold text-ink">
                  <StatusMark shape="cross" />
                  {words.language(r.language)}
                </span>
                <span className="tabular-nums">{unit(r)}</span>
              </p>
              <ShareBar share={r.students / biggest} fill={NOT_FOUND} />
            </li>
          ))}
        </ul>
      </ChartFigure>
      <p className="max-w-[65ch]">{w.students.note}</p>
      {found !== null && cantTell !== null ? <p className="max-w-[65ch]">{w.students.compare(n(found), n(cantTell))}</p> : null}
    </div>
  );
}

/** Verdicts by language and students where the notice was not found: two charts, each with a text alternative and a table. */
export function ResultChartsSection({ data, locale }: { data: DataSet; locale: Locale }) {
  if (!hasResultCharts(data)) return null;
  const w = getMessages(locale).research.charts;
  return (
    <section aria-labelledby="results-heading" id="results" className="scroll-mt-6 space-y-6">
      <h2 id="results-heading" className="text-3xl sm:text-4xl">{w.heading}</h2>
      <p className="max-w-[65ch]">{w.intro}</p>
      <VerdictChart data={data} locale={locale} />
      <StudentsChart data={data} locale={locale} />
    </section>
  );
}
