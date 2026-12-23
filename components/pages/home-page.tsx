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
import { doorDistrict, leadStory, LEAD_DISTRICT_CDS, type LeadStory } from "@/lib/data/lead-story";
import { Door, fanSheets } from "@/components/home/door";
import { HowItWorks } from "@/components/home/how-it-works";
import { NoticeStage } from "@/components/home/notice-stage";
import { SearchButton } from "@/components/home/search-button";
import { ClipsButton, ClipTile } from "@/components/motion/clip-tile";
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
    <div className="max-w-[60ch] space-y-5 text-xl leading-relaxed text-muted-foreground">
      <p className="font-display text-3xl font-semibold leading-[1.14] tracking-[-0.03em] text-foreground lg:text-4xl">{h.storyOwes(<strong>{s.name}</strong>, THRESHOLD_PERCENT, where, owedList)}</p>
      <p>{h.storyEnglishOnly(s.englishYear, plural(s.pages, h.page[0], h.page[1], locale), s.tagged)}</p>
      <p>{h.storyCaveat(owedList)}</p>
      <p>
        <Link
          href={localePath(locale, `/district/${s.cds}`)}
          data-magnetic
          className="button-door mt-3"
        >
          {h.storyLink(s.name)}
        </Link>
      </p>
    </div>
  );
}

/**
 * A row of short recordings of the real pages, each opening the page it shows. The recordings are of one real district
 * (scripts/record-clips.mjs), so the row only shows while that district is the one the page opens with.
 */
function Tiles({ m, locale }: { m: Messages; locale: Locale }) {
  const t = m.home.tiles;
  const district = `/district/${LEAD_DISTRICT_CDS}`;
  const tiles = [
    // First and largest: the letter being written in another language.
    { clip: "letter", href: `${district}#do-heading`, label: t.letter },
    { clip: "district", href: district, label: t.district },
    { clip: "hear", href: `${district}#hear-heading`, label: t.hear },
    { clip: "languages", href: "/languages", label: t.languages },
    { clip: "print", href: `${district}/print`, label: t.print },
  ];
  return (
    <section aria-labelledby="tiles-heading">
      <h2 id="tiles-heading" data-rise className="big-heading">{t.heading}</h2>
      <ul className="tile-row">
        {tiles.map((tile) => (
          <li key={tile.clip}>
            <Link href={localePath(locale, tile.href)} className="tile">
              <span className="tile-shot"><ClipTile name={`${tile.clip}-${locale}`} /></span>
              <span className="tile-label">{tile.label}</span>
            </Link>
          </li>
        ))}
      </ul>
      <ClipsButton pause={t.pause} play={t.play} />
    </section>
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
  const fan = fanSheets(door, thumbs, locale);
  const rest = lang ? h.languageRest(formatNumber(lang.required, locale), lang.required === 1) : "";

  return (
    <div className="home-dark">
      {/* The opening curtain: first visit on laptops only (page-shell sets "first-visit"). Never takes clicks; CSS removes it by
          2.5 s even if the script never runs. */}
      <div aria-hidden="true" data-preloader className="preloader">
        <span className="preloader-name">{m.common.siteName}</span>
        <span className="preloader-bar"><span data-preloader-bar /></span>
      </div>

      {/* The first screen: the question, one box to type in, and the notice as sheets of paper. Nothing else. */}
      <section aria-labelledby="page-title" className="band-top hero-door bleed text-on-door [--ring:var(--on-door)]">
        <div aria-hidden="true" data-hero-light className="hero-light" />
        {/* Screen readers hear the full question once; the big lines are the same words, shown and animated. */}
        <h1 id="page-title" data-hero-title className="hero-title">
          <span className="sr-only">{h.title}</span>
          {h.heroLines.map((line, i) => (
            <span key={line} aria-hidden="true" className="hero-line" data-lit={i === h.heroLines.length - 1}>
              <span data-hero-line className="hero-line-in">{line}</span>{" "}
            </span>
          ))}
        </h1>
        <p id="site-summary" className="sr-only">{h.summary}</p>
        <div data-hero-item className="hero-search">
          <DistrictSearch example={example} locale={locale} />
        </div>
        {fan ? <NoticeStage fan={fan} /> : null}
      </section>

      {/* The proof: the statewide count, then one real district. */}
      <div data-light className="light-sheet bleed">
        {lang && lang.required > 0 ? (
          <p className="proof">
            <span className="sr-only">{`${h.statewideLabel}: ${formatNumber(lang.found, locale)} ${rest}`}</span>
            <span aria-hidden="true" data-count={lang.found} className="proof-num placard-num">{formatNumber(lang.found, locale)}</span>
            <span aria-hidden="true" data-fill className="proof-rest">{rest}</span>
          </p>
        ) : null}
        <div className="mt-10 grid gap-x-16 gap-y-6 text-xl leading-relaxed lg:mt-16 lg:grid-cols-2">
          <p className="max-w-[52ch]">{h.heroLine(formatNumber(data.districts.length, locale), checkedDates(data.manifest, locale))}.{door ? null : ` ${h.door.caveat}`}</p>
          <p className="max-w-[52ch] text-muted-foreground">{h.intro(THRESHOLD_PERCENT)}</p>
        </div>
        {door || story ? (
          <div className="mt-24 grid items-start gap-x-16 gap-y-16 lg:mt-36 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)]">
            {story ? <Story s={story} m={m} locale={locale} /> : null}
            {door ? <Door door={door} thumbs={thumbs} locale={locale} /> : null}
          </div>
        ) : null}
      </div>

      <HowItWorks door={door} thumbs={thumbs} locale={locale} />

      {/* Light again: the real pages, the facts and the county map, in the light colors they were made for. */}
      <div data-light className="light-sheet bleed space-y-28 lg:space-y-40">
      {story?.cds === LEAD_DISTRICT_CDS ? <Tiles m={m} locale={locale} /> : null}
      <section aria-labelledby="facts-heading" className="space-y-8">
        <h2 id="facts-heading" data-rise className="big-heading">{h.factsHeading}</h2>
        <ul className="grid gap-12 pt-6 lg:grid-cols-2 lg:pt-10">
          {lang ? (
            <Fact id="fact-language" num={formatNumber(lang.found, locale)} rest={rest}>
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

      <section aria-labelledby="close-heading" className="close bleed">
        <span aria-hidden="true" data-close-word data-word={h.close.word} className="close-word" />
        <h2 id="close-heading" data-rise className="close-heading">{h.close.heading}</h2>
        <SearchButton>{h.close.action}</SearchButton>
      </section>
      <Reveals locale={locale} />
    </div>
  );
}
