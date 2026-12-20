import type { Manifest } from "@/lib/schema";
import { formatDate } from "@/lib/content/format";
import type { Locale } from "@/lib/i18n/locale";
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
    <footer className="mt-12 bg-door text-on-door [--ring:var(--on-door)]">
      <div className="mx-auto max-w-6xl space-y-4 px-5 py-10 text-lg">
        <p className="max-w-[40ch] font-display text-2xl font-bold leading-snug sm:text-3xl">{m.notTheWholeStory}</p>
        <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="text-on-door-soft">{m.footer.languageCounts}</dt>
          <dd>{manifest.languageDataYear ? m.footer.languageSource(manifest.madeUp, manifest.languageDataYear) : m.footer.notLoaded}</dd>
          <dt className="text-on-door-soft">{m.footer.websitesChecked}</dt>
          <dd>{checked}</dd>
          <dt className="text-on-door-soft">{m.footer.published}</dt>
          <dd>{formatDate(manifest.publishedAt, locale)}</dd>
        </dl>
        <p><a href="/data/findings.csv" download className="font-semibold underline decoration-2 underline-offset-4">{m.footer.download}</a></p>
        {manifest.madeUp ? <p className="font-semibold">{m.footer.madeUp}</p> : null}
        {m.footer.translationNote ? <p className="max-w-[65ch]">{m.footer.translationNote}</p> : null}
      </div>
    </footer>
  );
}
