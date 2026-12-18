import Link from "next/link";
import type { Locale } from "@/lib/i18n/locale";
import { DistrictSearch } from "@/components/site/district-search";
import { checkedDates } from "@/components/site/site-footer";
import { VerdictBars } from "@/components/site/verdict-bars";
import { getData } from "@/lib/data/load";
import { searchIndex } from "@/lib/data/derive";
import { accessDetail, accessFacts, languageFacts } from "@/lib/data/facts";
import { leadStory, type LeadStory } from "@/lib/data/lead-story";
import { formatNumber, plural } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import { THRESHOLD_PERCENT, type District } from "@/lib/schema";

/** One finding written as a sentence, its first number set large. The sentence keeps the id the tests and video clips use. */
function Fact({ id, num, rest, children }: { id: string; num: string; rest: string; children: React.ReactNode }) {
  return (
    <li aria-labelledby={id} className="space-y-4 border-t-4 border-foreground pt-5">
      <p id={id} className="font-serif text-2xl font-semibold leading-snug sm:text-3xl">
        <span className="mr-2 inline-block text-6xl font-bold leading-none tracking-tight text-primary sm:text-7xl">{num}</span>{" "}
        {rest}
      </p>
      <div className="max-w-[65ch] space-y-3 text-lg">{children}</div>
    </li>
  );
}

function SplitStat({ label, found, required }: { label: string; found: number; required: number }) {
  const pct = required > 0 ? sharePercent(found, required) : 0;
  return (
    <div className="grid grid-cols-[minmax(7rem,auto)_1fr] items-baseline gap-x-4">
      <dt className="font-semibold">{label}</dt>
      <dd>
        {required > 0 ? (
          <>
            <span className="text-2xl font-bold tabular-nums">{pct}%</span>
            <span className="ml-2 text-base">{formatNumber(found)} of {formatNumber(required)} found</span>
          </>
        ) : (
          <span className="text-base">None owed</span>
        )}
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

const listLanguages = (names: string[]) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} and ${names[names.length - 1]}`;

/** Two sentences about one real district, then a link to its page. Every number comes from the data. */
function Story({ s }: { s: LeadStory }) {
  const owedList = listLanguages(s.owed.map((o) => o.language));
  const where = listLanguages(s.owed.map((o) => `${o.language} at ${plural(o.schools, "school", "schools")}`));
  return (
    <div className="max-w-[65ch] space-y-4 text-xl leading-relaxed">
      <p>
        <strong>{s.name}</strong> has schools where {THRESHOLD_PERCENT}% or more of students speak one language other than English:{" "}
        {where}. The law says its yearly notice of parent rights must also go out in {owedList}.
      </p>
      <p>
        The only copy I found on its website is in English: the {s.englishYear} notice, {plural(s.pages, "page", "pages")} long
        {s.tagged ? "." : ". The file has no tags, so a screen reader has to guess what order to read it in."}
      </p>
      <p>
        That does not prove the district never sends it in {owedList}. It may go home on paper or through an app. But I did not
        find it online, so a parent looking there may not either.
      </p>
      <p>
        <Link href={`/district/${s.cds}`} className="font-semibold text-primary underline decoration-2">
          Read what I found for {s.name}
        </Link>
      </p>
    </div>
  );
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars -- filled in by the translation step
export function HomePage({ locale }: { locale: Locale }) {
  const data = getData();
  const access = accessFacts(data);
  const detail = accessDetail(data);
  const lang = languageFacts(data);
  const story = leadStory(data);
  const items = searchIndex(data);
  const counties = byCounty(data.districts);
  const reader =
    access.pdfUaTested > 0
      ? { num: formatNumber(access.pdfUaPassed), rest: `of ${formatNumber(access.pdfUaTested)} yearly parent rights PDFs pass the full test for screen readers (PDF/UA).` }
      : { num: formatNumber(access.tagged), rest: `of ${formatNumber(access.pdfsChecked)} yearly parent rights PDFs have the basic tags a screen reader needs.` };

  return (
    <div className="space-y-16">
      <section aria-labelledby="page-title" className="space-y-6">
        <p className="text-base text-muted-foreground">
          {formatNumber(data.districts.length)} California school districts · websites checked {checkedDates(data.manifest)}
        </p>
        <h1 id="page-title" className="max-w-[22ch] text-4xl sm:text-6xl">
          Can every California parent read the notice of their rights?
        </h1>
        {story ? <Story s={story} /> : null}
        <p className="max-w-[65ch] text-lg">
          Every school district must send families a yearly notice of their rights. When {THRESHOLD_PERCENT}% of a school&apos;s students
          speak one language other than English, the notice must be in that language too. I checked whether each district posts it
          online in those languages, and whether a screen reader can read it.
        </p>
      </section>

      <div className="rounded-lg bg-accent p-6 sm:p-8">
        <DistrictSearch items={items} />
      </div>

      <section aria-labelledby="facts-heading" className="space-y-8">
        <h2 id="facts-heading" className="text-3xl sm:text-4xl">What I found across California</h2>
        <ul className="grid gap-12 lg:grid-cols-2">
          {lang ? (
            <Fact id="fact-language" num={formatNumber(lang.found)} rest={`of ${formatNumber(lang.required)} required ${lang.required === 1 ? "language" : "languages"}: notice found online.`}>
              <p>
                Counted per district: a district that owes Spanish and Vietnamese counts as 2. &quot;Found&quot; means a 2026-27 or
                2025-26 notice.
              </p>
              {lang.required > 0 ? (
                <VerdictBars found={lang.found} notFound={lang.notFound} cantTell={lang.cantTell} total={lang.required} captionId="bars-caption" />
              ) : null}
              {lang.notChecked > 0 ? <p>{formatNumber(lang.notChecked)} not checked yet.</p> : null}
              <dl className="space-y-2 rounded-md bg-muted p-4">
                <SplitStat label="Spanish" found={lang.spanish.found} required={lang.spanish.required} />
                <SplitStat label="Every other language" found={lang.otherThanSpanish.found} required={lang.otherThanSpanish.required} />
              </dl>
              <p>
                <Link href="/languages" className="font-semibold text-primary underline">See each language</Link>
              </p>
            </Fact>
          ) : (
            <Fact
              id="fact-language"
              num={formatNumber(access.districtsWithCurrentNotice)}
              rest={`of ${formatNumber(data.districts.length)} districts have a 2025-26 or 2026-27 yearly parent rights notice I could find online.`}
            >
              <p>
                Which languages each district owes comes from the state&apos;s yearly count of the languages students speak. Those
                counts are not loaded into this version yet, so this page does not say which translations are missing.
              </p>
            </Fact>
          )}
          <Fact id="fact-reader" num={reader.num} rest={reader.rest}>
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
        </ul>
        <div className="max-w-[65ch] space-y-4">
          <p className="text-xl">
            <strong>Why it matters.</strong> A blind parent&apos;s screen reader can turn an untagged PDF into a jumble, and a scanned one into silence. A parent
            who doesn&apos;t read English can&apos;t use an English-only notice. Either way, they may never learn the rights the notice is
            there to explain.
          </p>
          <p className="text-muted-foreground">
            These numbers count only the yearly parent rights notice.{" "}
            <Link href="/method#counts-heading" className="text-primary underline">How it works</Link> shows how they fit with every other
            file I checked.
          </p>
        </div>
      </section>

      <section aria-labelledby="all-heading" className="space-y-5">
        <h2 id="all-heading" className="text-3xl sm:text-4xl">All districts by county</h2>
        <ul className="grid items-start gap-x-8 sm:grid-cols-2 lg:grid-cols-3">
          {counties.map(([county, list]) => (
            <li key={county} className="mb-1">
              <details className="group rounded-md open:bg-card open:pb-3">
                <summary className="cursor-pointer rounded-md px-3 py-2 text-lg font-semibold hover:bg-muted">
                  {county} County <span className="font-normal text-muted-foreground">({plural(list.length, "district", "districts")})</span>
                </summary>
                <ul className="space-y-1 px-3 pt-1">
                  {list.map((d) => (
                    <li key={d.cds}>
                      <Link href={`/district/${d.cds}`} className="text-lg text-primary underline">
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
