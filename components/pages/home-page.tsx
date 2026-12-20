import Link from "next/link";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages, type Messages } from "@/messages";
import { DistrictSearch } from "@/components/site/district-search";
import { checkedDates } from "@/components/site/site-footer";
import { VerdictBars } from "@/components/site/verdict-bars";
import { CountySection } from "@/components/site/county-section";
import { getData, getThumbIds } from "@/lib/data/load";
import { searchIndex } from "@/lib/data/derive";
import { searchExample } from "@/lib/search/payload";
import { accessDetail, accessFacts, cantTellCauses, languageFacts, type AccessFacts } from "@/lib/data/facts";
import { doorDistrict, leadStory, type LeadStory } from "@/lib/data/lead-story";
import { Door } from "@/components/home/door";
import { formatNumber, plural } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import { PLAIN_CHECKS, THRESHOLD_PERCENT, type PlainCheck } from "@/lib/schema";

/** One finding written as a sentence, its first number set large. The sentence keeps the id the tests and video clips use. */
function Fact({ id, num, rest, children }: { id: string; num: string; rest: string; children: React.ReactNode }) {
  return (
    <li aria-labelledby={id} className="space-y-4 border-t-4 border-foreground pt-5">
      <p id={id} className="font-display text-2xl font-semibold leading-snug sm:text-3xl">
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
              <span className="ml-2 inline-block whitespace-nowrap text-base">{m.splitFound(formatNumber(found, locale), formatNumber(required, locale))}</span>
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

/** Two sentences about one real district, then a link to its page. Every number comes from the data. */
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
      <p>
        <Link href={localePath(locale, `/district/${s.cds}`)} className="font-semibold text-primary underline decoration-2">
          {h.storyLink(s.name)}
        </Link>
      </p>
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
  const door = doorDistrict(data);
  const topCauses = cantTellCauses(data).slice(0, TOP_CAUSES);
  const example = searchExample(searchIndex(data));

  return (
    <div className="space-y-16">
      {/* The door: a navy band that carries on from the header, the question and the search on it, and one real district's
          notices taped up beside them. The band bleeds to the screen edges without widening the page (see .door-band). */}
      <section aria-labelledby="page-title" className="door-band -mt-8 bg-door pb-14 pt-8 text-on-door [--ring:var(--on-door)] sm:-mt-12 sm:pb-20 sm:pt-12">
        {/* Phones: line, question, the door, then the summary and search, so the real notices are on the first screen.
            Laptops: question, summary and search on the left, the door on the right across all rows. */}
        <div
          className={
            door
              ? "grid gap-y-6 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:grid-rows-[auto_auto_auto_1fr] lg:gap-x-16 lg:[grid-template-areas:'line_door'_'title_door'_'summary_door'_'search_door']"
              : "grid max-w-3xl gap-y-6"
          }
        >
          <p className="reveal text-base text-on-door-soft lg:[grid-area:line]" style={{ "--i": 0 } as React.CSSProperties}>
            {h.heroLine(formatNumber(data.districts.length, locale), checkedDates(data.manifest, locale))}
          </p>
          <h1 id="page-title" className="reveal max-w-[17ch] text-[2.6rem] sm:text-6xl lg:text-[3.6rem] lg:[grid-area:title]" style={{ "--i": 1 } as React.CSSProperties}>
            {h.title}
          </h1>
          {door ? (
            <div className="py-4 lg:py-0 lg:[grid-area:door]">
              <Door door={door} thumbs={getThumbIds()} locale={locale} />
            </div>
          ) : null}
          <p id="site-summary" className="reveal max-w-[48ch] text-xl leading-relaxed text-on-door-soft lg:[grid-area:summary]" style={{ "--i": 2 } as React.CSSProperties}>{h.summary}</p>
          <div className="reveal pt-2 lg:[grid-area:search]" style={{ "--i": 3 } as React.CSSProperties}>
            <DistrictSearch example={example} locale={locale} />
          </div>
        </div>
      </section>

      <div className="space-y-6">
        {story ? <Story s={story} m={m} locale={locale} /> : null}
        <p className="max-w-[65ch] text-lg">{h.intro(THRESHOLD_PERCENT)}</p>
      </div>

      <section aria-labelledby="facts-heading" className="space-y-8">
        <h2 id="facts-heading" className="text-3xl sm:text-4xl">{h.factsHeading}</h2>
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
              <ul className="max-w-xl space-y-2">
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
            <ul className="max-w-xl space-y-2">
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
