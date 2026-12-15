import Link from "next/link";
import { DistrictSearch } from "@/components/site/district-search";
import { getData } from "@/lib/data/load";
import { searchIndex } from "@/lib/data/derive";
import { accessDetail, accessFacts, languageFacts } from "@/lib/data/facts";
import { formatNumber, plural } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import { THRESHOLD_PERCENT, type District } from "@/lib/schema";

function Fact({ id, big, children }: { id: string; big: string; children: React.ReactNode }) {
  return (
    <li aria-labelledby={id} className="space-y-3 rounded-3xl bg-card p-6 shadow-sm sm:p-8">
      <p id={id} className="text-3xl font-bold leading-tight sm:text-4xl">{big}</p>
      <div className="space-y-2 text-lg">{children}</div>
    </li>
  );
}

function SplitStat({ label, found, required }: { label: string; found: number; required: number }) {
  return (
    <div className="rounded-2xl bg-muted p-4">
      <dt className="font-semibold">{label}</dt>
      <dd className="text-2xl font-bold">
        {required > 0 ? `${sharePercent(found, required)}%` : "None owed"}
        <span className="block text-base font-normal">{formatNumber(found)} of {formatNumber(required)} found</span>
      </dd>
    </div>
  );
}

function byCounty(districts: District[]): [string, District[]][] {
  const groups = new Map<string, District[]>();
  for (const d of districts) groups.set(d.county, [...(groups.get(d.county) ?? []), d]);
  return [...groups.entries()]
    .map(([county, list]): [string, District[]] => [county, [...list].sort((a, b) => a.name.localeCompare(b.name))])
    .sort((a, b) => a[0].localeCompare(b[0]));
}

export default function HomePage() {
  const data = getData();
  const access = accessFacts(data);
  const detail = accessDetail(data);
  const lang = languageFacts(data);
  const items = searchIndex(data);
  const counties = byCounty(data.districts);
  const readerBig =
    access.pdfUaTested > 0
      ? `${formatNumber(access.pdfUaPassed)} of ${formatNumber(access.pdfUaTested)} yearly parent rights PDFs pass the full test for screen readers (PDF/UA).`
      : `${formatNumber(access.tagged)} of ${formatNumber(access.pdfsChecked)} yearly parent rights PDFs have the basic tags a screen reader needs.`;

  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl font-bold leading-tight sm:text-5xl">
          Can every California parent read the notice of their rights?
        </h1>
        <p className="max-w-3xl text-xl">
          Each year, every school district must send families a notice of their rights. When {THRESHOLD_PERCENT}% of a school&apos;s
          students speak one language other than English, the law says it must be in that language too. I check whether
          districts post it online in those languages, and whether a screen reader can read it.
        </p>
      </section>

      <div className="rounded-3xl bg-accent p-6 sm:p-8">
        <DistrictSearch items={items} />
      </div>

      <section aria-labelledby="facts-heading" className="space-y-4">
        <h2 id="facts-heading" className="sr-only">What the check found</h2>
        <ul className="grid gap-5 lg:grid-cols-2">
          <Fact id="fact-reader" big={readerBig}>
            {access.pdfUaTested > 0 ? (
              <>
                <p>
                  {access.pdfUaTested < access.pdfsChecked
                    ? `I opened ${formatNumber(access.pdfsChecked)} of these PDFs and ran the full test on ${formatNumber(access.pdfUaTested)}. `
                    : ""}
                  {formatNumber(access.tagged)} of the {formatNumber(access.pdfsChecked)} have tags, which let a screen reader read them in
                  order.
                </p>
                <p>
                  {access.pdfUaPassed === 0 ? "Why none pass" : "Why most do not pass"}: the full test has many small rules.
                  {detail.typicalFailedRules !== null ? ` A typical file breaks ${formatNumber(detail.typicalFailedRules)} of them.` : ""}
                  {` ${formatNumber(detail.untitled)} of ${formatNumber(access.pdfsChecked)} have no title, so a screen reader reads out the file name.`}
                </p>
              </>
            ) : (
              <p>The full screen reader test (PDF/UA) has not been run on this data yet.</p>
            )}
            {access.skippedRobots > 0 ? (
              <p>
                {plural(access.skippedRobots, "more yearly notice was", "more yearly notices were")} not opened: the district&apos;s
                website asked automated tools not to download {access.skippedRobots === 1 ? "it" : "them"}.
              </p>
            ) : null}
          </Fact>
          {lang ? (
            <Fact id="fact-language" big={`${formatNumber(lang.found)} of ${formatNumber(lang.required)} required languages: notice found online.`}>
              <p>
                Counted per district: a district that owes Spanish and Vietnamese counts as 2. {formatNumber(lang.notFound)} not found
                online · {formatNumber(lang.cantTell)} can&apos;t tell{lang.notChecked > 0 ? ` · ${formatNumber(lang.notChecked)} not checked yet` : ""}.
              </p>
              <dl className="grid grid-cols-2 gap-3">
                <SplitStat label="Spanish" found={lang.spanish.found} required={lang.spanish.required} />
                <SplitStat label="Every other language" found={lang.otherThanSpanish.found} required={lang.otherThanSpanish.required} />
              </dl>
              <p>
                &quot;Found&quot; means a 2026-27 or 2025-26 notice. <Link href="/languages" className="text-primary underline">See each language</Link>
              </p>
            </Fact>
          ) : (
            <Fact id="fact-language" big={`${formatNumber(access.districtsWithCurrentNotice)} of ${formatNumber(data.districts.length)} districts have a 2025-26 or 2026-27 yearly parent rights notice I could find online.`}>
              <p>
                Which languages each district owes comes from the state&apos;s yearly count of the languages students speak. Those
                counts are not loaded into this version yet, so this page does not say which translations are missing.
              </p>
            </Fact>
          )}
        </ul>
        <p className="max-w-3xl text-lg text-muted-foreground">
          These numbers count only the yearly parent rights notice.{" "}
          <Link href="/method#counts-heading" className="text-primary underline">How it works</Link> shows how they fit with every
          other file I checked.
        </p>
        <p className="max-w-3xl text-xl">
          Why it matters: a blind parent&apos;s screen reader turns an untagged PDF into a jumble or silence, and a parent who
          doesn&apos;t read English can&apos;t use an English-only notice. Either way, they may never learn the rights the notice is
          there to explain.
        </p>
      </section>

      <section aria-labelledby="all-heading" className="space-y-4">
        <h2 id="all-heading" className="text-3xl font-bold">All districts by county</h2>
        <ul className="space-y-2">
          {counties.map(([county, list]) => (
            <li key={county}>
              <details className="rounded-2xl bg-card shadow-sm">
                <summary className="cursor-pointer px-4 py-3 text-lg font-semibold">
                  {county} County <span className="font-normal text-muted-foreground">({plural(list.length, "district", "districts")})</span>
                </summary>
                <ul className="grid gap-2 px-4 pb-4 sm:grid-cols-2">
                  {list.map((d) => (
                    <li key={d.cds}>
                      <Link href={`/district/${d.cds}`} className="block rounded-xl bg-muted px-4 py-2 text-lg underline hover:bg-accent">
                        {d.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              </details>
            </li>
          ))}
        </ul>
      </section>

      <p>
        <Link href="/method" className="text-xl font-semibold text-primary underline">How the check works, and its limits</Link>
      </p>
    </div>
  );
}
