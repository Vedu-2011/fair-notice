import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LINK_ONLY_NOTE, VerdictBadge } from "@/components/site/verdict-badge";
import { NoticeItem } from "@/components/district/notice-item";
import { AccessBadge } from "@/components/site/access-badge";
import { getData } from "@/lib/data/load";
import { districtView, type RequiredLanguage } from "@/lib/data/derive";
import { accessStatus, districtAnswer, groupNotices, linkText, NO_LANGUAGE, statusSentence } from "@/lib/data/notice-view";
import { formatNumber, formatPercent, plural } from "@/lib/content/format";
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { HearIt } from "@/components/district/hear-it";
import { hearItPair } from "@/lib/data/hear-it";
import { RequestBox } from "@/components/district/request-box";
import { lettersFor } from "@/lib/content/request-letters";
import { readingLine } from "@/lib/content/readability";
import { CCR_11316, EC_48985 } from "@/lib/content/law";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { cantTellCause, cantTellNext, cantTellWhy, tidyReason } from "@/lib/data/cant-tell";

/** Safe id for a language name ("Chinese (Simplified)" -> "chinese-simplified"). */
const slug = (language: string) => language.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export function generateStaticParams() {
  return getData().districts.map((d) => ({ cds: d.cds }));
}

export async function generateMetadata({ params }: PageProps<"/district/[cds]">): Promise<Metadata> {
  const { cds } = await params;
  const d = getData().districts.find((x) => x.cds === cds);
  return { title: d ? `${d.name}, ${d.county} County` : "District not found" };
}


/** For a "Can't tell": one plain line on why, from the published files. Otherwise null. */
type WhyMap = Map<string, string>;

const isLinkOnly = (r: RequiredLanguage) => r.finding?.verdict === "Found" && r.finding.evidenceBasis === "link-only";

function whyMap(required: RequiredLanguage[], districtNotices: Notice[]): WhyMap {
  return new Map(
    required
      .filter((r) => r.finding?.verdict === "Can't tell")
      .map((r) => [r.language, cantTellWhy(cantTellCause(r.finding!, districtNotices), r.language)]),
  );
}

/** The side bar repeats the verdict's color; the badge next to the heading says it in words. */
function barColor(r: RequiredLanguage): string {
  const v = r.finding?.verdict;
  if (v === "Found") return "border-found";
  if (v === "Not found online") return "border-ink";
  if (v === "Can't tell") return "border-unknown";
  return "border-muted-foreground";
}

function LanguageCard({ r, why }: { r: RequiredLanguage; why: string | undefined }) {
  const top = r.schools[0];
  const reason = r.finding ? tidyReason(r.finding.reason) : null;
  const checked = r.finding?.evidence.filter((e) => e.kind !== "notice" && e.text !== r.finding?.reason) ?? [];
  return (
    <li id={`lang-${slug(r.language)}`} className={`space-y-4 rounded-r-lg border-l-[6px] bg-card p-6 ${barColor(r)}`}>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-3xl">{r.language}</h3>
        <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} className="text-lg" />
      </div>
      <p>
        Required because {r.schools.length === 1 ? "1 school is" : `${r.schools.length} schools are`} at {THRESHOLD_PERCENT}% or more
        {top ? ` (highest: ${top.school.name}, ${formatPercent(top.need.percent)})` : ""}.
        {r.spoken.some((x) => x !== r.language) ? ` The state counts it as ${r.spoken.join(" and ")}; the notice is written in ${r.language}.` : ""}
      </p>
      {why ? (
        <div className="space-y-2 rounded-md bg-muted p-4">
          <p className="text-lg"><strong>Why I can&apos;t tell:</strong> {why}</p>
          <p><strong>What you can do:</strong> {cantTellNext(r.language)}{" "}<a href="#do-heading" className="text-primary underline">Go to the request</a></p>
        </div>
      ) : reason ? (
        <>
          <p className="text-lg">{reason}</p>
          {isLinkOnly(r) ? <p className="rounded-md bg-muted p-4"><strong>Found (link only):</strong> {LINK_ONLY_NOTE}</p> : null}
        </>
      ) : (
        <p>This language has not been checked yet.</p>
      )}
      {r.notices.length > 0 ? (
        <ul className="space-y-3">{r.notices.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
      ) : null}
      {checked.length > 0 ? (
        <div>
          <h4 className="font-semibold">What was checked</h4>
          <ul className="list-disc space-y-1 pl-6">
            {checked.map((e, i) => (
              <li key={i}>{e.url ? <a href={e.url} className="text-primary underline" rel="noopener noreferrer">{tidyReason(e.text)}</a> : tidyReason(e.text)}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <details className="rounded-md bg-muted p-4">
        <summary className="cursor-pointer font-semibold">Schools at {THRESHOLD_PERCENT}% or more for {r.language}</summary>
        <ul className="mt-3 space-y-1">
          {r.schools.map(({ school, need }) => (
            <li key={school.cds}>
              {school.name}: {formatPercent(need.percent)} ({formatNumber(need.el + need.fep)} of {formatNumber(need.enrollment)} students
              {r.spoken.length > 1 ? ` speak ${need.language}` : ""})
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

function schoolsLine(r: RequiredLanguage): string {
  const shown = r.schools.slice(0, 3).map(({ school, need }) => `${school.name} ${formatPercent(need.percent)}`);
  const more = r.schools.length - shown.length;
  return shown.join("; ") + (more > 0 ? `; and ${plural(more, "more school", "more schools")}` : "");
}

/** Phones: the same rows as the table, stacked, so nothing is cut off. Hidden from 640px up (the table shows instead). */
function LanguageCardsSmall({ required, why }: { required: RequiredLanguage[]; why: WhyMap }) {
  return (
    <ul className="space-y-3 sm:hidden">
      {required.map((r) => {
        const n = bestEvidence(r);
        return (
          <li key={r.language} className="space-y-2 rounded-md bg-muted p-4">
            <p className="flex flex-wrap items-center justify-between gap-2 text-lg">
              <a href={`#lang-${slug(r.language)}`} className="font-semibold text-primary underline">{r.language}</a>
              <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} />
            </p>
            {isLinkOnly(r) ? <p>I could not open the file.</p> : null}
            <p>Schools at {THRESHOLD_PERCENT}% or more: {schoolsLine(r)}</p>
            {n ? (
              <p className="flex flex-wrap items-center gap-2">
                <a href={n.url} className="text-primary underline" rel="noopener noreferrer">{linkText(n)}</a>
                <AccessBadge status={accessStatus(n)} />
              </p>
            ) : (
              <p>{why.get(r.language) ?? "No file found."}</p>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** "Languages this district must use": one row per required language, answer first. */
function LanguageTable({ required, year, why }: { required: RequiredLanguage[]; year: string | null; why: WhyMap }) {
  const th = "px-4 py-3 text-left align-top";
  return (
    <div className="space-y-3">
      <h3 id="must-use-heading" className="text-2xl">Languages this district must use</h3>
      <p>
        Each language has at least one school where {THRESHOLD_PERCENT}% or more of students speak it{year ? ` (state counts for ${year})` : ""}.
      </p>
      <LanguageCardsSmall required={required} why={why} />
      <div role="region" aria-labelledby="must-use-heading" tabIndex={0} className="hidden overflow-x-auto rounded-md bg-muted focus-visible:outline-3 sm:block">
        <table className="w-full min-w-[44rem] text-lg">
          <thead>
            <tr>
              <th scope="col" className={th}>Language</th>
              <th scope="col" className={th}>Notice posted online?</th>
              <th scope="col" className={th}>Schools at {THRESHOLD_PERCENT}% or more</th>
              <th scope="col" className={th}>The file</th>
              <th scope="col" className={th}>Can a screen reader read it?</th>
            </tr>
          </thead>
          <tbody>
            {required.map((r) => {
              const n = bestEvidence(r);
              return (
                <tr key={r.language} className="odd:bg-card">
                  <th scope="row" className={`${th} font-semibold`}>
                    <a href={`#lang-${slug(r.language)}`} className="text-primary underline">{r.language}</a>
                  </th>
                  <td className={th}>
                    <VerdictBadge verdict={r.finding?.verdict ?? null} basis={r.finding?.evidenceBasis} className="whitespace-nowrap" />
                    {isLinkOnly(r) ? <span className="mt-1 block text-base">I could not open the file.</span> : null}
                  </td>
                  <td className={th}>{schoolsLine(r)}</td>
                  <td className={th}>
                    {n ? (
                      <a href={n.url} className="text-primary underline" rel="noopener noreferrer">{linkText(n)}</a>
                    ) : (
                      <span className="text-muted-foreground">{why.get(r.language) ?? "None found"}</span>
                    )}
                  </td>
                  <td className={th}>{n ? <AccessBadge status={accessStatus(n)} className="whitespace-nowrap" /> : <span className="text-muted-foreground">No file</span>}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AnswerBox({ notices, required, pending, year, why }: { notices: Notice[]; required: RequiredLanguage[]; pending: boolean; year: string | null; why: WhyMap }) {
  const { rows, notOpened } = districtAnswer(notices);
  const namedLanguages = rows.filter((r) => r.language !== NO_LANGUAGE).length;
  const found = required.filter((r) => r.finding?.verdict === "Found").length;
  return (
    <section aria-labelledby="answer-heading" className="space-y-6 border-t-4 border-foreground pt-6">
      <h2 id="answer-heading" className="text-3xl sm:text-4xl">What I found</h2>
      {!pending && required.length > 0 ? (
        <>
          <p className="max-w-[38ch] font-serif text-2xl font-semibold leading-snug sm:text-3xl">
            <span className={`mr-2 inline-block text-6xl font-bold leading-none ${found === 0 ? "text-ink" : "text-primary"}`}>{formatNumber(found)}</span>{" "}
            of {plural(required.length, "required language", "required languages")}: notice found online.
          </p>
          <LanguageTable required={required} year={year} why={why} />
        </>
      ) : null}
      {!pending && required.length === 0 ? (
        <p className="text-xl">
          No school here reached {THRESHOLD_PERCENT}% for one language other than English{year ? ` in ${year}` : ""}, so the law does not
          require translated notices in this district.
        </p>
      ) : null}
      {rows.length > 0 ? (
        <>
          <p className="text-xl">
            Yearly parent rights notice for 2026-27 or 2025-26, found on this district&apos;s website{namedLanguages > 0 ? ` in ${plural(namedLanguages, "language", "languages")}` : ""}:
          </p>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.language} className="space-y-1 rounded-md bg-muted p-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg">
                  <a href={r.notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(r.notice)}</a>
                  <AccessBadge status={r.status} />
                </p>
                <p>{statusSentence(r.notice)}</p>
                {readingLine(r.notice) ? <p>{readingLine(r.notice)}</p> : null}
              </li>
            ))}
          </ul>
          {notOpened > 0 ? (
            <p>
              {plural(notOpened, "other file that may be a yearly notice was", "other files that may be yearly notices were")} not opened,
              because the website asked automated tools not to download {notOpened === 1 ? "it" : "them"}.
            </p>
          ) : null}
        </>
      ) : (
        <p className="text-xl">
          I did not find a 2026-27 or 2025-26 yearly parent rights notice on this district&apos;s website.
          {notOpened > 0 ? ` ${plural(notOpened, "file that may be one was", "files that may be one were")} not opened, because the website asked automated tools not to download them.` : ""}{" "}
          The district may still send it on paper or by app.
        </p>
      )}
      {pending ? (
        <p>
          Which languages this district must use comes from the state&apos;s count of the languages students speak. Those counts are not
          loaded yet, so I can&apos;t say which translations are missing.
        </p>
      ) : null}
      <p>
        <a href="#do-heading" className="text-xl font-semibold text-primary underline">Ask the district for the notice in your language</a>
      </p>
    </section>
  );
}

function FileList({ notices, heading, headingId, openLabel }: { notices: Notice[]; heading: string; headingId: string; openLabel: string }) {
  const { current, more } = groupNotices(notices);
  if (current.length === 0 && more.length === 0) return null;
  return (
    <section aria-labelledby={headingId} className="space-y-4">
      <h2 id={headingId} className="text-3xl sm:text-4xl">{heading}</h2>
      {current.length > 0 ? <ul className="space-y-3">{current.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul> : null}
      {more.length > 0 ? (
        <details className="space-y-3 rounded-lg bg-card p-4 sm:p-6">
          <summary className="cursor-pointer text-xl font-semibold">{openLabel} ({formatNumber(more.length)})</summary>
          <ul className="mt-3 space-y-3">{more.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function RequiredSection({ required, why }: { required: RequiredLanguage[]; why: WhyMap }) {
  return (
    <section aria-labelledby="langs-heading" className="space-y-4">
      <h2 id="langs-heading" className="text-3xl sm:text-4xl">Each required language, in detail</h2>
      <ul className="space-y-5">{required.map((r) => <LanguageCard key={r.language} r={r} why={why.get(r.language)} />)}</ul>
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

export default async function DistrictPage({ params }: PageProps<"/district/[cds]">) {
  const { cds } = await params;
  const data = getData();
  const view = districtView(data, cds);
  if (!view) notFound();
  const { district, required, englishNotices, otherNotices } = view;
  const pending = data.manifest.languageData === "pending";
  const pair = hearItPair(data, cds);
  const districtNotices = data.notices.filter((n) => n.districtCds === cds);
  const rest = [...englishNotices, ...otherNotices];
  const letters = lettersFor(required.map((r) => r.language));
  const why = whyMap(required, districtNotices);

  return (
    <div className="space-y-14">
      <section className="space-y-3">
        <p className="pb-4"><Link href="/" className="text-primary underline">Back to search</Link></p>
        <p className="text-base font-semibold uppercase tracking-[0.08em] text-primary">District report</p>
        <h1 className="text-4xl sm:text-6xl">{district.name}</h1>
        <p className="text-xl text-muted-foreground">
          {district.city ? `${district.city}, ` : ""}{district.county} County · {formatNumber(district.enrollment)} students ({district.source.year})
        </p>
      </section>

      <AnswerBox notices={districtNotices} required={required} pending={pending} year={data.manifest.languageDataYear} why={why} />

      {pending ? (
        <FileList
          notices={districtNotices}
          heading="Files I found on the district website"
          headingId="docs-heading"
          openLabel="Handbooks, other documents and older files"
        />
      ) : (
        <>
          {required.length > 0 ? <RequiredSection required={required} why={why} /> : null}
          {rest.length > 0 ? (
            <FileList notices={rest} heading="Other versions found" headingId="other-heading" openLabel="Handbooks, other documents and older files" />
          ) : null}
        </>
      )}

      {pair ? <HearIt pair={pair} /> : null}

      <section aria-labelledby="do-heading" className="space-y-4 rounded-lg bg-accent p-6 sm:p-8">
        <h2 id="do-heading" className="text-3xl sm:text-4xl">What you can do</h2>
        <p className="max-w-[65ch]">
          Ask the district for the notice in your language and in a form your screen reader can read. Here is a short request you can copy
          and send to the school office or the district. It cites{" "}
          <a href={EC_48985.url} className="text-primary underline" rel="noopener noreferrer">{EC_48985.cite}</a> and{" "}
          <a href={CCR_11316.url} className="text-primary underline" rel="noopener noreferrer">{CCR_11316.cite}</a>. You can answer any
          notice in English or in your language.
        </p>
        <RequestBox districtName={district.name} required={letters.required} other={letters.other} missing={letters.missing} />
      </section>

      <section aria-labelledby="meaning-heading" className="space-y-4">
        <h2 id="meaning-heading" className="text-3xl sm:text-4xl">What the words mean</h2>
        <dl className="grid max-w-[75ch] gap-x-6 gap-y-4 sm:grid-cols-[auto_1fr]">
          <Term badge={<AccessBadge status="readable" />}>A screen reader can read the file in order, and it passes the strict PDF/UA test.</Term>
          <Term badge={<AccessBadge status="partly" />}>A screen reader can read it in order, but it does not pass the full PDF/UA test, or I did not run that test on it.</Term>
          <Term badge={<AccessBadge status="not-readable" />}>The pages are pictures, or the file has no tags, so a screen reader has to guess.</Term>
          <Term badge={<AccessBadge status="not-checked" />}>I did not open the file, or could not.</Term>
          {pending ? null : (
            <>
              <Term badge={<VerdictBadge verdict="Found" />}>A 2026-27 or 2025-26 notice in that language is posted on the district&apos;s website. The year is shown next to it.</Term>
              <Term badge={<VerdictBadge verdict="Found" basis="link-only" />}>I could not open the file, but a link on the district&apos;s own page names the language and a 2026-27 or 2025-26 year. This is weaker proof than a file I opened.</Term>
              <Term badge={<VerdictBadge verdict="Not found online" />}>I looked on the pages listed and did not find one. It may still be sent home on paper or by app.</Term>
              <Term badge={<VerdictBadge verdict="Can't tell" />}>I could not check for sure. The website blocked downloads, a file showed no school year, only an older notice was posted, or I could not find the notice at all. Each language says which.</Term>
            </>
          )}
        </dl>
      </section>

      <p className="max-w-[65ch] border-l-[6px] border-primary pl-5 font-serif text-xl font-semibold">
        {NOT_THE_WHOLE_STORY} A district may hand out or mail notices, or send them by app. This page only shows what is posted on its website.
      </p>
    </div>
  );
}
