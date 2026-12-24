import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages, type Messages } from "@/messages";
import { DistrictSearch } from "@/components/site/district-search";
import { checkedDates } from "@/components/site/site-footer";
import { VerdictBars } from "@/components/site/verdict-bars";
import { CountySection } from "@/components/site/county-section";
import { NoticePair, pickOrder } from "@/components/district/parent-view";
import { getData, getThumbIds } from "@/lib/data/load";
import { searchIndex } from "@/lib/data/derive";
import { searchExample } from "@/lib/search/payload";
import { accessDetail, accessFacts, cantTellCauses, languageFacts, type AccessFacts } from "@/lib/data/facts";
import { homeExample, leadStory, type HomeExample, type LeadStory } from "@/lib/data/lead-story";
import { formatNumber, plural } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import { PLAIN_CHECKS, THRESHOLD_PERCENT, type PlainCheck } from "@/lib/schema";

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

function SplitStat({ label, found, required, locale }: { label: string; found: number; required: number; locale: Locale }) {
  const m = getMessages(locale).home;
  const pct = required > 0 ? sharePercent(found, required) : 0;
  const sr = required > 0 ? m.splitSr(label, formatNumber(found, locale), formatNumber(required, locale), pct) : `${label}: ${m.noneOwed}`;
  return (
    <li>
      <span className="sr-only">{sr}</span>
      {/* Seen on screen as "25%  167 of 677 found"; a screen reader hears the one sentence above instead. */}
      <span aria-hidden="true" className="grid grid-cols-[minmax(7rem,auto)_1fr] items-baseline gap-x-4">
        <span className="font-semibold">{label}</span>
        <span>
          {required > 0 ? (
            <>
              <span className="text-2xl font-bold tabular-nums">{pct}%</span>
              <span className="ml-2 text-base">{m.splitFound(formatNumber(found, locale), formatNumber(required, locale))}</span>
            </>
          ) : (
            <span className="text-base">{m.noneOwed}</span>
          )}
        </span>
      </span>
    </li>
  );
}

/** Which AccessFacts count goes with each plain check. */
const PLAIN_FACT = { tagged: "tagged", titleSet: "titled", langSet: "langSet" } as const satisfies Record<PlainCheck, keyof AccessFacts>;

/** One plain check: "Has a title   229 of 455". A screen reader hears it as one sentence. */
function PlainStat({ label, n, of, locale }: { label: string; n: number; of: number; locale: Locale }) {
  const h = getMessages(locale).home;
  return (
    <li>
      <span className="sr-only">{h.plainCheckSr(label, formatNumber(n, locale), formatNumber(of, locale))}</span>
      <span aria-hidden="true" className="grid grid-cols-[minmax(7rem,1fr)_auto] items-baseline gap-x-4">
        <span className="font-semibold">{label}</span>
        <span className="text-lg font-bold tabular-nums">{h.plainCheckOf(formatNumber(n, locale), formatNumber(of, locale))}</span>
      </span>
    </li>
  );
}

const listLanguages = (names: string[], and: string) =>
  names.length <= 1 ? names.join("") : `${names.slice(0, -1).join(", ")} ${and} ${names[names.length - 1]}`;

/** The pictured result on the first screen: one checked district and the first language to look at, in the same words as its own page. */
function ExampleResult({ e, m, locale }: { e: HomeExample; m: Messages; locale: Locale }) {
  const p = m.district.parent;
  const target = pickOrder(e.required)[0];
  const missing = target.finding?.verdict !== "Found";
  return (
    <section id="example" aria-labelledby="example-heading" className="space-y-4 rounded-lg bg-muted p-5 sm:p-7">
      <h2 id="example-heading" className="text-xl leading-snug sm:text-2xl">
        <span className="block font-sans text-base font-semibold tracking-normal text-muted-foreground">{e.district.name}</span>
        {missing ? p.heading(m.words.languageInSentence(target.language)) : p.headingFound}
      </h2>
      <NoticePair target={target} english={e.english} thumbs={getThumbIds()} locale={locale} first />
      <p className="text-base text-muted-foreground">{p.otherWays}</p>
    </section>
  );
}

/** What the picture shows, in words. Every number comes from the data. */
function Story({ s, m, locale }: { s: LeadStory; m: Messages; locale: Locale }) {
  const h = m.home;
  const say = (language: string) => m.words.languageInSentence(language);
  const owedList = listLanguages(s.owed.map((o) => say(o.language)), h.joinAnd);
  const where = listLanguages(s.owed.map((o) => h.owedAt(say(o.language), plural(o.schools, h.school[0], h.school[1], locale))), h.joinAnd);
  return (
    <div className="max-w-[65ch] space-y-4 text-xl leading-relaxed">
      <p>{h.storyOwes(<strong>{s.name}</strong>, THRESHOLD_PERCENT, where, owedList)}</p>
      <p>{h.storyEnglishOnly(s.englishYear, plural(s.pages, h.page[0], h.page[1], locale), s.tagged)}</p>
      <p>{h.storyCaveat(owedList)}</p>
    </div>
  );
}

/** How many Can't tell reasons the home page names under the bars. */
const TOP_CAUSES = 3;

export function HomePage({ locale }: { locale: Locale }) {
  const m = getMessages(locale);
  const h = m.home;
  const data = getData();
  const access = accessFacts(data);
  const detail = accessDetail(data);
  const lang = languageFacts(data);
  const story = leadStory(data);
  const topCauses = cantTellCauses(data).slice(0, TOP_CAUSES);
  const placeholder = searchExample(searchIndex(data));
  const example = homeExample(data);

  return (
    <div className="space-y-16">
      <section aria-labelledby="page-title" className={example ? "grid items-center gap-x-12 gap-y-8 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]" : undefined}>
        <div className="space-y-5">
          <h1 id="page-title" className="text-4xl sm:text-6xl">
            {h.title}
          </h1>
          <p id="site-summary" className="max-w-[60ch] leading-normal sm:text-xl sm:leading-relaxed">{h.summary}</p>
          <p className="flex flex-wrap items-center gap-x-6 gap-y-3">
            {example ? (
              <Link
                href={localePath(locale, `/district/${example.district.cds}#answer-heading`)}
                className="inline-block rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground no-underline hover:opacity-90"
              >
                {h.tryIt(example.district.name)}
              </Link>
            ) : null}
            <a href="#find" className="font-semibold text-primary underline">{h.findYours}</a>
          </p>
        </div>
        {example ? <ExampleResult e={example} m={m} locale={locale} /> : null}
      </section>

      <div className="space-y-8">
        <div id="find" className="rounded-lg bg-accent p-6 sm:p-8">
          <DistrictSearch example={placeholder} locale={locale} />
        </div>
        <p className="max-w-[65ch] text-xl leading-relaxed">{h.intro(THRESHOLD_PERCENT)}</p>
        {story ? <Story s={story} m={m} locale={locale} /> : null}
      </div>

      <section aria-labelledby="facts-heading" className="space-y-8">
        <div className="space-y-2">
          <h2 id="facts-heading" className="text-3xl sm:text-4xl">{h.factsHeading}</h2>
          <p className="text-base text-muted-foreground">
            {h.heroLine(formatNumber(data.districts.length, locale), checkedDates(data.manifest, locale))}
          </p>
        </div>
        <ul className="grid gap-12 lg:grid-cols-2">
          {lang ? (
            <Fact id="fact-language" num={formatNumber(lang.found, locale)} rest={h.languageRest(formatNumber(lang.required, locale), lang.required === 1)}>
              <p>{h.countedPerDistrict(m.words.verdict.Found)}</p>
              {lang.required > 0 ? (
                <VerdictBars found={lang.found} notFound={lang.notFound} cantTell={lang.cantTell} total={lang.required} captionId="bars-caption" locale={locale} />
              ) : null}
              {topCauses.length > 0 ? (
                <p id="cant-tell-causes">
                  {h.cantTellLine(
                    m.words.verdict["Can't tell"],
                    topCauses.map((c) => `${h.cantTellCause[c.cause]} (${formatNumber(c.count, locale)})`).join(", "),
                    topCauses.length > 1,
                  )}
                </p>
              ) : null}
              {lang.notChecked > 0 ? <p>{h.notCheckedYet(formatNumber(lang.notChecked, locale))}</p> : null}
              <ul className="space-y-2 rounded-md bg-muted p-4">
                <SplitStat label={m.words.language("Spanish")} found={lang.spanish.found} required={lang.spanish.required} locale={locale} />
                <SplitStat label={h.everyOtherLanguage} found={lang.otherThanSpanish.found} required={lang.otherThanSpanish.required} locale={locale} />
              </ul>
              <p>
                <Link href={localePath(locale, "/languages")} className="font-semibold text-primary underline">{h.seeEachLanguage}</Link>
              </p>
            </Fact>
          ) : (
            <Fact
              id="fact-language"
              num={formatNumber(access.districtsWithCurrentNotice, locale)}
              rest={h.noLanguageDataRest(formatNumber(data.districts.length, locale))}
            >
              <p>{h.noLanguageData}</p>
            </Fact>
          )}
          <Fact id="fact-reader" num={formatNumber(access.threeChecks, locale)} rest={h.readerThreeRest(formatNumber(access.pdfsChecked, locale))}>
            {access.pdfUaTested > 0 && access.pdfUaTested < access.pdfsChecked ? (
              <p>{h.readerOpened(formatNumber(access.pdfsChecked, locale), formatNumber(access.pdfUaTested, locale))}</p>
            ) : null}
            <ul className="space-y-2 rounded-md bg-muted p-4">
              {PLAIN_CHECKS.map((key) => (
                <PlainStat key={key} label={h.plainCheck[key]} n={access[PLAIN_FACT[key]]} of={access.pdfsChecked} locale={locale} />
              ))}
            </ul>
            <p>{h.plainWhy}</p>
            <p className="text-base text-muted-foreground">
              {access.pdfUaTested > 0 ? (
                <>
                  {h.fullTestLine(formatNumber(access.pdfUaPassed, locale), formatNumber(access.pdfUaTested, locale))}
                  {detail.typicalFailedRules !== null ? h.typicalFile(formatNumber(detail.typicalFailedRules, locale)) : ""}{" "}
                  {h.whyThree}
                </>
              ) : (
                h.notRunYet
              )}
            </p>
            {access.skippedRobots > 0 ? <p>{h.notOpened(access.skippedRobots, formatNumber(access.skippedRobots, locale))}</p> : null}
          </Fact>
        </ul>
        <div className="max-w-[65ch] space-y-4">
          <p className="text-xl">{h.whyItMatters}</p>
          <p className="text-muted-foreground">
            {h.onlyYearly(<Link href={localePath(locale, "/method#counts-heading")} className="text-primary underline">{h.howItWorks}</Link>)}
          </p>
        </div>
      </section>

      <CountySection data={data} locale={locale} />

      <p>
        <Link href={localePath(locale, "/method")} className="text-xl font-semibold text-primary underline">{h.methodLink}</Link>
      </p>
    </div>
  );
}
