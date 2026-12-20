import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import { VerdictBadge } from "@/components/site/verdict-badge";
import { MiniStack } from "@/components/site/verdict-bars";
import { getData } from "@/lib/data/load";
import { foundPercent, languageTables, type LanguageRow, type VerdictCounts } from "@/lib/data/languages";
import { formatNumber, plural } from "@/lib/content/format";
import { THRESHOLD_PERCENT } from "@/lib/schema";


const cell = "px-4 py-3 text-left align-top";
const num = "px-4 py-3 text-right align-top tabular-nums";

/** A table that may be wider than a phone: it scrolls inside its own box, and a keyboard user can scroll it too. */
function TableBox({ labelId, hint, children }: { labelId: string; hint: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      {/* Both tables are wider than a phone, and nothing on screen says the box scrolls, so say it in words. */}
      <p id={`${labelId}-hint`} className="text-base text-muted-foreground md:hidden">{hint}</p>
      <div role="region" aria-labelledby={labelId} aria-describedby={`${labelId}-hint`} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
        {children}
      </div>
    </div>
  );
}

function CountCells({ counts, locale }: { counts: VerdictCounts; locale: Locale }) {
  const pct = foundPercent(counts);
  return (
    <>
      <td className={num}>
        {formatNumber(counts.Found, locale)}
        {pct !== null ? <span className="block text-base text-muted-foreground">{pct}%</span> : null}
      </td>
      <td className={num}>{formatNumber(counts["Not found online"], locale)}</td>
      <td className={num}>{formatNumber(counts["Can't tell"], locale)}</td>
    </>
  );
}

function DistrictList({ row, locale }: { row: LanguageRow; locale: Locale }) {
  const { languages: m, words: w } = getMessages(locale);
  return (
    <li>
      <details className="rounded-[3px] bg-card">
        <summary className="cursor-pointer px-4 py-3 text-lg font-semibold">
          {w.language(row.language)} <span className="font-normal text-muted-foreground">({plural(row.districts, m.district[0], m.district[1], locale)})</span>
        </summary>
        <ul className="space-y-2 px-4 pb-4">
          {row.list.map(({ district, verdict, basis }) => (
            <li key={district.cds} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-[3px] bg-wall px-4 py-2">
              {/* A plain link on purpose: this page lists a district under every language it owes, thousands of rows. Next's <Link> adds a hydrated client component to each. */}
              <a href={localePath(locale, `/district/${district.cds}`)} className="text-lg underline">{district.name}</a>
              <span className="text-muted-foreground">{m.county(district.county)}</span>
              <VerdictBadge verdict={verdict} basis={basis} locale={locale} />
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

export function LanguagesPage({ locale }: { locale: Locale }) {
  const { languages: m, words: w, common } = getMessages(locale);
  const v = w.verdict;
  const data = getData();
  const tables = languageTables(data);

  if (!tables) {
    return (
      <div className="space-y-6">
        <h1 className="text-4xl sm:text-6xl">{m.title}</h1>
        <p className="max-w-[65ch] text-xl">{m.noData}</p>
        <p><Link href={localePath(locale, "/")} className="text-xl text-primary underline">{m.findDistrict}</Link></p>
      </div>
    );
  }

  const { languages, counties } = tables;
  const owingCounties = counties.filter((c) => c.pairs > 0);
  const notChecked = languages.reduce((sum, r) => sum + r.counts.notChecked, 0);

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl sm:text-6xl">{m.title}</h1>
        <p className="max-w-[65ch] text-xl">{m.intro(THRESHOLD_PERCENT, data.manifest.languageDataYear || null)}</p>
      </section>

      <section className="space-y-4">
        <h2 id="by-language-heading" className="text-3xl sm:text-4xl">{m.eachHeading}</h2>
        <TableBox labelId="by-language-heading" hint={common.swipeHint}>
          <table className="w-full min-w-[40rem] text-lg">
            <caption className="sr-only">{m.eachCaption}</caption>
            <thead className="bg-door text-on-door">
              <tr>
                <th scope="col" className={cell}>{m.colLanguage}</th>
                <th scope="col" className={num}>{m.colDistrictsOwe}</th>
                <th scope="col" className={num}>{v.Found}</th>
                <th scope="col" className={num}>{v["Not found online"]}</th>
                <th scope="col" className={num}>{v["Can't tell"]}</th>
                <th scope="col" className={num}>{m.colStudents}</th>
              </tr>
            </thead>
            <tbody>
              {languages.map((r) => (
                <tr key={r.language} className="even:bg-wall">
                  <th scope="row" className={`${cell} font-semibold`}>
                    {w.language(r.language)}
                    <MiniStack found={r.counts.Found} notFound={r.counts["Not found online"]} cantTell={r.counts["Can't tell"]} />
                  </th>
                  <td className={num}>{formatNumber(r.districts, locale)}</td>
                  <CountCells counts={r.counts} locale={locale} />
                  <td className={num}>{formatNumber(r.students, locale)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableBox>
        <p className="max-w-[65ch] text-muted-foreground">
          {m.barNote(
            <span className="font-semibold text-found">{v.Found}</span>,
            <span className="font-semibold text-ink">{v["Not found online"]}</span>,
            <span className="font-semibold text-unknown">{v["Can't tell"]}</span>,
            THRESHOLD_PERCENT,
            notChecked > 0 ? plural(notChecked, m.pair[0], m.pair[1], locale) : null,
          )}
        </p>
      </section>

      <section aria-labelledby="which-heading" className="space-y-4">
        <h2 id="which-heading" className="text-3xl sm:text-4xl">{m.whichHeading}</h2>
        <p className="max-w-[65ch]">{m.whichIntro}</p>
        <ul className="space-y-2">{languages.map((r) => <DistrictList key={r.language} row={r} locale={locale} />)}</ul>
      </section>

      <section className="space-y-4">
        <h2 id="by-county-heading" className="text-3xl sm:text-4xl">{m.countyHeading}</h2>
        <p className="max-w-[65ch]">{m.countyIntro(plural(owingCounties.length, m.countyHas[0], m.countyHas[1], locale))}</p>
        <TableBox labelId="by-county-heading" hint={common.swipeHint}>
          <table className="w-full min-w-[36rem] text-lg">
            <caption className="sr-only">{m.countyCaption}</caption>
            <thead className="bg-door text-on-door">
              <tr>
                <th scope="col" className={cell}>{m.colCounty}</th>
                <th scope="col" className={num}>{m.colDistrictsOweAny}</th>
                <th scope="col" className={num}>{m.colPairs}</th>
                <th scope="col" className={num}>{v.Found}</th>
                <th scope="col" className={num}>{v["Not found online"]}</th>
                <th scope="col" className={num}>{v["Can't tell"]}</th>
              </tr>
            </thead>
            <tbody>
              {owingCounties.map((c) => (
                <tr key={c.county} className="even:bg-wall">
                  <th scope="row" className={`${cell} font-semibold`}>{c.county}</th>
                  <td className={num}>{m.ofTotal(formatNumber(c.districtsOwing, locale), formatNumber(c.districts, locale))}</td>
                  <td className={num}>{formatNumber(c.pairs, locale)}</td>
                  <CountCells counts={c.counts} locale={locale} />
                </tr>
              ))}
            </tbody>
          </table>
        </TableBox>
      </section>

      <p className="max-w-[65ch] font-display text-2xl font-bold leading-snug sm:text-3xl">
        {m.closing(common.notTheWholeStory, v["Not found online"])}
      </p>
    </div>
  );
}
