import Link from "next/link";
import type { Locale } from "@/lib/i18n/locale";
import { VerdictBadge } from "@/components/site/verdict-badge";
import { MiniStack } from "@/components/site/verdict-bars";
import { getData } from "@/lib/data/load";
import { foundPercent, languageTables, type LanguageRow, type VerdictCounts } from "@/lib/data/languages";
import { formatNumber, plural } from "@/lib/content/format";
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { THRESHOLD_PERCENT } from "@/lib/schema";


const cell = "px-4 py-3 text-left align-top";
const num = "px-4 py-3 text-right align-top tabular-nums";

/** A table that may be wider than a phone: it scrolls inside its own box, and a keyboard user can scroll it too. */
function TableBox({ labelId, children }: { labelId: string; children: React.ReactNode }) {
  return (
    <div role="region" aria-labelledby={labelId} tabIndex={0} className="overflow-x-auto rounded-lg bg-card focus-visible:outline-3">
      {children}
    </div>
  );
}

function CountCells({ counts }: { counts: VerdictCounts }) {
  const pct = foundPercent(counts);
  return (
    <>
      <td className={num}>
        {formatNumber(counts.Found)}
        {pct !== null ? <span className="block text-base text-muted-foreground">{pct}%</span> : null}
      </td>
      <td className={num}>{formatNumber(counts["Not found online"])}</td>
      <td className={num}>{formatNumber(counts["Can't tell"])}</td>
    </>
  );
}

function DistrictList({ row }: { row: LanguageRow }) {
  return (
    <li>
      <details className="rounded-md bg-card">
        <summary className="cursor-pointer px-4 py-3 text-lg font-semibold">
          {row.language} <span className="font-normal text-muted-foreground">({plural(row.districts, "district", "districts")})</span>
        </summary>
        <ul className="space-y-2 px-4 pb-4">
          {row.list.map(({ district, verdict, basis }) => (
            <li key={district.cds} className="flex flex-wrap items-center gap-x-3 gap-y-1 rounded-md bg-muted px-4 py-2">
              <Link href={`/district/${district.cds}`} className="text-lg underline">{district.name}</Link>
              <span className="text-muted-foreground">{district.county} County</span>
              <VerdictBadge verdict={verdict} basis={basis} />
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- filled in by the translation step
export function LanguagesPage({ locale }: { locale: Locale }) {
  const data = getData();
  const tables = languageTables(data);

  if (!tables) {
    return (
      <div className="space-y-6">
        <h1 className="text-4xl sm:text-6xl">By language</h1>
        <p className="max-w-[65ch] text-xl">
          Which languages each district owes comes from the state&apos;s yearly count of the languages students speak. Those counts are
          not loaded into this version yet, so this page has nothing to show.
        </p>
        <p><Link href="/" className="text-xl text-primary underline">Find a district</Link></p>
      </div>
    );
  }

  const { languages, counties } = tables;
  const owingCounties = counties.filter((c) => c.pairs > 0);
  const notChecked = languages.reduce((sum, r) => sum + r.counts.notChecked, 0);

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl sm:text-6xl">By language</h1>
        <p className="max-w-[65ch] text-xl">
          A district owes a language when at least one of its schools has {THRESHOLD_PERCENT}% or more students who speak it
          {data.manifest.languageDataYear ? ` (state counts for ${data.manifest.languageDataYear})` : ""}. For each language: how many
          districts owe it, and in how many I found the yearly parent rights notice in that language on the district&apos;s website.
        </p>
      </section>

      <section aria-labelledby="by-language-heading" className="space-y-4">
        <h2 id="by-language-heading" className="text-3xl sm:text-4xl">Each language</h2>
        <TableBox labelId="by-language-heading">
          <table className="w-full min-w-[40rem] text-lg">
            <caption className="sr-only">Districts that owe each language, and what I found on their websites</caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className={cell}>Language</th>
                <th scope="col" className={num}>Districts that owe it</th>
                <th scope="col" className={num}>Found</th>
                <th scope="col" className={num}>Not found online</th>
                <th scope="col" className={num}>Can&apos;t tell</th>
                <th scope="col" className={num}>Students who speak it, at those schools</th>
              </tr>
            </thead>
            <tbody>
              {languages.map((r) => (
                <tr key={r.language} className="even:bg-muted/50">
                  <th scope="row" className={`${cell} font-semibold`}>
                    {r.language}
                    <MiniStack found={r.counts.Found} notFound={r.counts["Not found online"]} cantTell={r.counts["Can't tell"]} />
                  </th>
                  <td className={num}>{formatNumber(r.districts)}</td>
                  <CountCells counts={r.counts} />
                  <td className={num}>{formatNumber(r.students)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </TableBox>
        <p className="max-w-[65ch] text-muted-foreground">
          The thin bar under each language shows the same three counts:{" "}
          <span className="font-semibold text-found">Found</span>, <span className="font-semibold text-ink">Not found online</span> and{" "}
          <span className="font-semibold text-unknown">Can&apos;t tell</span>. &quot;Students who speak it&quot; adds up English learners and students who became fluent in English, at the schools that reach{" "}
          {THRESHOLD_PERCENT}%. Mandarin and Cantonese count together as Chinese, because the notice is written in Chinese.
          {notChecked > 0 ? ` ${plural(notChecked, "district and language pair was", "district and language pairs were")} not checked yet, so a row's three counts can add up to less than its districts.` : ""}
        </p>
      </section>

      <section aria-labelledby="which-heading" className="space-y-4">
        <h2 id="which-heading" className="text-3xl sm:text-4xl">Which districts</h2>
        <p className="max-w-[65ch]">Open a language to see every district that owes it and what I found.</p>
        <ul className="space-y-2">{languages.map((r) => <DistrictList key={r.language} row={r} />)}</ul>
      </section>

      <section aria-labelledby="by-county-heading" className="space-y-4">
        <h2 id="by-county-heading" className="text-3xl sm:text-4xl">By county</h2>
        <p className="max-w-[65ch]">
          {plural(owingCounties.length, "county has", "counties have")} at least one district that owes a language besides English. Each
          row counts district and language pairs: a district that owes Spanish and Vietnamese counts twice.
        </p>
        <TableBox labelId="by-county-heading">
          <table className="w-full min-w-[36rem] text-lg">
            <caption className="sr-only">Language pairs owed in each county, and what I found</caption>
            <thead className="bg-muted">
              <tr>
                <th scope="col" className={cell}>County</th>
                <th scope="col" className={num}>Districts that owe a language</th>
                <th scope="col" className={num}>District and language pairs</th>
                <th scope="col" className={num}>Found</th>
                <th scope="col" className={num}>Not found online</th>
                <th scope="col" className={num}>Can&apos;t tell</th>
              </tr>
            </thead>
            <tbody>
              {owingCounties.map((c) => (
                <tr key={c.county} className="even:bg-muted/50">
                  <th scope="row" className={`${cell} font-semibold`}>{c.county}</th>
                  <td className={num}>{formatNumber(c.districtsOwing)} of {formatNumber(c.districts)}</td>
                  <td className={num}>{formatNumber(c.pairs)}</td>
                  <CountCells counts={c.counts} />
                </tr>
              ))}
            </tbody>
          </table>
        </TableBox>
      </section>

      <p className="max-w-[65ch] border-l-[6px] border-primary pl-5 font-serif text-xl font-semibold">
        {NOT_THE_WHOLE_STORY} &quot;Not found online&quot; means I did not find it on the website. The district may still send it on paper
        or by app.
      </p>
    </div>
  );
}
