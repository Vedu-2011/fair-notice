import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VerdictBadge } from "@/components/site/verdict-badge";
import { NoticeItem } from "@/components/district/notice-item";
import { AccessBadge } from "@/components/site/access-badge";
import { getData } from "@/lib/data/load";
import { districtView, type RequiredLanguage } from "@/lib/data/derive";
import { districtAnswer, groupNotices, linkText, NO_LANGUAGE, statusSentence } from "@/lib/data/notice-view";
import { formatNumber, formatPercent, plural } from "@/lib/content/format";
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { HearIt } from "@/components/district/hear-it";
import { hearItPair } from "@/lib/data/hear-it";
import { RequestBox } from "@/components/district/request-box";
import { lettersFor } from "@/lib/content/request-letters";
import { CCR_11316, EC_48985 } from "@/lib/content/law";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";

export function generateStaticParams() {
  return getData().districts.map((d) => ({ cds: d.cds }));
}

export async function generateMetadata({ params }: PageProps<"/district/[cds]">): Promise<Metadata> {
  const { cds } = await params;
  const d = getData().districts.find((x) => x.cds === cds);
  return { title: d ? d.name : "District not found" };
}


function LanguageCard({ r }: { r: RequiredLanguage }) {
  const top = r.schools[0];
  return (
    <li id={`lang-${r.language}`} className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-2xl font-bold">{r.language}</h3>
        <VerdictBadge verdict={r.finding?.verdict ?? null} className="text-lg" />
      </div>
      <p>
        Required because {r.schools.length === 1 ? "1 school is" : `${r.schools.length} schools are`} at {THRESHOLD_PERCENT}% or more
        {top ? ` (highest: ${top.school.name}, ${formatPercent(top.need.percent)})` : ""}.
      </p>
      {r.finding ? <p className="text-lg">{r.finding.reason}</p> : <p>This language has not been checked yet.</p>}
      {r.notices.length > 0 ? (
        <ul className="space-y-3">{r.notices.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
      ) : null}
      {r.finding && r.finding.evidence.some((e) => e.kind !== "notice") ? (
        <div>
          <h4 className="font-semibold">What was checked</h4>
          <ul className="list-disc space-y-1 pl-6">
            {r.finding.evidence.filter((e) => e.kind !== "notice").map((e, i) => (
              <li key={i}>{e.url ? <a href={e.url} className="text-primary underline" rel="noopener noreferrer">{e.text}</a> : e.text}</li>
            ))}
          </ul>
        </div>
      ) : null}
      <details className="rounded-2xl bg-muted p-4">
        <summary className="cursor-pointer font-semibold">Schools at {THRESHOLD_PERCENT}% or more for {r.language}</summary>
        <ul className="mt-3 space-y-1">
          {r.schools.map(({ school, need }) => (
            <li key={school.cds}>
              {school.name}: {formatPercent(need.percent)} ({formatNumber(need.el + need.fep)} of {formatNumber(need.enrollment)} students)
            </li>
          ))}
        </ul>
      </details>
    </li>
  );
}

function AnswerBox({ notices, required, pending }: { notices: Notice[]; required: RequiredLanguage[]; pending: boolean }) {
  const { rows, notOpened } = districtAnswer(notices);
  const namedLanguages = rows.filter((r) => r.language !== NO_LANGUAGE).length;
  return (
    <section aria-labelledby="answer-heading" className="space-y-4 rounded-3xl bg-card p-6 shadow-sm sm:p-8">
      <h2 id="answer-heading" className="text-3xl font-bold">What I found</h2>
      {!pending && required.length > 0 ? (
        <ul className="space-y-3">
          {required.map((r) => (
            <li key={r.language} className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xl">
              <strong>{r.language}</strong>
              <VerdictBadge verdict={r.finding?.verdict ?? null} />
              <a href={`#lang-${r.language}`} className="text-primary underline">See details</a>
            </li>
          ))}
        </ul>
      ) : null}
      {rows.length > 0 ? (
        <>
          <p className="text-xl">
            Yearly parent rights notice for 2026-27 or 2025-26, found on this district&apos;s website{namedLanguages > 0 ? ` in ${plural(namedLanguages, "language", "languages")}` : ""}:
          </p>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.language} className="space-y-1 rounded-2xl bg-muted p-4">
                <p className="flex flex-wrap items-center gap-x-3 gap-y-2 text-lg">
                  <a href={r.notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(r.notice)}</a>
                  <AccessBadge status={r.status} />
                </p>
                <p>{statusSentence(r.notice)}</p>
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
      <h2 id={headingId} className="text-3xl font-bold">{heading}</h2>
      {current.length > 0 ? <ul className="space-y-3">{current.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul> : null}
      {more.length > 0 ? (
        <details className="space-y-3 rounded-3xl bg-card p-4 shadow-sm sm:p-6">
          <summary className="cursor-pointer text-xl font-semibold">{openLabel} ({formatNumber(more.length)})</summary>
          <ul className="mt-3 space-y-3">{more.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
        </details>
      ) : null}
    </section>
  );
}

function RequiredSection({ required, year }: { required: RequiredLanguage[]; year: string | null }) {
  return (
    <section aria-labelledby="langs-heading" className="space-y-4">
      <h2 id="langs-heading" className="text-3xl font-bold">Languages the law requires</h2>
      {required.length === 0 ? (
        <p className="rounded-3xl bg-card p-6 text-xl shadow-sm">
          No school in this district reached {THRESHOLD_PERCENT}% for one language other than English in {year}, so the{" "}
          {THRESHOLD_PERCENT}% rule does not require translated notices here.
        </p>
      ) : (
        <ul className="space-y-5">{required.map((r) => <LanguageCard key={r.language} r={r} />)}</ul>
      )}
    </section>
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

  return (
    <div className="space-y-10">
      <p><Link href="/" className="text-primary underline">Back to search</Link></p>
      <section className="space-y-2">
        <h1 className="text-4xl font-bold sm:text-5xl">{district.name}</h1>
        <p className="text-xl text-muted-foreground">
          {district.city ? `${district.city}, ` : ""}{district.county} County · {formatNumber(district.enrollment)} students ({district.source.year})
        </p>
      </section>

      <AnswerBox notices={districtNotices} required={required} pending={pending} />

      {pending ? (
        <FileList
          notices={districtNotices}
          heading="Files I found on the district website"
          headingId="docs-heading"
          openLabel="Handbooks, other documents and older files"
        />
      ) : (
        <>
          <RequiredSection required={required} year={data.manifest.languageDataYear} />
          {rest.length > 0 ? (
            <FileList notices={rest} heading="Other versions found" headingId="other-heading" openLabel="Handbooks, other documents and older files" />
          ) : null}
        </>
      )}

      {pair ? <HearIt pair={pair} /> : null}

      <section aria-labelledby="do-heading" className="space-y-4 rounded-3xl bg-accent p-6 sm:p-8">
        <h2 id="do-heading" className="text-3xl font-bold">What you can do</h2>
        <p className="max-w-3xl">
          Ask the district for the notice in your language and in a form your screen reader can read. Here is a short request you can copy
          and send to the school office or the district. It cites{" "}
          <a href={EC_48985.url} className="text-primary underline" rel="noopener noreferrer">{EC_48985.cite}</a> and{" "}
          <a href={CCR_11316.url} className="text-primary underline" rel="noopener noreferrer">{CCR_11316.cite}</a>. You can answer any
          notice in English or in your language.
        </p>
        <RequestBox districtName={district.name} required={letters.required} other={letters.other} missing={letters.missing} />
      </section>

      <section aria-labelledby="meaning-heading" className="space-y-3 rounded-3xl bg-muted p-6 sm:p-8">
        <h2 id="meaning-heading" className="text-3xl font-bold">What the words mean</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Readable</strong>: a screen reader can read the file in order, and it passes the strict PDF/UA test.</li>
          <li><strong>Partly readable</strong>: a screen reader can read it in order, but it does not pass the full PDF/UA test, or I did not run that test on it.</li>
          <li><strong>Not readable</strong>: the pages are pictures, or the file has no tags, so a screen reader has to guess.</li>
          <li><strong>Not checked</strong>: I did not open the file, or could not.</li>
          {pending ? null : (
            <>
              <li><strong>Found</strong>: a 2026-27 or 2025-26 notice in that language is posted on the district&apos;s website. The year is shown next to it.</li>
              <li><strong>Not found online</strong>: I looked on the pages listed and did not find one. It may still be sent home on paper or by app.</li>
              <li><strong>Can&apos;t tell</strong>: the site blocked the check, the file could not be read, or only an older notice was posted.</li>
            </>
          )}
        </ul>
      </section>

      <p className="rounded-3xl bg-secondary p-6 text-xl font-semibold">
        {NOT_THE_WHOLE_STORY} A district may hand out or mail notices, or send them by app. This page only shows what is posted on its website.
      </p>
    </div>
  );
}
