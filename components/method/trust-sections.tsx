// The three "trust" blocks on /method: questions people ask, what I changed after checking, and the data downloads.
// Every number comes from the data files (manifest.summary, bench/*.json); only the Dec 15 "before" numbers are typed.
import type { Locale } from "@/lib/i18n/locale";
import type { Manifest } from "@/lib/schema";
import type { AiCheck, Accuracy, FollowUp } from "@/lib/content/accuracy";
import { formatNumber } from "@/lib/content/format";
import { getMessages } from "@/messages";

/** Dec 15 counts, before the crawler fixes (docs/ACCURACY.md, table "Before (Dec 15)"). They are not in the manifest. */
const BEFORE_FIXES = { found: 158, notFound: 82, cantTell: 563 } as const;
/** The counts published December 18, before the December 25 correction (docs/ACCURACY.md, "Statewide"). The newest row
 *  below reads the manifest; when a newer row is added, freeze that row's counts here too, so history never moves. */
const AFTER_CRAWL = { found: 227, notFound: 20, cantTell: 556 } as const;

const summaryNumber = (manifest: Manifest, key: string): number | null => {
  const v = manifest.summary?.[key];
  return typeof v === "number" ? v : null;
};

export function FaqSection({ manifest, locale }: { manifest: Manifest; locale: Locale }) {
  const m = getMessages(locale).method.faq;
  const n = (x: number) => formatNumber(x, locale);
  const dependent = summaryNumber(manifest, "aiDependent");
  const pairs = summaryNumber(manifest, "pairsRequired");
  if (dependent === null || pairs === null) return null;
  const owing = summaryNumber(manifest, "districtsStatewide");
  const notCrawled = summaryNumber(manifest, "districtsNotCrawled");
  const items = m.items({
    dependent: n(dependent),
    pairs: n(pairs),
    owing: owing === null ? "" : n(owing),
    notCrawled: owing === null || notCrawled === null ? null : n(notCrawled),
  });
  return (
    <section aria-labelledby="faq-heading" className="space-y-4">
      <h2 id="faq-heading" className="text-3xl sm:text-4xl">{m.heading}</h2>
      <div className="max-w-[65ch] space-y-5">
        {items.map((item) => (
          <div key={item.q} className="space-y-1">
            <h3 className="text-xl font-bold">{item.q}</h3>
            <p>{item.a}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

type CorrectionsProps = { manifest: Manifest; acc: Accuracy; follow: FollowUp; aiCheck: AiCheck | null; locale: Locale };

export function CorrectionsSection({ manifest, acc, follow, aiCheck, locale }: CorrectionsProps) {
  const messages = getMessages(locale);
  const t = messages.method.corrections;
  const verdict = messages.words.verdict;
  const n = (x: number) => formatNumber(x, locale);
  const found = summaryNumber(manifest, "found");
  const notFound = summaryNumber(manifest, "notFoundOnline");
  const cantTell = summaryNumber(manifest, "cantTell");
  const dependent = summaryNumber(manifest, "aiDependent");
  const pairs = summaryNumber(manifest, "pairsRequired");
  const line = (f: number, nf: number, ct: number) =>
    `${verdict.Found} ${n(f)}, ${verdict["Not found online"]} ${n(nf)}, ${verdict["Can't tell"]} ${n(ct)}`;
  const pct = (part: number, whole: number) => `${Math.round((part / whole) * 100)}%`;
  const nfSettled = acc.notFound.yes + acc.notFound.no;
  const fresh = follow.fresh?.notFound;

  const rows: { date: string; found: React.ReactNode; changed: React.ReactNode }[] = [
    t.law,
    { date: t.first.date, found: t.first.found(n(acc.notFound.yes), n(nfSettled)), changed: t.first.changed },
    ...(found !== null && notFound !== null && cantTell !== null
      ? [{
          date: t.crawler.date,
          found: t.crawler.found,
          changed: t.crawler.changed(line(AFTER_CRAWL.found, AFTER_CRAWL.notFound, AFTER_CRAWL.cantTell), line(BEFORE_FIXES.found, BEFORE_FIXES.notFound, BEFORE_FIXES.cantTell)),
        }]
      : []),
    ...(fresh
      ? [{ date: t.fresh.date, found: t.fresh.found(n(fresh.settled - fresh.right), n(fresh.settled), pct(fresh.settled - fresh.right, fresh.settled)), changed: t.fresh.changed }]
      : []),
    ...(aiCheck && dependent !== null && pairs !== null
      ? [{
          date: t.ai.date,
          found: t.ai.found(n(dependent), n(pairs), n(aiCheck.changedMarked), aiCheck.changedUnmarked),
          changed: t.ai.changed(n(dependent), messages.district.aiDependent.lead.replace(/\s*—$/, "")),
        }]
      : []),
    ...(found !== null && notFound !== null && cantTell !== null
      ? [{
          date: t.secondLook.date,
          found: t.secondLook.found(n(AFTER_CRAWL.notFound)),
          changed: t.secondLook.changed(line(found, notFound, cantTell), line(AFTER_CRAWL.found, AFTER_CRAWL.notFound, AFTER_CRAWL.cantTell)),
        }]
      : []),
  ];

  const th = "p-3 text-left align-top";
  return (
    <section className="space-y-4">
      <h2 id="corrections-heading" className="text-3xl sm:text-4xl">{t.heading}</h2>
      <p className="max-w-[65ch]">{t.intro}</p>
      <div role="region" aria-labelledby="corrections-heading" tabIndex={0} className="overflow-x-auto rounded-md bg-muted focus-visible:outline-3">
        <table className="w-full min-w-[40rem] text-lg">
          <caption className="sr-only">{t.caption}</caption>
          <thead>
            <tr>
              <th scope="col" className={th}>{t.cols.date}</th>
              <th scope="col" className={th}>{t.cols.found}</th>
              <th scope="col" className={th}>{t.cols.changed}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r, i) => (
              <tr key={i} className="odd:bg-card">
                <th scope="row" className={`${th} whitespace-nowrap font-semibold`}>{r.date}</th>
                <td className={th}>{r.found}</td>
                <td className={th}>{r.changed}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}

/** File names are not translated, so they live here, not in the messages. Notes are in the same order. */
const DATA_FILES = ["findings.csv", "findings.json", "districts.csv", "notices.csv", "DATA-DICTIONARY.md"] as const;

export function DataSection({ locale }: { locale: Locale }) {
  const t = getMessages(locale).method.data;
  return (
    <section aria-labelledby="data-heading" className="space-y-4">
      <h2 id="data-heading" className="text-3xl sm:text-4xl">{t.heading}</h2>
      <p className="max-w-[65ch]">{t.intro}</p>
      <ul className="space-y-2">
        {DATA_FILES.map((file, i) => (
          <li key={file}>
            <a href={`/data/${file}`} download className="font-semibold text-primary underline">{file}</a>: {t.notes[i]}
          </li>
        ))}
      </ul>
      <p className="max-w-[65ch]">{t.note}</p>
    </section>
  );
}
