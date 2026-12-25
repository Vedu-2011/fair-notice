import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageAddress, PrintButton } from "@/components/district/print-bits";
import { pickOrder } from "@/components/district/parent-view";
import { alternatesFor, localePath, type Locale } from "@/lib/i18n/locale";
import { fillLetter, lettersFor, REQUEST_LETTERS, type RequestLetter } from "@/lib/content/request-letters";
import { formatDate, formatNumber } from "@/lib/content/format";
import { districtView, type RequiredLanguage } from "@/lib/data/derive";
import { getData } from "@/lib/data/load";
import { districtAnswer, plainSummary } from "@/lib/data/notice-view";
import { plainChecksPassed, THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

type Words = ReturnType<typeof getMessages>;

export function districtPrintMetadata(locale: Locale, cds: string): Metadata {
  const d = getData().districts.find((x) => x.cds === cds);
  const t = getMessages(locale).print;
  return {
    title: d ? t.metaTitle(d.name) : t.metaNotFound,
    ...(d ? { alternates: alternatesFor(locale, `/district/${cds}/print`) } : {}),
    // A handout, not a page to find in a search engine: the full district page is the one to index.
    robots: { index: false },
  };
}

/** The newest file behind a required language's answer: a 2026-27 copy beats 2025-26. */
function bestFile(r: RequiredLanguage): Notice | null {
  return [...r.notices].sort((a, b) => (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "") || a.id.localeCompare(b.id))[0] ?? null;
}

function verdictWord(r: RequiredLanguage, w: Words["words"]): string {
  const f = r.finding;
  if (!f) return w.notCheckedYet;
  return f.verdict === "Found" && f.evidenceBasis === "link-only" ? w.foundLinkOnly : w.verdict[f.verdict];
}

function plainCell(n: Notice | null, t: Words["print"]["owed"]): string {
  if (!n) return t.noFile;
  if (n.format === "html") return t.webPage;
  return n.pdf ? t.plainPassed(plainChecksPassed(n.pdf)) : t.notChecked;
}

/** The ready-made request for the first language a parent could not find; Spanish pages start on the Spanish one. */
function pickLetter(required: RequiredLanguage[], locale: Locale): RequestLetter {
  const { required: forDistrict } = lettersFor(pickOrder(required).map((r) => r.language));
  const english = REQUEST_LETTERS.find((l) => l.lang === "en") ?? REQUEST_LETTERS[0];
  const spanish = locale === "es" ? REQUEST_LETTERS.find((l) => l.lang === "es") : undefined;
  return spanish ?? forDistrict[0] ?? english;
}

function OwedTable({ required, locale }: { required: RequiredLanguage[]; locale: Locale }) {
  const m = getMessages(locale);
  const t = m.print.owed;
  return (
    <table className="w-full text-left">
      <thead>
        <tr>
          <th scope="col" className="py-1 pr-3">{t.language}</th>
          <th scope="col" className="py-1 pr-3">{t.posted}</th>
          <th scope="col" className="py-1">{t.plain}</th>
        </tr>
      </thead>
      <tbody>
        {required.map((r) => (
          <tr key={r.language} className="align-top">
            <th scope="row" className="py-1 pr-3 font-semibold">
              {m.words.language(r.language)} <span className="font-normal text-muted-foreground">({t.schoolCount(r.schools.length)})</span>
            </th>
            <td className="py-1 pr-3">{verdictWord(r, m.words)}</td>
            <td className="py-1">{plainCell(bestFile(r), t)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export function DistrictPrintPage({ locale, cds }: { locale: Locale; cds: string }) {
  const data = getData();
  const view = districtView(data, cds);
  if (!view) notFound();
  const { district, required } = view;
  const m = getMessages(locale);
  const t = m.print;
  const pending = data.manifest.languageData === "pending";
  const { rows, notOpened } = districtAnswer(data.notices.filter((n) => n.districtCds === cds));
  const plain = plainSummary(rows.map((r) => r.notice));
  const found = required.filter((r) => r.finding?.verdict === "Found").length;
  const linkOnly = required.filter((r) => r.finding?.verdict === "Found" && r.finding.evidenceBasis === "link-only").length;
  const usesAi = required.some((r) => r.finding?.aiDependent);
  const letter = pickLetter(required, locale);
  const machineNote = letter.machineTranslated ? (letter.check.by === "words" ? t.letter.machineWords : t.letter.machineText) : null;
  const fullPath = localePath(locale, `/district/${cds}`);

  return (
    <div className="space-y-6">
      <div className="no-print space-y-3">
        <p><Link href={fullPath} className="text-primary underline">{t.screen.back}</Link></p>
        <p className="max-w-[65ch]">{t.screen.hint}</p>
        <p><PrintButton label={t.screen.printButton} /></p>
      </div>

      <article className="print-sheet space-y-5 rounded-lg bg-card p-6 sm:p-8">
        <header className="space-y-1">
          <p className="font-semibold uppercase tracking-wide text-muted-foreground">{t.eyebrow}</p>
          <h1 className="text-3xl sm:text-4xl">{district.name}</h1>
          <p className="text-muted-foreground">
            {m.district.placeLine(district.city, district.county, formatNumber(district.enrollment, locale), district.source.year)}
          </p>
        </header>

        <section aria-labelledby="owed-heading" className="space-y-2">
          <h2 id="owed-heading" className="text-2xl">{t.owed.heading}</h2>
          {pending ? (
            <p>{t.owed.pending}</p>
          ) : required.length === 0 ? (
            <p>{m.district.answer.noneRequired(THRESHOLD_PERCENT, data.manifest.languageDataYear)}</p>
          ) : (
            <>
              <p>{t.owed.intro(THRESHOLD_PERCENT, data.manifest.languageDataYear)}</p>
              <OwedTable required={required} locale={locale} />
            </>
          )}
        </section>

        <section aria-labelledby="found-heading" className="space-y-2">
          <h2 id="found-heading" className="text-2xl">{t.found.heading}</h2>
          {!pending && required.length > 0 ? (
            <p className="font-serif text-xl font-semibold leading-snug">
              <span className="mr-2 text-4xl font-bold leading-none">{formatNumber(found, locale)}</span>
              {m.district.answer.foundOf(required.length)}
            </p>
          ) : null}
          {plain.pdfs > 0 ? <p>{m.district.answer.plainSummary(plain.all, plain.pdfs)}</p> : null}
          {rows.length === 0 ? <p>{linkOnly > 0 ? m.district.answer.noneOpened : m.district.answer.noneFound(notOpened)}</p> : null}
          {rows.length > 0 && notOpened > 0 ? <p>{m.district.answer.notOpened(notOpened)}</p> : null}
          {usesAi ? <p>{t.found.aiNote}</p> : null}
        </section>

        <section aria-labelledby="checks-heading" className="space-y-2">
          <h2 id="checks-heading" className="text-2xl">{t.checks.heading}</h2>
          <p>{t.checks.intro}</p>
          <ul className="list-disc space-y-0.5 pl-6">
            {t.checks.items.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </section>

        <p className="border-l-[6px] border-primary pl-4 font-serif text-lg font-semibold">{m.common.notTheWholeStory}</p>

        <section aria-labelledby="letter-heading" className="space-y-2">
          <h2 id="letter-heading" className="text-2xl">{t.letter.heading}</h2>
          <p>{t.letter.intro}</p>
          {machineNote ? <p className="font-semibold">{machineNote}</p> : null}
          <div lang={letter.lang} dir={letter.dir} className="whitespace-pre-wrap rounded-md bg-muted p-4">
            <p className="font-semibold">{letter.subject}</p>
            <p className="mt-2">{fillLetter(letter, district.name)}</p>
          </div>
          <p className="no-print">
            <Link href={`${fullPath}#do-heading`} className="text-primary underline">{t.letter.others}</Link>
          </p>
        </section>

        <footer className="space-y-1 text-muted-foreground">
          <h2 className="text-lg font-semibold text-foreground">{t.source.heading}</h2>
          {data.manifest.madeUp ? <p className="font-semibold text-foreground">{t.source.madeUp}</p> : null}
          <p>{t.source.checked(formatDate(data.manifest.checkedTo, locale))}</p>
          {data.manifest.languageDataYear ? <p>{t.source.counts(data.manifest.languageDataYear)}</p> : null}
          <p>{t.source.rules}</p>
          <p>{t.source.fullPage} <PageAddress path={fullPath} /></p>
          {t.translationNote ? <p>{t.translationNote}</p> : null}
        </footer>
      </article>
    </div>
  );
}
