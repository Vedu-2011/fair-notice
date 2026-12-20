import { AccessBadge } from "@/components/site/access-badge";
import { PdfChecks } from "@/components/site/pdf-checks";
import { formatDate } from "@/lib/content/format";
import { aiNote } from "@/lib/content/notice-labels";
import { readingLine } from "@/lib/content/readability";
import { accessStatus, fullTestLine, linkText, statusSentence } from "@/lib/data/notice-view";
import type { Locale } from "@/lib/i18n/locale";
import type { Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

/** One file: a link that says what it is, one status word and sentence, and the checks behind it on request. */
export function NoticeItem({ notice, locale = "en" }: { notice: Notice; locale?: Locale }) {
  const t = getMessages(locale).district.files;
  const note = aiNote(notice, locale);
  const reading = readingLine(notice, locale);
  const full = fullTestLine(notice, locale);
  return (
    <li className="space-y-2 rounded-[3px] bg-wall p-4">
      <p>
        <a href={notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(notice, locale)}</a>
      </p>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <AccessBadge status={accessStatus(notice)} locale={locale} />
        <span>{statusSentence(notice, locale)}</span>
      </p>
      {full ? <p className="text-base text-muted-foreground">{full}</p> : null}
      {reading ? <p>{reading}</p> : null}
      <p className="text-muted-foreground">
        {t.checked(formatDate(notice.checkedAt, locale), note)}
      </p>
      {notice.pdf ? (
        <details>
          <summary className="cursor-pointer font-semibold">{t.checksBehind}</summary>
          <div className="pt-2"><PdfChecks pdf={notice.pdf} locale={locale} /></div>
        </details>
      ) : null}
    </li>
  );
}
