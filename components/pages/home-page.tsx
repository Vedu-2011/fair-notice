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
import { HowItWorks } from "@/components/home/how-it-works";
import { Reveals } from "@/components/motion/motion-provider";
import { formatNumber, plural } from "@/lib/content/format";
import { sharePercent } from "@/lib/data/languages";
import { PLAIN_CHECKS, THRESHOLD_PERCENT, type PlainCheck } from "@/lib/schema";

/** One finding written as a sentence, its first number set large. The sentence keeps the id the tests and video clips use. */
function Fact({ id, num, rest, children }: { id: string; num: string; rest: string; children: React.ReactNode }) {
  return (
    <li aria-labelledby={id} className="space-y-5">
      <p id={id} className="font-display text-2xl font-semibold leading-snug tracking-[-0.02em] sm:text-3xl">
        <span className="mr-2 inline-block text-6xl font-extrabold leading-none tracking-[-0.045em] text-primary sm:text-8xl">{num}</span>{" "}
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
    <div className="max-w-[65ch] space-y-4 text-xl leading-relaxed text-on-door-soft">
      {/* House style: the story opens in the display face, large, so the page doesn't drop from the hero into small text. */}
      {/* On laptops the words fill from dim to white as you scroll through them (data-fill); the dim color still passes 3:1. */}
      <p data-fill className="max-w-[30ch] pb-2 font-display text-3xl font-semibold leading-[1.12] tracking-[-0.03em] text-on-door sm:text-4xl lg:max-w-[30ch] lg:text-6xl">{h.storyOwes(<strong>{s.name}</strong>, THRESHOLD_PERCENT, where, owedList)}</p>
      <p>{h.storyEnglishOnly(s.englishYear, plural(s.pages, h.page[0], h.page[1], locale), s.tagged)}</p>
      <p>{h.storyCaveat(owedList)}</p>
      <p>
        {/* The page's one bright button. On laptops it leans toward the pointer (data-magnetic). */}
        <Link
          href={localePath(locale, `/district/${s.cds}`)}
          data-magnetic
          className="mt-4 inline-flex min-h-14 items-center rounded-full bg-hall-light px-7 text-lg font-bold text-door-deep no-underline shadow-[0_10px_40px_-8px_rgb(243_181_98/0.55)] [--ring:var(--hall-light)] hover:no-underline"
        >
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
  const thumbs = getThumbIds();

  return (
    <div className="home-dark space-y-24 sm:space-y-32">
      {/* The opening curtain: first visit on laptops only (page-shell sets "first-visit"). Never takes clicks; CSS removes it by
          2.5 s even if the script never runs. */}
      <div aria-hidden="true" data-preloader className="preloader">
        <span className="preloader-name">{m.common.siteName}</span>
        <span className="preloader-bar"><span data-preloader-bar /></span>
      </div>
      {/* The door, round 2: a full navy band with warm light at the edges. A huge two-tone question, then the search and the
          statewide count on the left, and on the right one real district's notice (3D on laptops, taped flat elsewhere). */}
      <section aria-labelledby="page-title" className="band-top hero-door pb-16 text-on-door [--ring:var(--on-door)] sm:pb-24">
        <p data-hero-item className="text-base text-on-door-soft">
          {h.heroLine(formatNumber(data.districts.length, locale), checkedDates(data.manifest, locale))}
        </p>
        {/* Screen readers hear the full question once; the two big lines are the same words, shown and animated. */}
        <h1 id="page-title" data-hero-title className="hero-title mt-5 sm:mt-8">
          <span className="sr-only">{h.title}</span>
          <span aria-hidden="true" data-split className="block">{h.heroTitleTop}</span>
          <span aria-hidden="true" data-split className="block text-hall-light">{h.heroTitleBottom}</span>
        </h1>
        <div className={door ? "mt-10 grid gap-y-12 sm:mt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-x-16" : "mt-10 grid max-w-3xl gap-y-10"}>
          <div className="space-y-8 lg:pt-4">
            <p id="site-summary" data-hero-item className="max-w-[46ch] text-xl leading-relaxed text-on-door-soft">{h.summary}</p>
            <div data-hero-item className="hero-search">
              <DistrictSearch example={example} locale={locale} />
            </div>
            {lang && lang.required > 0 ? (
              <p data-hero-item className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-x-5 pt-2">
                <span className="sr-only">{`${h.statewideLabel}: ${formatNumber(lang.found, locale)} ${h.languageRest(formatNumber(lang.required, locale), lang.required === 1)}`}</span>
                <span aria-hidden="true" data-count={lang.found} className="placard-num font-display text-7xl font-extrabold leading-[0.85] tracking-[-0.045em] text-hall-light sm:text-8xl">
                  {formatNumber(lang.found, locale)}
                </span>
                <span aria-hidden="true" className="max-w-[24ch] pb-1 text-lg leading-snug">
                  <span className="block font-semibold text-on-door">{h.statewideLabel}</span>
                  {h.languageRest(formatNumber(lang.required, locale), lang.required === 1)}
                </span>
              </p>
            ) : null}
          </div>
          {door ? <Door door={door} thumbs={thumbs} locale={locale} stage /> : null}
        </div>
      </section>

      <div className="space-y-6">
        {story ? <Story s={story} m={m} locale={locale} /> : null}
        <p className="max-w-[65ch] text-lg text-on-door-soft">{h.intro(THRESHOLD_PERCENT)}</p>
      </div>

      <HowItWorks door={door} thumbs={thumbs} locale={locale} />

      {/* The light wall rises over the dark door: the facts and the map sit on it, in the light colors they were made for. */}
      <div data-wall className="wall-sheet space-y-24">
      <section aria-labelledby="facts-heading" className="space-y-8">
        <h2 id="facts-heading" data-rise className="text-4xl tracking-[-0.035em] sm:text-6xl">{h.factsHeading}</h2>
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
      <Reveals locale={locale} />
    </div>
  );
}
