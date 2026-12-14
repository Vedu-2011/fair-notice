import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { VerdictBadge } from "@/components/site/verdict-badge";
import { PdfChecks } from "@/components/site/pdf-checks";
import { getData } from "@/lib/data/load";
import { districtView, noticeLanguage, type RequiredLanguage } from "@/lib/data/derive";
import { formatDate, formatNumber, formatPercent } from "@/lib/content/format";
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";
import { aiNote, KIND_LABEL } from "@/lib/content/notice-labels";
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


function NoticeItem({ notice }: { notice: Notice }) {
  const lang = noticeLanguage(notice) ?? "Unknown language";
  return (
    <li className="space-y-2 rounded-2xl bg-muted p-4">
      <p>
        <a href={notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">
          {lang} {KIND_LABEL[notice.kind]}{notice.schoolYear ? `, ${notice.schoolYear}` : ""}
          {notice.format === "pdf" ? " (PDF)" : " (web page)"}
        </a>
      </p>
      <p className="text-muted-foreground">Checked {formatDate(notice.checkedAt)}</p>
      {aiNote(notice) ? <p className="text-muted-foreground">{aiNote(notice)}</p> : null}
      {notice.pdf ? (
        <PdfChecks pdf={notice.pdf} />
      ) : notice.checkSkipped === "robots" ? (
        <p className="font-semibold">Not checked: the site asked robots not to download it, so I did not.</p>
      ) : notice.format === "pdf" ? (
        <p className="font-semibold">This PDF could not be opened, so I could not check it for screen readers.</p>
      ) : (
        <p>This notice is a web page, so the PDF checks do not apply.</p>
      )}
    </li>
  );
}

function LanguageCard({ r }: { r: RequiredLanguage }) {
  const top = r.schools[0];
  return (
    <li className="space-y-4 rounded-3xl bg-card p-6 shadow-sm">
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

const KIND_ORDER: Notice["kind"][] = ["annual-parent-rights", "handbook", "uniform-complaint", "other"];
const byKind = (a: Notice, b: Notice) => KIND_ORDER.indexOf(a.kind) - KIND_ORDER.indexOf(b.kind) || a.id.localeCompare(b.id);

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
  const allNotices = data.notices.filter((n) => n.districtCds === cds).sort(byKind);
  const rest = [...englishNotices, ...otherNotices].sort(byKind);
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

      {pending ? (
        <section aria-labelledby="docs-heading" className="space-y-4">
          <h2 id="docs-heading" className="text-3xl font-bold">Parent notices found on the district website</h2>
          <p className="max-w-3xl">
            Which languages this district must translate into comes from the state&apos;s count of the languages its students speak.
            Those counts are not loaded into this version yet, so this page lists what I found and how each file works with a screen reader.
          </p>
          {allNotices.length === 0 ? (
            <p className="rounded-3xl bg-card p-6 text-xl shadow-sm">I did not find a parent notice on this district&apos;s website.</p>
          ) : (
            <ul className="space-y-3">{allNotices.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
          )}
        </section>
      ) : (
        <RequiredSection required={required} year={data.manifest.languageDataYear} />
      )}

      {pair ? <HearIt pair={pair} /> : null}

      {!pending && rest.length > 0 ? (
        <section aria-labelledby="other-heading" className="space-y-4">
          <h2 id="other-heading" className="text-3xl font-bold">Other versions found</h2>
          <ul className="space-y-3">{rest.map((n) => <NoticeItem key={n.id} notice={n} />)}</ul>
        </section>
      ) : null}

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
        <h2 id="meaning-heading" className="text-3xl font-bold">What this means</h2>
        <ul className="list-disc space-y-2 pl-6">
          <li><strong>Found</strong>: a 2026-27 or 2025-26 notice in that language is posted on the district&apos;s website. The year is shown next to it.</li>
          <li><strong>Not found online</strong>: I looked on the pages listed and did not find one. It may still be sent home on paper or by app.</li>
          <li><strong>Can&apos;t tell</strong>: the site blocked the check, the file could not be read, or only an older notice was posted.</li>
        </ul>
      </section>

      <p className="rounded-3xl bg-secondary p-6 text-xl font-semibold">
        {NOT_THE_WHOLE_STORY} A district may hand out or mail notices, or send them by app. This page only shows what is posted on its website.
      </p>
    </div>
  );
}
