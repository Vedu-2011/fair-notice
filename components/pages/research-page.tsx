import Link from "next/link";
import type { ReactNode } from "react";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";
import { getData } from "@/lib/data/load";
import { getAccuracy, getAiCheck, getFollowUp, getRigor, getValidation } from "@/lib/data/accuracy-load";
import { formatDate, formatNumber } from "@/lib/content/format";
import { CCR_11316, EC_48985 } from "@/lib/content/law";
import type { RigorSummary } from "@/lib/content/accuracy";
import type { ValidationSummary, ValidationVerdict } from "@/lib/content/validation";
import { ExpertsSection } from "@/components/research/experts-section";
import { hasPdfFeatures, PdfFeaturesSection } from "@/components/research/pdf-features-section";
import { hasResultCharts, ResultChartsSection } from "@/components/research/charts-section";
import { buildResearchFacts, citationText, CONTACT_EMAIL, type ResearchFacts } from "@/lib/content/research";

type Words = ReturnType<typeof getMessages>["research"];
type Num = (x: number) => string;

const H2 = "text-3xl sm:text-4xl";
const LINK = "font-semibold text-primary underline";
const EC_48980_URL = "https://leginfo.legislature.ca.gov/faces/codes_displaySection.xhtml?lawCode=EDC&sectionNum=48980";
const AUDITOR_URL = "https://www.auditor.ca.gov/pdfs/reports/2005-137.pdf";
const VERAPDF_URL = "https://verapdf.org/";

/** File names are not translated, so they live here, not in the messages. */
const DATA_FILES = ["findings.csv", "findings.json", "districts.csv", "notices.csv", "DATA-DICTIONARY.md"] as const;

const external = { rel: "noopener noreferrer" } as const;

/** Where I read each state's rule. Some are public copies because the state site needs JavaScript or blocks tools. */
const STATE_RULE_URLS: Record<string, string> = {
  ny: "https://www.law.cornell.edu/regulations/new-york/8-NYCRR-154-2.3",
  tx: "https://texas.public.law/statutes/tex._educ._code_section_29.056",
  wa: "https://app.leg.wa.gov/RCW/default.aspx?cite=28A.183.040",
  il: "https://www.ilga.gov/Documents/legislation/ilcs/documents/010500050K14C-4.htm",
  ma: "https://malegislature.gov/Laws/GeneralLaws/PartI/TitleXII/Chapter71A/Section12",
  fl: "https://www.flrules.org/gateway/ruleNo.asp?id=6A-6.0902",
  mn: "https://www.revisor.mn.gov/statutes/cite/124D.61",
  or: "https://www.law.cornell.edu/regulations/oregon/Or-Admin-Code-SS-581-021-0260",
  nj: "https://www.nj.gov/education/code/current/title6a/chap15.pdf",
  hi: "https://boe.hawaii.gov/policies/Board%20Policies/Multilingualism%20for%20Equitable%20Education.pdf",
};

function Section({ id, heading, children }: { id: string; heading: string; children: ReactNode }) {
  return (
    <section aria-labelledby={`${id}-heading`} id={id} className="scroll-mt-6 space-y-4">
      <h2 id={`${id}-heading`} className={H2}>{heading}</h2>
      {children}
    </section>
  );
}

function pct(n: number): string {
  return Number.isInteger(n) ? String(n) : n.toFixed(1);
}

/** Right out of settled, with its 95% range, for the verdicts a test scored. */
function ResultsTable({ f, w, n, locale }: { f: ResearchFacts; w: Words; n: Num; locale: Locale }) {
  const v = getMessages(locale).words.verdict;
  const t = f.freshTest;
  if (!t || !t.found || !t.notFound) return null;
  const rows = [
    { label: v.Found, s: t.found },
    { label: v["Not found online"], s: t.notFound },
  ];
  return (
    <div role="region" aria-label={w.sure.rangeNote} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
      <table className="w-full min-w-[30rem] text-lg">
        <caption className="sr-only">{w.sure.fresh(n(t.pairs))}</caption>
        <thead className="bg-door text-on-door">
          <tr>
            <th scope="col" className="px-4 py-3 text-left">{w.sure.cols.verdict}</th>
            <th scope="col" className="px-4 py-3 text-right">{w.sure.cols.right}</th>
            <th scope="col" className="px-4 py-3 text-right">{w.sure.cols.share}</th>
            <th scope="col" className="px-4 py-3 text-right">{w.sure.cols.range}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ label, s }) => (
            <tr key={label} className="even:bg-wall">
              <th scope="row" className="px-4 py-3 text-left font-semibold">{label}</th>
              <td className="px-4 py-3 text-right tabular-nums">{w.sure.ofText(n(s.right), n(s.of))}</td>
              <td className="px-4 py-3 text-right tabular-nums">{pct(s.percent)}%</td>
              <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{pct(s.low)}% – {pct(s.high)}%</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** The 1000-document second-reader re-check: agreement per label with its 95% range and kappa, then the plain code check. */
function RigorBlock({ r, w, n }: { r: RigorSummary; w: Words; n: Num }) {
  const s = w.sure;
  const read = n(r.read);
  return (
    <div className="space-y-3">
      <h3 className="pt-2 text-2xl">{s.rigorHeading}</h3>
      <p className="max-w-[65ch]">{s.rigorIntro(read, n(r.frame))}</p>
      <div role="region" aria-label={s.rigorCaption(read)} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
        <table className="w-full min-w-[44rem] text-lg">
          <caption className="sr-only">{s.rigorCaption(read)}</caption>
          <thead className="bg-door text-on-door">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">{s.rigorCols.label}</th>
              <th scope="col" className="px-4 py-3 text-right">{s.rigorCols.all}</th>
              <th scope="col" className="px-4 py-3 text-right">{s.rigorCols.range}</th>
              <th scope="col" className="px-4 py-3 text-right">{s.rigorCols.kappa}</th>
              <th scope="col" className="px-4 py-3 text-right">{s.rigorCols.both}</th>
            </tr>
          </thead>
          <tbody>
            {r.fields.map(({ key, value: v }) => (
              <tr key={key} className="even:bg-wall">
                <th scope="row" className="px-4 py-3 text-left font-semibold">{s.rigorFields[key]}</th>
                <td className="px-4 py-3 text-right tabular-nums">{s.rigorCell(n(v.agree), n(v.n), pct(v.agreementPct))}</td>
                <td className="whitespace-nowrap px-4 py-3 text-right tabular-nums">{pct(v.wilson95[0])}% – {pct(v.wilson95[1])}%</td>
                <td className="px-4 py-3 text-right tabular-nums">{v.kappa.toFixed(2)}</td>
                <td className="px-4 py-3 text-right tabular-nums">{s.rigorCell(n(v.bothAgree), n(v.bothAnswered), pct(v.bothAgreementPct))}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-[65ch] text-muted-foreground">{s.rigorKappa}</p>
      {r.englishToCantTell > 0 ? <p className="max-w-[65ch]">{s.rigorEnglish(n(r.englishToCantTell))}</p> : null}
      <p className="max-w-[65ch]">
        {s.rigorText(
          n(r.languageText.documentsWhereTextDecides),
          pct(r.languageText.firstReaderMatchesText.matchPct),
          pct(r.languageText.secondReaderMatchesText.matchPct),
          n(r.yearText.documentsWhereTextDecides),
          pct(r.yearText.firstReaderMatchesText.matchPct),
          pct(r.yearText.secondReaderMatchesText.matchPct),
        )}
      </p>
    </div>
  );
}

/** The 120-answer fresh check: a new blind AI reader against each published verdict, with a 95% Wilson range. */
function ValidationBlock({ v, w, n, locale }: { v: ValidationSummary; w: Words; n: Num; locale: Locale }) {
  const t = w.sure.validation;
  const verdicts = getMessages(locale).words.verdict;
  const quota = (key: string): string => n(v.quota[key] ?? 0);
  const cell = (right: number, of: number, p: number | null): string => (p === null ? "–" : t.cell(n(right), n(of), pct(p)));
  const rows: { label: string; d: ValidationVerdict; opened: boolean }[] = [
    { label: verdicts.Found, d: v.found, opened: false },
    { label: t.rowFoundOpened, d: v.found, opened: true },
    { label: verdicts["Not found online"], d: v.notFound, opened: false },
  ];
  const review = v.disagreementReview;
  const ct = v.cantTell;
  return (
    <div className="space-y-3">
      <h3 className="pt-2 text-2xl">{t.heading}</h3>
      <p className="max-w-[65ch]">{t.intro(n(v.sample), quota("Found"), quota("Not found online"), n(ct.pairs))}</p>
      <div role="region" aria-label={t.caption(n(v.sample))} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
        <table className="w-full min-w-[52rem] text-lg">
          <caption className="sr-only">{t.caption(n(v.sample))}</caption>
          <thead className="bg-door text-on-door">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">{t.cols.verdict}</th>
              <th scope="col" className="px-4 py-3 text-right">{t.cols.agree}</th>
              <th scope="col" className="px-4 py-3 text-right">{t.cols.disagree}</th>
              <th scope="col" className="px-4 py-3 text-right">{t.cols.unsettled}</th>
              <th scope="col" className="px-4 py-3 text-right">{t.cols.precision}</th>
              <th scope="col" className="px-4 py-3 text-right">{t.cols.range}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ label, d, opened }) => {
              const agree = opened ? d.agreeOpenedOrNone : d.agree;
              const settled = agree + d.disagree;
              const p = opened ? d.precisionOpenedOnlyPct : d.precisionPct;
              const r = opened ? d.wilson95OpenedOnly : d.wilson95;
              return (
                <tr key={label} className="even:bg-wall">
                  <th scope="row" className="px-4 py-3 text-left font-semibold">{label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{n(agree)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{n(d.disagree)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{opened ? "–" : n(d.unsettled)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{cell(agree, settled, p)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{r ? `${pct(r[0])}% – ${pct(r[1])}%` : "–"}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <p className="max-w-[65ch]">{t.foundNote(n(v.found.agreeListedOnly), n(v.found.agree))}</p>
      <p className="max-w-[65ch]">{t.notFoundNote(n(v.notFound.pairs))}</p>
      {ct.hidPostedPct !== null && ct.hidPostedWilson95 ? (
        <p className="max-w-[65ch]">
          {t.cantTell(n(ct.readerYes), n(ct.readerYesOpened), n(ct.readerSettled), pct(ct.hidPostedPct), pct(ct.hidPostedWilson95[0]), pct(ct.hidPostedWilson95[1]), n(ct.readerCantCheck))}
        </p>
      ) : null}
      <p className="max-w-[65ch]">
        {t.disagreements(n(review["reader-missed"] ?? 0), n(review["published-wrong"] ?? 0), n(review["published-missed"] ?? 0), n(review.unsettled ?? 0))}
      </p>
      <p className="max-w-[65ch] text-muted-foreground">{t.limits}</p>
    </div>
  );
}

function HowSure({ f, w, n, locale, validation }: { f: ResearchFacts; w: Words; n: Num; locale: Locale; validation: ValidationSummary | null }) {
  const s = w.sure;
  const fresh = f.freshTest;
  const first = f.firstTest;
  const ai = f.aiCheck;
  const firstFound = first ? first.found : null;
  const firstNotFound = first ? first.notFound : null;
  const rigor = f.rigor;
  const nothingYet = !fresh && !first && !ai && !rigor && !validation;
  const changed = ai ? ai.changedMarked + ai.changedUnmarked : 0;
  const nf = fresh?.notFound ?? null;
  return (
    <Section id="sure" heading={w.contents.sure}>
      {nothingYet ? <p className="max-w-[65ch]">{s.notRunYet}</p> : <p className="max-w-[65ch]">{s.intro}</p>}
      {fresh ? (
        <div className="space-y-3">
          <p className="max-w-[65ch] text-lg font-semibold">{s.fresh(n(fresh.pairs))}</p>
          <ResultsTable f={f} w={w} n={n} locale={locale} />
          {nf ? <p className="max-w-[65ch]">{s.freshNotFound(n(nf.right), n(nf.of), pct(nf.percent), pct(nf.low), pct(nf.high), n(nf.of - nf.right))}</p> : null}
          {fresh.found ? <p className="max-w-[65ch]">{s.freshFound(n(fresh.found.right), n(fresh.found.of), pct(fresh.found.percent), pct(fresh.found.low), pct(fresh.found.high))}</p> : null}
          {fresh.nfAllSpanish ? <p className="max-w-[65ch]">{s.freshSpanish}</p> : null}
          <p className="max-w-[65ch] text-muted-foreground">{s.rangeNote}</p>
        </div>
      ) : null}
      {first && firstFound && firstNotFound ? (
        <p className="max-w-[65ch]">{s.first(n(first.pairs), n(firstFound.right), n(firstFound.settled), n(firstNotFound.right), n(firstNotFound.settled))}</p>
      ) : null}
      {rigor ? <RigorBlock r={rigor} w={w} n={n} /> : null}
      {validation ? <ValidationBlock v={validation} w={w} n={n} locale={locale} /> : null}
      {ai ? (
        <>
          {rigor ? null : (
            <p className="max-w-[65ch]">{s.ai(n(ai.read), n(ai.language.agree), n(ai.language.of), n(ai.year.agree), n(ai.year.of), n(ai.kind.agree), n(ai.kind.of))}</p>
          )}
          {f.pairs !== null && f.aiDependent !== null ? (
            <p className="max-w-[65ch]">{s.swap(n(changed), n(f.pairs), n(ai.changedMarked), n(f.aiDependent), n(ai.foundChanged))}</p>
          ) : null}
        </>
      ) : null}
      {nothingYet ? null : <p className="max-w-[65ch] font-semibold">{s.noHuman}</p>}
      {nothingYet ? null : <p className="max-w-[65ch]">{s.docs}</p>}
    </Section>
  );
}

/** "Could this work elsewhere?": ten other states and the federal rules, with where I read each one. */
function Elsewhere({ w }: { w: Words }) {
  const e = w.elsewhere;
  return (
    <Section id="elsewhere" heading={e.heading}>
      <p className="max-w-[65ch]">{e.intro}</p>
      <div role="region" aria-label={e.tableCaption} tabIndex={0} className="overflow-x-auto rounded-[3px] bg-card focus-visible:outline-3">
        <table className="w-full min-w-[48rem] text-lg">
          <caption className="sr-only">{e.tableCaption}</caption>
          <thead className="bg-door text-on-door">
            <tr>
              <th scope="col" className="px-4 py-3 text-left">{e.cols.state}</th>
              <th scope="col" className="px-4 py-3 text-left">{e.cols.rule}</th>
              <th scope="col" className="px-4 py-3 text-left">{e.cols.number}</th>
              <th scope="col" className="px-4 py-3 text-left">{e.cols.what}</th>
            </tr>
          </thead>
          <tbody>
            {e.rows.map((row) => (
              <tr key={row.id} className="align-top even:bg-wall">
                <th scope="row" className="px-4 py-3 text-left font-semibold">{row.state}</th>
                <td className="px-4 py-3">
                  <a href={STATE_RULE_URLS[row.id]} aria-label={e.sourceLabel(row.state, row.rule)} className={LINK} {...external}>{row.rule}</a>
                </td>
                <td className="px-4 py-3">{row.number}</td>
                <td className="px-4 py-3">{row.what}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="max-w-[65ch]">{e.federal}</p>
      <p className="max-w-[65ch]">{e.meaning}</p>
      <p className="max-w-[65ch] text-muted-foreground">{e.unclear}</p>
    </Section>
  );
}

export function ResearchPage({ locale }: { locale: Locale }) {
  const { research: w, common } = getMessages(locale);
  const n: Num = (x) => formatNumber(x, locale);
  const data = getData();
  const real = !data.manifest.madeUp;
  const f = buildResearchFacts(data.manifest, real ? getAccuracy() : null, real ? getFollowUp() : { rescore: null, fresh: null }, real ? getAiCheck() : null, real ? getRigor() : null);
  const opt = (x: number | null): string | null => (x === null ? null : n(x));
  const from = formatDate(f.checkedFrom, locale);
  const to = formatDate(f.checkedTo, locale);
  const freshNf = f.freshTest?.notFound ?? null;
  const missedShare = freshNf ? pct(Math.round(((freshNf.of - freshNf.right) / freshNf.of) * 1000) / 10) : null;
  const m = w.measured;
  const lim = w.limits.items;
  const mail = `mailto:${CONTACT_EMAIL}?subject=${encodeURIComponent(w.use.subject)}`;
  return (
    <div className="space-y-12">
      <section className="space-y-4">
        <h1 className="text-4xl sm:text-6xl">{w.title}</h1>
        <p className="max-w-[65ch] text-xl">{w.lead}</p>
        {w.translationNote ? <p className="max-w-[65ch] rounded-[3px] bg-wall p-4">{w.translationNote}</p> : null}
        {f.madeUp ? <p className="rounded-[3px] bg-sample-bg p-4 font-semibold text-sample-fg">{w.madeUp}</p> : null}
        <nav aria-label={w.contentsLabel}>
          <ul className="flex flex-wrap gap-x-6 gap-y-2 text-lg">
            {(["question", "measured", "results", "sure", "pdf", "experts", "limits", "open", "elsewhere", "use"] as const).filter((id) => (id !== "pdf" || hasPdfFeatures(data)) && (id !== "results" || hasResultCharts(data))).map((id) => (
              <li key={id}><a href={`#${id}`} className={LINK}>{w.contents[id]}</a></li>
            ))}
          </ul>
        </nav>
      </section>

      <Section id="question" heading={w.question.heading}>
        <p className="max-w-[65ch]">{w.question.body}</p>
        <p className="max-w-[65ch] font-semibold">{w.question.notAsking}</p>
        <p className="max-w-[65ch]">
          {w.question.before()} <a href={AUDITOR_URL} className={LINK} {...external}>{w.question.auditorLink}</a>.
        </p>
      </Section>

      <Section id="measured" heading={m.heading}>
        <p className="max-w-[65ch]">{m.intro}</p>
        <ol className="max-w-[65ch] list-decimal space-y-3 pl-6">
          <li>{m.steps.owe(f.languageDataYear ?? "", opt(f.schoolsAt15Percent), opt(f.pairs))}</li>
          <li>{m.steps.check}</li>
          <li>{m.steps.crawl(from, to, opt(f.districtsCrawled))}</li>
          <li>{m.steps.read(opt(f.aiLabeled), opt(f.aiDependent), opt(f.pairs))}</li>
          <li>{m.steps.verdict}</li>
          <li>{m.steps.pdf}</li>
        </ol>
        <h3 className="pt-2 text-2xl">{m.sourcesHeading}</h3>
        <ul className="max-w-[65ch] list-disc space-y-1 pl-6">
          {f.sources.map((s) => <li key={`${s.name}|${s.file}`}><span lang="en">{s.name}: {s.file}</span>, {m.sourceYear(s.year)}</li>)}
          <li><a href={EC_48985.url} className={LINK} {...external}>{m.links.ec48985}</a></li>
          <li><a href={EC_48980_URL} className={LINK} {...external}>{m.links.ec48980}</a></li>
          <li><a href={CCR_11316.url} className={LINK} {...external}>{m.links.ccr11316}</a></li>
          <li><a href={VERAPDF_URL} className={LINK} {...external}>{m.links.vera}</a></li>
        </ul>
        <p className="max-w-[65ch]">{m.sourcesNote}</p>
        <p><Link href={localePath(locale, "/method")} className={LINK}>{m.methodLink}</Link></p>
      </Section>

      <ResultChartsSection data={data} locale={locale} />

      <HowSure f={f} w={w} n={n} locale={locale} validation={real ? getValidation() : null} />

      <PdfFeaturesSection data={data} locale={locale} />

      <ExpertsSection locale={locale} read={f.rigor ? n(f.rigor.read) : null} />

      <Section id="limits" heading={w.limits.heading}>
        <ul className="max-w-[65ch] list-disc space-y-2 pl-6">
          <li>{lim.online}</li>
          <li>{lim.robots(opt(f.documentsNotOpenedForRobots))}</li>
          <li>{lim.recall(missedShare)}</li>
          <li>{lim.secondReader}</li>
          <li>{lim.year(f.languageDataYear ?? "")}</li>
          {f.districtsNotCrawled !== null && f.districtsStatewide !== null ? (
            <li>{lim.notCrawled(n(f.districtsNotCrawled), n(f.districtsStatewide))}</li>
          ) : null}
          <li>{lim.older}</li>
        </ul>
        <p className="max-w-[65ch] font-display text-2xl font-bold leading-snug sm:text-3xl">{common.notTheWholeStory}</p>
      </Section>

      <Section id="open" heading={w.open.heading}>
        <p className="max-w-[65ch]">{w.open.intro}</p>
        <ol className="space-y-4">
          {w.open.questions.map((item) => (
            <li key={item.q} className="max-w-[65ch] space-y-1">
              <p className="text-xl font-semibold">{item.q}</p>
              <p><span className="font-semibold">{w.open.needs}</span> {item.needs}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Elsewhere w={w} />

      <Section id="use" heading={w.use.heading}>
        <p className="max-w-[65ch]">{w.use.intro}</p>
        <ul className="space-y-2">
          {DATA_FILES.map((file, i) => {
            const note = [w.use.files.findings, w.use.files.findingsJson, w.use.files.districts, w.use.files.notices, w.use.files.dictionary][i];
            return (
              <li key={file}>
                <a href={`/data/${file}`} download aria-label={w.use.fileLabel(file)} className={LINK}>{file}</a>: {note}
              </li>
            );
          })}
        </ul>
        <p className="max-w-[65ch]">{w.use.license}</p>

        <h3 className="pt-2 text-2xl">{w.use.citeHeading}</h3>
        <p className="max-w-[65ch]">{w.use.citeIntro}</p>
        <blockquote lang="en" className="max-w-[65ch] rounded-[3px] bg-wall p-4 font-mono text-base">{citationText(f.publishedAt)}</blockquote>
        <p><a href="/data/CITATION.cff" download className={LINK}>{w.use.citationFile}</a></p>

        <h3 className="pt-2 text-2xl">{w.use.contactHeading}</h3>
        <p className="max-w-[65ch]">{w.use.contactBody}</p>
        <p><a href={mail} className={LINK}>{CONTACT_EMAIL}</a></p>
        <p className="max-w-[65ch] text-muted-foreground">{w.use.safety}</p>
      </Section>
    </div>
  );
}
