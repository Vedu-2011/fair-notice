import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { alternatesFor, localePath, type Locale } from "@/lib/i18n/locale";
import { notFound } from "next/navigation";
import { VerdictBadge } from "@/components/site/verdict-badge";
import { NoticeItem } from "@/components/district/notice-item";
import { PdfAccess } from "@/components/district/pdf-access";
import { StatusMark } from "@/components/site/status-mark";
import { AccessBadge } from "@/components/site/access-badge";
import { getData, getThumbIds } from "@/lib/data/load";
import { ParentView, pickOrder } from "@/components/district/parent-view";
import { districtView, type RequiredLanguage } from "@/lib/data/derive";
import { accessStatus, districtAnswer, fullTestLine, groupNotices, linkText, NO_LANGUAGE, plainSummary, statusSentence } from "@/lib/data/notice-view";
import { formatNumber, formatPercent } from "@/lib/content/format";
import { HearIt } from "@/components/district/hear-it";
import { hearItPair } from "@/lib/data/hear-it";
import { RequestBox } from "@/components/district/request-box";
import { AskForIt } from "@/components/district/ask-for-it";
import { letterLangFor, lettersFor } from "@/lib/content/request-letters";
import { readingLine } from "@/lib/content/readability";
import { CCR_11316, EC_48985 } from "@/lib/content/law";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { cantTellCause, cantTellNext, cantTellWhy } from "@/lib/data/cant-tell";
import { translateDataText } from "@/lib/i18n/data-text";
import { issueUrl } from "@/lib/content/report-issue";
import { formatDate } from "@/lib/content/format";
import { getMessages } from "@/messages";

type Words = ReturnType<typeof getMessages>;

/** Safe id for a language name ("Chinese (Simplified)" -> "chinese-simplified"). */
const slug = (language: string) => language.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function districtStaticParams(): { cds: string }[] {
  return getData().districts.map((d) => ({ cds: d.cds }));
}

export function districtMetadata(locale: Locale, cds: string): Metadata {
  const d = getData().districts.find((x) => x.cds === cds);
  return {
    title: d ? getMessages(locale).district.metaTitle(d.name, d.county) : getMessages(locale).district.metaNotFound,
    alternates: alternatesFor(locale, `/district/${cds}`),
  };
}


/** For a "Can't tell": one plain line on why, from the published files. Otherwise null. */
type WhyMap = Map<string, string>;

const isLinkOnly = (r: RequiredLanguage) => r.finding?.verdict === "Found" && r.finding.evidenceBasis === "link-only";

/** Every file behind this Found (link only) is a family handbook, not the yearly notice itself. */
const linksOnlyHandbooks = (r: RequiredLanguage) => isLinkOnly(r) && r.notices.length > 0 && r.notices.every((n) => n.kind === "handbook");

/** "Go to the request" for one language: the letter box opens on that language's letter (?lang=zh). */
function requestHref(language: string): string {
  const code = letterLangFor(language);
  return code ? `?lang=${code}#do-heading` : "#do-heading";
}

const BUTTON_LINK =
  "inline-block rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground no-underline hover:opacity-90 focus-visible:outline-3";

function whyMap(required: RequiredLanguage[], districtNotices: Notice[], locale: Locale): WhyMap {
  const m = getMessages(locale);
  return new Map(
    required
      .filter((r) => r.finding?.verdict === "Can't tell")
      .map((r) => [r.language, cantTellWhy(cantTellCause(r.finding!, districtNotices), m.words.languageInSentence(r.language), locale)]),
  );
}

/**
 * Crawler text (a finding's reason, a line of evidence) in the page's language. Words copied from a district's website
 * are marked data-quote on Spanish pages; a sentence with no Spanish version yet is marked lang="en". English pages show
 * the text exactly as before.
 */
function DataText({ text, locale }: { text: string; locale: Locale }) {
  const d = translateDataText(text, locale);
  if (locale === "en") return <>{d.parts.join("")}</>;
  const inner = d.parts.map((p, i) => (typeof p === "string" ? p : <span key={i} data-quote="">{p.quote}</span>));
  return d.translated ? <>{inner}</> : <span lang="en">{inner}</span>;
}

/** The side bar repeats the verdict's color; the badge next to the heading says it in words. */
function barColor(r: RequiredLanguage): string {
  const v = r.finding?.verdict;
  if (v === "Found") return "border-found";
  if (v === "Not found online") return "border-ink";
  if (v === "Can't tell") return "border-unknown";
  return "border-muted-foreground";
}

/** Said in words under a verdict that leans on an AI label, with a link to how the labels were checked. */
function AiNote({ r, locale, className = "" }: { r: RequiredLanguage; locale: Locale; className?: string }) {
  if (!r.finding?.aiDependent) return null;
  const t = getMessages(locale).district.aiDependent;
  return (
    <p className={`text-base ${className}`}>
      {t.lead}{" "}
      <Link href={localePath(locale, "/method#ai-heading")} className="text-primary underline">{t.link}</Link>
    </p>
  );
}

/** What the "Ask the district" button needs that is the same on every card of one district. */
type AskContext = { districtName: string; dataYear: string | null; siteUrl: string | null };

/** The district's own website, when the crawl recorded one in a finding's evidence. The only contact link the data can source. */
function districtSiteUrl(findings: { districtCds: string; evidence: { kind: string; url?: string }[] }[], cds: string): string | null {
  for (const f of findings) {
    if (f.districtCds !== cds) continue;
    const site = f.evidence.find((e) => e.kind === "page-checked" && e.url);
    if (site?.url) return site.url;
  }
  return null;
}

/** The button that opens the request letter. Only on "Not found online" and "Can't tell". */
function AskButton({ r, ask, locale }: { r: RequiredLanguage; ask: AskContext; locale: Locale }) {
  return (
    <AskForIt
      districtName={ask.districtName}
      language={r.language}
      languageShown={getMessages(locale).words.languageInSentence(r.language)}
      dataYear={ask.dataYear}
      siteUrl={ask.siteUrl}
      requestHref={requestHref(r.language)}
      {...(locale === "en" ? {} : { locale })}
    />
  );
}

function LanguageCard({ r, why, locale, ask }: { r: RequiredLanguage; why: string | undefined; locale: Locale; ask: AskContext }) {
  const m = getMessages(locale);
  const t = m.district.card;
  const inSentence = m.words.languageInSentence;
  const top = r.schools[0];
  const reason = r.finding ? r.finding.reason : null;
  const checked = r.finding?.evidence.filter((e) => e.kind !== "notice" && e.text !== r.finding?.reason) ?? [];
  return (
    <li id={`lang-${slug(r.language)}`} className={`space-y-4 rounded-r-lg border-l-[6px] bg-card p-4 [overflow-wrap:anywhere] sm:p-6 ${barColor(r)}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-3xl">{m.words.language(r.language)}</h3>
        <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} className="text-lg" locale={locale} />
      </div>
      <AiNote r={r} locale={locale} />
      <p>
        {t.requiredBecause(
          r.schools.length,
          THRESHOLD_PERCENT,
          top ? { school: top.school.name, percent: formatPercent(top.need.percent) } : null,
          r.spoken.some((x) => x !== r.language) ? r.spoken.map(inSentence) : null,
          inSentence(r.language),
        )}
      </p>
      {why ? (
        <div className="space-y-2 rounded-md bg-muted p-4">
          <p className="text-lg"><strong>{t.whyLabel}</strong> {why}</p>
          <p><strong>{t.whatToDoLabel}</strong> {cantTellNext(inSentence(r.language), locale)}</p>
          <AskButton r={r} ask={ask} locale={locale} />
        </div>
      ) : reason ? (
        <>
          <p className="text-lg"><DataText text={reason} locale={locale} /></p>
          {linksOnlyHandbooks(r) ? <p className="rounded-md bg-muted p-4">{t.handbookLink}</p> : null}
          {r.finding?.verdict === "Not found online" ? <AskButton r={r} ask={ask} locale={locale} /> : null}
        </>
      ) : (
        <p>{t.notChecked}</p>
      )}
      {r.notices.length > 0 ? (
        <ul className="space-y-3">{r.notices.map((n) => <NoticeItem key={n.id} notice={n} locale={locale} />)}</ul>
      ) : null}
      {checked.length > 0 ? (
        <div>
          <h4 className="font-semibold">{t.whatWasChecked}</h4>
          <ul className="list-disc space-y-1 pl-6">
            {checked.map((e, i) => (
              <li key={i}>{e.url ? <a href={e.url} className="text-primary underline" rel="noopener noreferrer"><DataText text={e.text} locale={locale} /></a> : <DataText text={e.text} locale={locale} />}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <details className="rounded-md bg-muted p-4">
        <summary className="cursor-pointer font-semibold">{t.schoolsSummary(THRESHOLD_PERCENT, inSentence(r.language))}</summary>
        <ul className="mt-3 space-y-1">
          {r.schools.map(({ school, need }) => (
            <li key={school.cds}>
              {t.schoolLine({
                school: school.name,
                percent: formatPercent(need.percent),
                speakers: formatNumber(need.el + need.fep, locale),
                enrollment: formatNumber(need.enrollment, locale),
                speaks: r.spoken.length > 1 ? inSentence(need.language) : null,
              })}
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

/** The newest file behind a "Found" verdict: a 2026-27 copy beats 2025-26. */
function bestEvidence(r: RequiredLanguage): Notice | null {
  return [...r.notices].sort((a, b) => (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "") || a.id.localeCompare(b.id))[0] ?? null;
}

function schoolsLine(r: RequiredLanguage, w: Words): string {
  const shown = r.schools.slice(0, 3).map(({ school, need }) => `${school.name} ${formatPercent(need.percent)}`);
  const more = r.schools.length - shown.length;
  return shown.join("; ") + (more > 0 ? w.district.table.andMore(more) : "");
}

/** Phones: the same rows as the table, stacked, so nothing is cut off. Hidden from 640px up (the table shows instead). */
function LanguageCardsSmall({ required, why, locale }: { required: RequiredLanguage[]; why: WhyMap; locale: Locale }) {
  const m = getMessages(locale);
  const t = m.district.table;
  return (
    <ul className="space-y-3 sm:hidden">
      {required.map((r) => {
        const n = bestEvidence(r);
        return (
          <li key={r.language} className="space-y-2 rounded-md bg-muted p-4">
            <p className="flex flex-wrap items-center justify-between gap-2 text-lg">
              <a href={`#lang-${slug(r.language)}`} className="font-semibold text-primary underline">{m.words.language(r.language)}</a>
              <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} locale={locale} />
            </p>
            <AiNote r={r} locale={locale} />
            <p>{t.schoolsAtLine(THRESHOLD_PERCENT, schoolsLine(r, m))}</p>
            {n ? (
              <p className="flex flex-wrap items-center gap-2">
                <a href={n.url} className="text-primary underline" rel="noopener noreferrer">{linkText(n, locale)}</a>
                <AccessBadge status={accessStatus(n)} locale={locale} />
              </p>
            ) : (
              <p>{why.get(r.language) ?? t.noFileFound}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "Languages this district must use": one row per required language, answer first. */
function LanguageTable({ required, year, why, locale }: { required: RequiredLanguage[]; year: string | null; why: WhyMap; locale: Locale }) {
  const m = getMessages(locale);
  const t = m.district.table;
  const th = "px-4 py-3 text-left align-top";
  return (
    <div className="space-y-3">
      <h3 id="must-use-heading" className="text-2xl">{t.heading}</h3>
      <p>
        {t.intro(THRESHOLD_PERCENT, year)}
      </p>
      {required.some(isLinkOnly) ? <p>{t.linkOnlyDefinition(m.words.foundLinkOnly)}</p> : null}
      <LanguageCardsSmall required={required} why={why} locale={locale} />
      <div role="region" aria-labelledby="must-use-heading" tabIndex={0} className="hidden overflow-x-auto rounded-md bg-muted focus-visible:outline-3 sm:block">
        <table className="w-full min-w-[44rem] text-lg">
          <thead>
            <tr>
              <th scope="col" className={th}>{t.language}</th>
              <th scope="col" className={th}>{t.posted}</th>
              <th scope="col" className={th}>{t.schoolsAt(THRESHOLD_PERCENT)}</th>
              <th scope="col" className={th}>{t.file}</th>
              <th scope="col" className={th}>{t.reader}</th>
            </tr>
          </thead>
          <tbody>
            {required.map((r) => {
              const n = bestEvidence(r);
              return (
                <tr key={r.language} className="odd:bg-card">
                  <th scope="row" className={`${th} font-semibold`}>
                    <a href={`#lang-${slug(r.language)}`} className="text-primary underline">{m.words.language(r.language)}</a>
                  </th>
                  <td className={th}>
                    <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} className="whitespace-nowrap" locale={locale} />
                    <AiNote r={r} locale={locale} className="mt-1" />
                  </td>
                  <td className={th}>{schoolsLine(r, m)}</td>
                  <td className={th}>
                    {n ? (
                      <a href={n.url} className="text-primary underline" rel="noopener noreferrer">{linkText(n, locale)}</a>
                    ) : (
                      <span className="inline-flex items-baseline gap-2 text-muted-foreground"><StatusMark shape="dash" />{why.get(r.language) ?? t.noneFound}</span>
                    )}
                  </td>
                  <td className={th}>{n ? <AccessBadge status={accessStatus(n)} className="whitespace-nowrap" locale={locale} /> : <span className="inline-flex items-center gap-2 text-muted-foreground"><StatusMark shape="dash" />{t.noFile}</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

type StateShare = { pct: string; found: string; pairs: string; notFound: string; cantTell: string };

/** Statewide Found share, straight from the manifest summary. Null for sample data or when a count is missing. */
function stateShare(manifest: { madeUp: boolean; summary?: Record<string, unknown> }, locale: Locale): StateShare | null {
  if (manifest.madeUp) return null;
  const n = (k: string) => (typeof manifest.summary?.[k] === "number" ? (manifest.summary[k] as number) : null);
  const found = n("found"), pairs = n("pairsRequired"), notFound = n("notFoundOnline"), cantTell = n("cantTell");
  if (found === null || pairs === null || pairs === 0 || notFound === null || cantTell === null) return null;
  return {
    pct: `${Math.round((found / pairs) * 100)}%`,
    found: formatNumber(found, locale),
    pairs: formatNumber(pairs, locale),
    notFound: formatNumber(notFound, locale),
    cantTell: formatNumber(cantTell, locale),
  };
}

type AnswerBoxProps = { notices: Notice[]; required: RequiredLanguage[]; pending: boolean; year: string | null; why: WhyMap; thumbs: Set<string>; locale: Locale; state: StateShare | null };

function AnswerBox({ notices, required, pending, year, why, thumbs, locale, state }: AnswerBoxProps) {
  const t = getMessages(locale).district.answer;
  const { rows, notOpened } = districtAnswer(notices);
  const namedLanguages = rows.filter((r) => r.language !== NO_LANGUAGE).length;
  const plain = plainSummary(rows.map((r) => r.notice));
  const found = required.filter((r) => r.finding?.verdict === "Found").length;
  const linkOnly = required.filter(isLinkOnly).length;
  // Red only when a language is missing; "Can't tell" alone is not a miss.
  const anyNotFound = required.some((r) => r.finding?.verdict === "Not found online");
  return (
    <section aria-labelledby="answer-heading" className="space-y-6 border-t-4 border-foreground pt-6">
      <h2 id="answer-heading" className="text-3xl sm:text-4xl">{t.heading}</h2>
      {!pending && required.length > 0 ? (
        <>
          <p className="max-w-[38ch] font-serif text-2xl font-semibold leading-snug sm:text-3xl">
            <span className={`mr-2 inline-block text-6xl font-bold leading-none ${found > 0 ? "text-primary" : anyNotFound ? "text-ink" : "text-unknown"}`}>{formatNumber(found, locale)}</span>{" "}
            {t.foundOf(required.length)}
          </p>
          {linkOnly > 0 ? <p className="text-xl">{t.linkOnlyShare(linkOnly, found)}</p> : null}
          {state ? <p className="max-w-[65ch] text-lg text-muted-foreground">{t.compare(state.pct, state.found, state.pairs, state.notFound, state.cantTell)}</p> : null}
          <ParentView required={required} english={rows.find((r) => r.language === "English")?.notice ?? null} thumbs={thumbs} locale={locale} />
          {found === required.length ? <p><a href="#do-heading" className={BUTTON_LINK}>{t.getLetter}</a></p> : null}
          <LanguageTable required={required} year={year} why={why} locale={locale} />
        </>
      ) : null}
      {!pending && required.length === 0 ? (
        <p className="text-xl">
          {t.noneRequired(THRESHOLD_PERCENT, year)}
        </p>
      ) : null}
      {rows.length > 0 ? (
        <>
          {plain.pdfs > 0 ? <p id="plain-summary" className="text-lg font-semibold">{t.plainSummary(plain.all, plain.pdfs)}</p> : null}
          <p className="text-xl">
            {t.rowsIntro(namedLanguages)}
          </p>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.language} className="space-y-1 rounded-md bg-muted p-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg">
                  <a href={r.notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(r.notice, locale)}</a>
                  <AccessBadge status={r.status} locale={locale} />
                </p>
                <p>{statusSentence(r.notice, locale)}</p>
                {fullTestLine(r.notice, locale) ? <p className="text-base text-muted-foreground">{fullTestLine(r.notice, locale)}</p> : null}
                {readingLine(r.notice, locale) ? <p>{readingLine(r.notice, locale)}</p> : null}
              </li>
            ))}
          </ul>
          {notOpened > 0 ? (
            <p>
              {t.notOpened(notOpened)}
            </p>
          ) : null}
        </>
      ) : linkOnly > 0 ? (
        <p className="text-xl">{t.noneOpened}</p>
      ) : (
        <p className="text-xl">
          {t.noneFound(notOpened)}
        </p>
      )}
      {pending ? (
        <p>
          {t.pending}
        </p>
      ) : null}
      <p>
        <a href="#do-heading" className="text-xl font-semibold text-primary underline">{t.askLink}</a>
      </p>
    </section>
  );
}

function FileList({ notices, heading, headingId, openLabel, locale }: { notices: Notice[]; heading: string; headingId: string; openLabel: string; locale: Locale }) {
  const { current, more } = groupNotices(notices);
  if (current.length === 0 && more.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="text-3xl sm:text-4xl">{heading}</h2>
      {current.length > 0 ? <ul className="space-y-3">{current.map((n) => <NoticeItem key={n.id} notice={n} locale={locale} />)}</ul> : null}
      {more.length > 0 ? (
        <details className="space-y-3 rounded-lg bg-card p-4 sm:p-6">
          <summary className="cursor-pointer text-xl font-semibold">{openLabel} ({formatNumber(more.length, locale)})</summary>
          <ul className="mt-3 space-y-3">{more.map((n) => <NoticeItem key={n.id} notice={n} locale={locale} />)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function RequiredSection({ required, why, locale, ask }: { required: RequiredLanguage[]; why: WhyMap; locale: Locale; ask: AskContext }) {
  return (
    <section aria-labelledby="langs-heading" className="space-y-4">
      <h2 id="langs-heading" className="text-3xl sm:text-4xl">{getMessages(locale).district.card.sectionHeading}</h2>
      <ul className="space-y-5">{required.map((r) => <LanguageCard key={r.language} r={r} why={why.get(r.language)} locale={locale} ask={ask} />)}</ul>
    </section>
  );
}

function Term({ badge, children }: { badge: React.ReactNode; children: React.ReactNode }) {
  return (
    <>
      <dt className="whitespace-nowrap">{badge}</dt>
      <dd>{children}</dd>
    </>
  );
}

export function DistrictPage({ locale, cds }: { locale: Locale; cds: string }) {
  const data = getData();
  const view = districtView(data, cds);
  if (!view) notFound();
  const { district, required, englishNotices, otherNotices } = view;
  const pending = data.manifest.languageData === "pending";
  const pair = hearItPair(data, cds);
  const districtNotices = data.notices.filter((n) => n.districtCds === cds);
  // Files already shown in "What I found" are left out of "Other versions found", so that list does not repeat them.
  const shown = new Set(districtAnswer(districtNotices).rows.map((r) => r.notice.id));
  const rest = [...englishNotices, ...otherNotices].filter((n) => !shown.has(n.id));
  // Missing languages first, so the letter box opens on one the parent could not find.
  const letters = lettersFor(pickOrder(required).map((r) => r.language));
  const why = whyMap(required, districtNotices, locale);
  const askContext: AskContext = { districtName: district.name, dataYear: data.manifest.languageDataYear, siteUrl: districtSiteUrl(data.findings, cds) };
  const m = getMessages(locale);
  const t = m.district;

  return (
    <div className="space-y-14">
      <section className="space-y-3">
        <p className="pb-4"><Link href={localePath(locale, "/")} className="text-primary underline">{t.backToSearch}</Link></p>
        <h1 className="text-4xl sm:text-6xl">{district.name}</h1>
        <p className="text-xl text-muted-foreground">
          {t.placeLine(district.city, district.county, formatNumber(district.enrollment, locale), district.source.year)}
        </p>
        <p><Link href={localePath(locale, `/district/${cds}/print`)} className="text-primary underline">{t.printLink}</Link></p>
      </section>

      <AnswerBox notices={districtNotices} required={required} pending={pending} year={data.manifest.languageDataYear} why={why} thumbs={getThumbIds()} locale={locale} state={pending ? null : stateShare(data.manifest, locale)} />

      {pending ? (
        <FileList
          notices={districtNotices.filter((n) => !shown.has(n.id))}
          heading={t.files.foundHeading}
          headingId="docs-heading"
          openLabel={t.files.moreLabel}
          locale={locale}
        />
      ) : (
        <>
          {required.length > 0 ? <RequiredSection required={required} why={why} locale={locale} ask={askContext} /> : null}
          {rest.length > 0 ? (
            <FileList notices={rest} heading={t.files.otherHeading} headingId="other-heading" openLabel={t.files.moreLabel} locale={locale} />
          ) : null}
        </>
      )}

      <PdfAccess notices={districtNotices} locale={locale} />

      {pair ? <HearIt pair={pair} locale={locale} /> : null}

      <section aria-labelledby="do-heading" className="space-y-4 rounded-lg bg-accent p-6 sm:p-8">
        <h2 id="do-heading" className="text-3xl sm:text-4xl">{t.request.heading}</h2>
        <p className="max-w-[65ch]">
          {t.request.intro(
            <a href={EC_48985.url} className="text-primary underline" rel="noopener noreferrer">{t.request.ecCite}</a>,
            <a href={CCR_11316.url} className="text-primary underline" rel="noopener noreferrer">{t.request.ccrCite}</a>,
          )}
        </p>
        <RequestBox
          districtName={district.name}
          required={letters.required}
          other={letters.other}
          missing={letters.missing.map(m.words.languageInSentence)}
          // English pages pass no locale, so the English page sends the browser the same props as before.
          {...(locale === "en" ? {} : { locale })}
        />
      </section>

      <section aria-labelledby="reply-heading" className="space-y-3">
        <h2 id="reply-heading" className="text-3xl sm:text-4xl">{t.reply.heading}</h2>
        <p className="max-w-[65ch]">{t.reply.intro}</p>
        <p>
          <a
            href={issueUrl({ title: t.reply.issueTitle(district.name), body: t.reply.issueBody(district.name, cds) })}
            className="text-xl font-semibold text-primary underline"
            rel="noopener noreferrer"
          >
            {t.reply.link}
          </a>
        </p>
        <p className="text-muted-foreground">{t.reply.checked(formatDate(data.manifest.checkedTo, locale))}</p>
      </section>

      <details className="group space-y-4">
        <summary className="flex cursor-pointer list-none items-center gap-3 [&::-webkit-details-marker]:hidden">
          <ChevronRight aria-hidden="true" className="size-7 shrink-0 transition-transform group-open:rotate-90 sm:size-8" strokeWidth={2.5} />
          <h2 id="meaning-heading" className="text-3xl sm:text-4xl">{t.meaning.heading}</h2>
        </summary>
        <dl className="mt-4 grid max-w-[75ch] gap-x-6 gap-y-4 sm:grid-cols-[auto_1fr]">
          <Term badge={<AccessBadge status="readable" locale={locale} />}>{t.meaning.readable}</Term>
          <Term badge={<AccessBadge status="partly" locale={locale} />}>{t.meaning.partly}</Term>
          <Term badge={<AccessBadge status="not-readable" locale={locale} />}>{t.meaning.notReadable}</Term>
          <Term badge={<AccessBadge status="not-checked" locale={locale} />}>{t.meaning.notChecked}</Term>
          {pending ? null : (
            <>
              <Term badge={<VerdictBadge verdict="Found" locale={locale} />}>{t.meaning.found}</Term>
              <Term badge={<VerdictBadge verdict="Found" basis="link-only" locale={locale} />}>{t.meaning.foundLinkOnly}</Term>
              <Term badge={<VerdictBadge verdict="Not found online" locale={locale} />}>{t.meaning.notFound}</Term>
              <Term badge={<VerdictBadge verdict="Can't tell" locale={locale} />}>{t.meaning.cantTell}</Term>
            </>
          )}
        </dl>
      </details>

      {/* The footer right below already says "Posting online is not the only way…", so this line only adds what the footer does not. */}
      <p className="max-w-[65ch] border-l-[6px] border-primary pl-5 font-serif text-xl font-semibold">{t.closing.trim()}</p>
    </div>
  );
}
