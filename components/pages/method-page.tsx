import Link from "next/link";
import type { ReactNode } from "react";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { CCR_11316, EC_48985, LAW_ES } from "@/lib/content/law";
import { THRESHOLD_PERCENT } from "@/lib/schema";
import { getData, getPdfUaRules } from "@/lib/data/load";
import { plainRuleFor, type PdfUaRules } from "@/lib/content/pdfua-rules";
import { KIMMONS_QUOTE } from "@/lib/content/expert-quote";
import { accessFacts, methodCounts } from "@/lib/data/facts";
import { formatNumber, plural } from "@/lib/content/format";
import { REQUEST_LETTERS } from "@/lib/content/request-letters";
import { getAccuracy, getAiCheck, getFollowUp, getRigor } from "@/lib/data/accuracy-load";
import { HowSure } from "@/components/method/how-sure";
import { RightChart, type RightRow } from "@/components/site/right-chart";
import { CorrectionsSection, DataSection, FaqSection } from "@/components/method/trust-sections";
import type { Accuracy, AiCheck, FollowUp, RigorSummary, Settled } from "@/lib/content/accuracy";
import { getMessages, type Messages } from "@/messages";

type MethodWords = Messages["method"];

/** The official English text, shown under an unofficial translation (Spanish pages only). */
interface Original {
  text: string;
  label: string;
}

function Quote({ text, cite, url, note, original }: {
  text: string;
  cite: string;
  url: string;
  note?: string;
  original?: Original;
}) {
  return (
    <figure className="max-w-[70ch] space-y-3 border-l-[6px] border-primary py-1 pl-5">
      <blockquote cite={url} className="font-serif text-xl">“{text}”</blockquote>
      {original ? (
        <>
          <p className="text-muted-foreground">{original.label}</p>
          <blockquote lang="en" cite={url} className="font-serif text-lg">“{original.text}”</blockquote>
        </>
      ) : null}
      <figcaption>
        <a href={url} className="font-semibold text-primary underline" rel="noopener noreferrer">{cite}</a>
        {note ? <span className="block text-muted-foreground">{note}</span> : null}
      </figcaption>
    </figure>
  );
}

/** The one expert quote, word for word in English (with permission), then what I did because of it. */
function ExpertQuote({ m }: { m: MethodWords }) {
  const q = KIMMONS_QUOTE;
  return (
    <>
      <figure id="expert-quote" className="max-w-[70ch] space-y-3 border-l-[6px] border-primary py-1 pl-5">
        <blockquote lang="en" className="font-serif text-xl">“{q.text}”</blockquote>
        {m.ai.expertTranslation ? (
          <>
            <p className="text-muted-foreground">{m.ai.expertTranslationLabel}</p>
            <p className="font-serif text-lg">“{m.ai.expertTranslation}”</p>
          </>
        ) : null}
        <figcaption>{m.ai.expertAttribution(q.name, q.org)}</figcaption>
      </figure>
      <p className="max-w-[65ch]">{m.ai.expertDid}</p>
    </>
  );
}

/** The three law quotes: English as is; Spanish shows an unofficial translation with the official English under it. */
function LawQuotes({ locale, m }: { locale: Locale; m: MethodWords }) {
  if (locale === "en") {
    return (
      <>
        <Quote text={EC_48985.a} cite={`${EC_48985.cite}(a)`} url={EC_48985.url} note={m.law.copiedNote} />
        <Quote text={EC_48985.c} cite={`${EC_48985.cite}(c)`} url={EC_48985.url} />
        <Quote text={CCR_11316.text} cite={CCR_11316.cite} url={CCR_11316.url} note={m.law.history(CCR_11316.history)} />
      </>
    );
  }
  const label = m.law.officialLabel;
  return (
    <>
      <Quote text={LAW_ES.ec48985.a} cite={`${LAW_ES.ec48985.cite}(a)`} url={EC_48985.url} note={m.law.copiedNote}
        original={{ text: EC_48985.a, label }} />
      <Quote text={LAW_ES.ec48985.c} cite={`${LAW_ES.ec48985.cite}(c)`} url={EC_48985.url}
        original={{ text: EC_48985.c, label }} />
      <Quote text={LAW_ES.ccr11316.text} cite={LAW_ES.ccr11316.cite} url={CCR_11316.url}
        note={m.law.history(LAW_ES.ccr11316.history)} original={{ text: CCR_11316.text, label }} />
    </>
  );
}

/** Exact quotes stay one click away, so the plain steps come first. Closed until opened. */
function RuleText({ label, children }: { label: string; children: ReactNode }) {
  return (
    <details className="rounded-md bg-muted p-4">
      <summary className="cursor-pointer text-lg font-semibold text-primary underline">{label}</summary>
      <div className="space-y-4 pt-4">{children}</div>
    </details>
  );
}

/** Plain wording for a veraPDF rule. A rule with no wording in this language shows veraPDF's English text, marked as English. */
function PlainRule({ rule, description, locale }: { rule: string; description: string; locale: Locale }): ReactNode {
  const plain = plainRuleFor(rule, locale);
  if (plain !== null) return plain;
  return locale === "en" ? description : <span lang="en">{description}</span>;
}

function CommonRules({ rules, locale, m }: { rules: PdfUaRules; locale: Locale; m: MethodWords }) {
  if (rules.rules.length === 0) return null;
  const n = (x: number) => formatNumber(x, locale);
  const sorted = [...rules.rules].sort((a, b) => a.rank - b.rank);
  return (
    <div className="space-y-3">
      <h3 id="rules-heading" className="pt-2 text-2xl">{m.pdf.rulesHeading}</h3>
      <p>{m.pdf.rulesIntro(n(rules.tested))}</p>
      <ol className="space-y-3">
        {sorted.map((r) => (
          <li key={r.rule} className="rounded-md bg-card p-4">
            <p className="text-lg"><strong>{m.pdf.ruleCount(n(r.pdfsFailing), n(rules.tested))}</strong> <PlainRule rule={r.rule} description={r.description} locale={locale} /></p>
          </li>
        ))}
      </ol>
      <RuleText label={m.showRuleText}>
        <ol className="space-y-2">
          {sorted.map((r) => (
            <li key={r.rule}>{m.pdf.veraRule(r.rule, r.description)}</li>
          ))}
        </ol>
      </RuleText>
    </div>
  );
}

/** The blind test, the re-score and the fresh blind test as two bar charts: "Found" and "Not found online". */
function AccuracyCharts({ acc, follow, locale, m }: { acc: Accuracy; follow: FollowUp; locale: Locale; m: MethodWords }) {
  const c = m.accuracy.chart;
  const v = getMessages(locale).words.verdict;
  const say = (right: number, of: number, pct: number) => c.right(formatNumber(right, locale), formatNumber(of, locale), pct);
  const found: RightRow[] = [
    { label: c.first, right: acc.found.yes, of: acc.found.yes + acc.found.no },
    ...(follow.rescore ? [{ label: c.rescore, ...asRow(follow.rescore.found) }] : []),
    ...(follow.fresh ? [{ label: c.fresh, ...asRow(follow.fresh.found) }] : []),
  ];
  const notFound: RightRow[] = [
    { label: c.first, right: acc.notFound.no, of: acc.notFound.yes + acc.notFound.no },
    ...(follow.rescore ? [{ label: c.rescore, ...asRow(follow.rescore.notFound) }] : []),
    ...(follow.fresh ? [{ label: c.fresh, ...asRow(follow.fresh.notFound) }] : []),
  ];
  return (
    <div className="space-y-6 rounded-lg bg-card p-5 shadow-[0_1px_2px_rgb(29_27_24/0.06),0_6px_20px_-8px_rgb(29_27_24/0.18)] sm:p-8">
      <h3 id="accuracy-charts" className="text-2xl">{c.heading}</h3>
      <div className="max-w-[46rem] space-y-8">
        <RightChart title={c.title(v.Found)} rows={found} testCol={c.testCol} rightCol={c.rightCol} say={say} />
        <RightChart title={c.title(v["Not found online"])} rows={notFound} testCol={c.testCol} rightCol={c.rightCol} say={say} />
      </div>
      <p className="max-w-[65ch] text-base text-muted-foreground">{c.note}</p>
    </div>
  );
}

const asRow = (s: Settled) => ({ right: s.right, of: s.settled });

/** Headline of the blind check (docs/ACCURACY.md), counted from bench/results.json. Live data only. */
function AccuracySection({ acc, follow, locale, m }: { acc: Accuracy; follow: FollowUp; locale: Locale; m: MethodWords }) {
  const { found, notFound, cantTell } = acc;
  const w = m.accuracy;
  const n = (x: number) => formatNumber(x, locale);
  const morePairs = (x: number) => plural(x, w.morePair, w.morePairs, locale);
  const pct = (part: number, whole: number) => (whole > 0 ? `${Math.round((part / whole) * 100)}%` : w.noPairs);
  const share = (s: Settled) => pct(s.right, s.settled);
  const foundSettled = found.yes + found.no;
  const nfSettled = notFound.yes + notFound.no;
  return (
    <section aria-labelledby="accuracy-heading" className="space-y-4 border-t-4 border-foreground pt-6">
      <h2 id="accuracy-heading" className="text-3xl sm:text-4xl">{w.heading}</h2>
      <p className="max-w-[65ch]">{w.intro(n(acc.scored))}</p>
      <ul className="grid gap-4 lg:grid-cols-3">
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">{w.found(n(found.yes), n(foundSettled))}</p>
          {found.cantCheck > 0 ? <p>{w.notChecked(morePairs(found.cantCheck))}</p> : null}
        </li>
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">{w.notFound(n(notFound.no), n(nfSettled), pct(notFound.no, nfSettled))}</p>
          <p>{w.notFoundBody(n(notFound.yes), notFound.cantCheck > 0 ? w.notFoundTail(morePairs(notFound.cantCheck)) : "")}</p>
        </li>
        <li className="space-y-1 rounded-md bg-muted p-5">
          <p className="text-2xl font-semibold">{w.cantTell(n(cantTell.yes), n(cantTell.pairs))}</p>
          <p>{w.cantTellBody(n(cantTell.no), n(cantTell.cantCheck))}</p>
        </li>
      </ul>
      {follow.rescore ? (
        <p className="max-w-[65ch]">
          {w.rescore(
            n(follow.rescore.found.right),
            n(follow.rescore.found.settled),
            n(follow.rescore.notFound.right),
            n(follow.rescore.notFound.settled),
            share(follow.rescore.notFound),
          )}
        </p>
      ) : null}
      {follow.fresh ? (
        <p id="fresh-test" className="max-w-[65ch] text-lg font-semibold">
          {w.fresh(
            n(follow.fresh.pairs),
            n(follow.fresh.found.right),
            n(follow.fresh.found.settled),
            n(follow.fresh.notFound.right),
            n(follow.fresh.notFound.settled),
            share(follow.fresh.notFound),
            follow.fresh.nfAllSpanish,
          )}
        </p>
      ) : null}
      <AccuracyCharts acc={acc} follow={follow} locale={locale} m={m} />
      <p className="max-w-[65ch]">{w.closing}</p>
    </section>
  );
}

type RigorCounts = { kind: number; year: number; dependent: number; pairs: number };

/** The AI-dependence counts from manifest.summary; null for data published before they existed. */
function rigorCounts(summary: Record<string, number> | undefined): RigorCounts | null {
  const s = summary ?? {};
  const { aiChangedKind: kind, aiChangedSchoolYear: year, aiDependent: dependent, pairsRequired: pairs } = s;
  return [kind, year, dependent, pairs].every((x) => typeof x === "number") ? { kind, year, dependent, pairs } : null;
}

/** "What code measures vs what AI decided": one row per step, then how the AI labels were checked. */
function WhoDecides({ counts, check, sure, locale, m, n }: {
  counts: RigorCounts;
  check: AiCheck | null;
  sure: RigorSummary | null;
  locale: Locale;
  m: MethodWords;
  n: (x: number) => string;
}) {
  const t = m.ai.table;
  const pct = (a: number, of: number) => `${Math.round((a / of) * 100)}%`;
  return (
    <>
      <div className="overflow-x-auto">
        <table className="w-full max-w-[75ch] border-collapse text-left text-lg">
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr className="bg-muted">
              <th scope="col" className="p-3">{t.what}</th>
              <th scope="col" className="p-3">{t.who}</th>
            </tr>
          </thead>
          <tbody>
            {t.rows(n(counts.kind), n(counts.year), n(counts.dependent), n(counts.pairs)).map(([what, who]) => (
              <tr key={what} className="odd:bg-card">
                <th scope="row" className="p-3 align-top font-semibold">{what}</th>
                <td className="p-3 align-top">{who}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {sure ? <HowSure rigor={sure} swap={check} locale={locale} /> : check ? (
        <p id="ai-check" className="max-w-[65ch]">
          {m.ai.checked({
            read: n(check.read),
            langAgree: n(check.language.agree),
            langOf: n(check.language.of),
            yearAgree: n(check.year.agree),
            yearOf: n(check.year.of),
            kindAgree: n(check.kind.agree),
            kindOf: n(check.kind.of),
            kindPct: pct(check.kind.agree, check.kind.of),
            marked: n(check.changedMarked),
            dependent: n(check.aiDependent),
            unmarked: check.changedUnmarked,
            found: check.foundChanged,
          })}
        </p>
      ) : null}
    </>
  );
}

export function MethodPage({ locale }: { locale: Locale }) {
  const { method: m, common } = getMessages(locale);
  const n = (x: number) => formatNumber(x, locale);
  const data = getData();
  const rules = getPdfUaRules();
  const { manifest } = data;
  const c = methodCounts(data);
  const a = accessFacts(data);
  const otherDocuments = c.documents - c.pdfsChecked - c.skippedRobots;
  const fields = Object.entries(c.aiByField).sort((a, b) => b[1] - a[1]);
  const accuracy = manifest.madeUp ? null : getAccuracy();
  const rigor = rigorCounts(manifest.summary);
  const aiCheck = manifest.madeUp ? null : getAiCheck();
  const sure = manifest.madeUp ? null : getRigor();
  return (
    <div className="measure space-y-12">
      <section className="space-y-3">
        <h1 className="text-4xl sm:text-6xl">{m.title}</h1>
        <p className="max-w-[65ch] text-xl">{m.lead}</p>
        <ol aria-label={m.stepsLabel} className="max-w-[65ch] list-decimal space-y-1 pl-6 text-xl font-semibold">
          {m.steps.map((step) => <li key={step}>{step}</li>)}
        </ol>
        {m.translationNote ? <p className="max-w-[65ch] rounded-md bg-muted p-4">{m.translationNote}</p> : null}
      </section>

      {manifest.madeUp ? null : <FaqSection manifest={manifest} locale={locale} />}

      {accuracy ? <AccuracySection acc={accuracy} follow={getFollowUp()} locale={locale} m={m} /> : null}

      {accuracy ? <CorrectionsSection manifest={manifest} acc={accuracy} follow={getFollowUp()} aiCheck={aiCheck} locale={locale} /> : null}

      <section aria-labelledby="law-heading" className="space-y-4">
        <h2 id="law-heading" className="text-3xl sm:text-4xl">{m.law.heading}</h2>
        <p>{m.law.body(THRESHOLD_PERCENT)}</p>
        <RuleText label={m.showRuleText}>
          <LawQuotes locale={locale} m={m} />
        </RuleText>
      </section>

      <section aria-labelledby="math-heading" className="space-y-4">
        <h2 id="math-heading" className="text-3xl sm:text-4xl">{m.math.heading(THRESHOLD_PERCENT)}</h2>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{m.math.step1}</li>
          <li>{m.math.step2}</li>
          <li>{m.math.step3(THRESHOLD_PERCENT)}</li>
          <li>{m.math.step4(THRESHOLD_PERCENT)}</li>
          <li>{m.math.step5}</li>
        </ol>
        <p className="rounded-md bg-muted p-4 font-mono text-base">{m.math.formula(THRESHOLD_PERCENT)}</p>
        {manifest.languageDataYear ? (
          <p>{m.math.year(manifest.languageDataYear)}</p>
        ) : (
          <p className="rounded-md bg-muted p-4">{m.math.notLoaded}</p>
        )}
      </section>

      <section aria-labelledby="find-heading" className="space-y-4">
        <h2 id="find-heading" className="text-3xl sm:text-4xl">{m.find.heading}</h2>
        {manifest.madeUp ? (
          <p className="rounded-md bg-sample-bg p-4 font-semibold text-sample-fg">{m.find.madeUp}</p>
        ) : null}
        <ol className="list-decimal space-y-2 pl-6">
          <li>{m.find.step1}</li>
          <li>{m.find.step2}</li>
          <li>{m.find.step3}</li>
          <li>{m.find.step4}</li>
          <li>{m.find.step5}</li>
        </ol>
        <h3 id="counts-heading" className="pt-2 text-2xl">{m.find.countsHeading}</h3>
        <p>{m.find.countsIntro}</p>
        <div className="grid gap-5 lg:grid-cols-2">
          <div className="space-y-3 rounded-lg bg-card p-6">
            <h4 className="text-xl font-bold">{m.find.everyFile}</h4>
            <ul className="space-y-2">
              <li>{m.find.districts(n(c.districts))}</li>
              <li>{m.find.withDocuments(n(c.districtsWithDocuments))}</li>
              <li>{m.find.documents(n(c.documents))}</li>
              <li>{m.find.pdfs(n(c.pdfsChecked))}</li>
              <li>{m.find.robots(n(c.skippedRobots))}</li>
              <li>{m.find.other(n(otherDocuments))}</li>
            </ul>
          </div>
          <div className="space-y-3 rounded-lg bg-card p-6">
            <h4 className="text-xl font-bold">{m.find.yearlyOnly}</h4>
            <ul className="space-y-2">
              <li>{m.find.yearlyPdfs(n(a.pdfsChecked))}</li>
              <li>{m.find.yearlyPlain(n(a.threeChecks))}</li>
              <li>{m.find.yearlyUa(n(a.pdfUaTested), n(a.pdfUaPassed))}</li>
              <li>{m.find.yearlyRobots(n(a.skippedRobots))}</li>
              <li>{m.find.yearlyCurrent(n(a.districtsWithCurrentNotice))}</li>
            </ul>
          </div>
        </div>
        <h3 className="pt-2 text-2xl">{m.find.robotsHeading}</h3>
        <p>
          {m.find.robotsBody(
            c.skippedRobots > 0
              ? m.find.markedThatWay(plural(c.skippedRobots, m.find.fileIs, m.find.filesAre, locale))
              : m.find.noneMarked,
          )}
        </p>
      </section>

      <section aria-labelledby="ai-heading" className="space-y-4">
        <h2 id="ai-heading" className="text-3xl sm:text-4xl">{m.ai.heading}</h2>
        {rigor ? <WhoDecides counts={rigor} check={aiCheck} sure={sure} locale={locale} m={m} n={n} /> : <p>{m.ai.body}</p>}
        {c.aiLabeled > 0 ? (
          <>
            <p>{m.ai.labeled(plural(c.aiLabeled, m.ai.documentHas, m.ai.documentsHave, locale), m.ai.models(c.aiModels))}</p>
            <ul className="list-disc space-y-1 pl-6">
              {fields.map(([f, count]) => <li key={f}>{m.ai.field(m.aiField[f] ?? f, n(count))}</li>)}
            </ul>
          </>
        ) : (
          <p>{m.ai.noneLabeled}</p>
        )}
        {manifest.ai ? (
          <p>
            {m.ai.run(
              m.ai.model(manifest.ai.model),
              plural(manifest.ai.labeled, m.ai.item, m.ai.items, locale),
              manifest.ai.overriddenByCode !== undefined ? m.ai.overridden(n(manifest.ai.overriddenByCode)) : "",
              manifest.ai.note ? m.ai.note(manifest.ai.note) : "",
            )}
          </p>
        ) : null}
        <p>{m.ai.letters(REQUEST_LETTERS.filter((l) => l.machineTranslated).length)}</p>
        <ExpertQuote m={m} />
        <p>
          <Link href={`${localePath(locale, "/research")}#experts`} className="font-semibold text-primary underline">{m.ai.expertsLink}</Link>
        </p>
      </section>

      <section aria-labelledby="pdf-heading" className="space-y-4">
        <h2 id="pdf-heading" className="text-3xl sm:text-4xl">{m.pdf.heading}</h2>
        <p>{m.pdf.intro}</p>
        <ol className="list-decimal space-y-2 pl-6">
          <li>{m.pdf.check2}</li>
          <li>{m.pdf.check4}</li>
          <li>{m.pdf.check3}</li>
        </ol>
        {a.pdfsChecked > 0 ? (
          <p id="plain-counts" className="rounded-md bg-muted p-4 text-lg">
            {m.pdf.plainCounts(n(a.pdfsChecked), n(a.tagged), n(a.titled), n(a.langSet), n(a.threeChecks))}
          </p>
        ) : null}
        <p>{m.pdf.plainLimit}</p>
        <p>{m.pdf.check1}</p>
        {a.pdfUaTested > 0 ? <p className="text-muted-foreground">{m.pdf.strict(n(a.pdfUaPassed), n(a.pdfUaTested))}</p> : null}
        {rules ? <CommonRules rules={rules} locale={locale} m={m} /> : null}
      </section>

      <section aria-labelledby="reading-heading" className="space-y-4">
        <h2 id="reading-heading" className="text-3xl sm:text-4xl">{m.reading.heading}</h2>
        <p>{m.reading.p1}</p>
        <p>{m.reading.p2}</p>
      </section>

      <section aria-labelledby="design-heading" className="space-y-4">
        <h2 id="design-heading" className="text-3xl sm:text-4xl">{m.design.heading}</h2>
        <ul className="max-w-[65ch] list-disc space-y-2 pl-6">
          <li>{m.design.font}</li>
          <li>{m.design.status}</li>
          <li>{m.design.tests}</li>
        </ul>
      </section>

      <DataSection locale={locale} />

      <section aria-labelledby="limits-heading" className="space-y-4">
        <h2 id="limits-heading" className="text-3xl sm:text-4xl">{m.limits.heading}</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li>{m.limits.notWholeStory(common.notTheWholeStory)}</li>
          <li>{m.limits.notFound}</li>
          <li>{m.limits.blocked}</li>
          <li>{m.limits.lastYear(THRESHOLD_PERCENT)}</li>
          <li>{m.limits.boundaries}</li>
          <li>{m.limits.fourChecks}</li>
          <li>{m.limits.vera}</li>
          <li>{m.limits.robots}</li>
          <li>{m.limits.older}</li>
        </ul>
      </section>
    </div>
  );
}
