import Link from "next/link";
import type { Manifest } from "@/lib/schema";
import { formatDate } from "@/lib/content/format";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

/** "December 12, 2026 to December 13, 2026", or one date when the crawl took a single day. */
export function checkedDates(manifest: Manifest, locale: Locale = "en"): string {
  const from = formatDate(manifest.checkedFrom, locale);
  const to = formatDate(manifest.checkedTo, locale);
  return from === to ? to : getMessages(locale).common.footer.dateRange(from, to);
}

export function SiteFooter({ manifest, locale }: { manifest: Manifest; locale: Locale }) {
  const m = getMessages(locale).common;
  const checked = checkedDates(manifest, locale);
  return (
    <footer className="mt-20 bg-secondary">
      <div className="mx-auto max-w-5xl space-y-3 px-5 py-8 text-lg">
        <p className="max-w-[65ch] font-serif text-xl font-semibold">{m.notTheWholeStory}</p>
        <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted-foreground">{m.footer.languageCounts}</dt>
          <dd>{manifest.languageDataYear ? m.footer.languageSource(manifest.madeUp, manifest.languageDataYear) : m.footer.notLoaded}</dd>
          <dt className="text-muted-foreground">{m.footer.websitesChecked}</dt>
          <dd>{checked}</dd>
          <dt className="text-muted-foreground">{m.footer.published}</dt>
          <dd>{formatDate(manifest.publishedAt, locale)}</dd>
        </dl>
        <p><a href="/data/findings.csv" download className="text-primary underline">{m.footer.download}</a></p>
        <p><Link href={localePath(locale, "/privacy")} className="text-primary underline">{m.footer.privacy}</Link></p>
        {manifest.madeUp ? <p className="font-semibold">{m.footer.madeUp}</p> : null}
        {m.footer.translationNote ? <p className="max-w-[65ch]">{m.footer.translationNote}</p> : null}
      </div>
    </footer>
  );
}
