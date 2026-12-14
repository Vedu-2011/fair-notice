import { AccessBadge } from "@/components/site/access-badge";
import { PdfChecks } from "@/components/site/pdf-checks";
import { formatDate } from "@/lib/content/format";
import { aiNote } from "@/lib/content/notice-labels";
import { readingLine } from "@/lib/content/readability";
import { accessStatus, linkText, statusSentence } from "@/lib/data/notice-view";
import type { Notice } from "@/lib/schema";

/** One file: a link that says what it is, one status word and sentence, and the checks behind it on request. */
export function NoticeItem({ notice }: { notice: Notice }) {
  const note = aiNote(notice);
  const reading = readingLine(notice);
  return (
    <li className="space-y-2 rounded-2xl bg-muted p-4">
      <p>
        <a href={notice.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(notice)}</a>
      </p>
      <p className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <AccessBadge status={accessStatus(notice)} />
        <span>{statusSentence(notice)}</span>
      </p>
      {reading ? <p>{reading}</p> : null}
      <p className="text-muted-foreground">
        Checked {formatDate(notice.checkedAt)}.{note ? ` ${note}` : ""}
      </p>
      {notice.pdf ? (
        <details>
          <summary className="cursor-pointer font-semibold">The checks behind this</summary>
          <div className="pt-2"><PdfChecks pdf={notice.pdf} /></div>
        </details>
      ) : null}
    </li>
  );
}
