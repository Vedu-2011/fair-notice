import Link from "next/link";
import { citedNoticePdfs, pdfFeatureCounts } from "@/lib/data/pdf-features";
import { dedupeByUrl } from "@/lib/data/notice-view";
import { ALT_STATUSES, type Notice } from "@/lib/schema";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

/**
 * The small "PDF access" panel: what is inside the yearly notice PDFs I opened for this district. Counts only, from the
 * files themselves. Says plainly that it is not a screen reader test and not a score. Nothing renders when no file was
 * read (a web page, a file skipped for robots.txt, or a data set without the feature check).
 */
export function PdfAccess({ notices, locale = "en" }: { notices: readonly Notice[]; locale?: Locale }) {
  const files = dedupeByUrl(citedNoticePdfs(notices));
  const c = pdfFeatureCounts(files);
  if (c.read === 0) return null;
  const t = getMessages(locale).district.pdfAccess;
  const of = (x: number, base: number) => t.of(x, base);
  const basics = (["tagged", "langSet", "titleSet", "hasText"] as const).map((k) => ({ label: t.basicRows[k], value: of(c[k], c.files) }));
  const structure = [
    { label: t.structureRows.headings, value: of(c.headings, c.read) },
    { label: t.structureRows.lists, value: of(c.lists, c.read) },
    { label: t.structureRows.tables, value: of(c.tables, c.read) },
    ...(c.tables > 0 ? [{ label: t.structureRows.tablesWithHeaderCells, value: of(c.tablesWithHeaderCells, c.tables) }] : []),
    { label: t.structureRows.links, value: of(c.links, c.read) },
  ];
  const alt = ALT_STATUSES.filter((k) => c.alt[k] > 0).map((k) => ({ label: t.altRows[k], value: of(c.alt[k], c.read) }));
  return (
    <section aria-labelledby="pdf-access-heading" className="space-y-4 rounded-[3px] bg-card p-4 sm:p-6">
      <h2 id="pdf-access-heading" className="text-3xl sm:text-4xl">{t.heading}</h2>
      <p className="max-w-[65ch]">{t.intro(c.files)}</p>
      <div className="grid gap-6 sm:grid-cols-3">
        <Group heading={t.basics} rows={basics} />
        <Group heading={t.structureHeading} rows={structure} />
        <Group heading={t.altHeading} rows={alt} />
      </div>
      {c.files > c.read ? <p className="text-muted-foreground">{t.notRead(c.files - c.read)}</p> : null}
      <p className="text-muted-foreground">
        {t.sectionNote} <Link href={localePath(locale, "/research#pdf")} className="text-primary underline">{t.more}</Link>
      </p>
    </section>
  );
}

function Group({ heading, rows }: { heading: string; rows: { label: string; value: string }[] }) {
  return (
    <div className="space-y-2">
      <h3 className="text-xl font-semibold">{heading}</h3>
      <ul className="space-y-1">
        {rows.map((r) => (
          <li key={r.label} className="flex justify-between gap-4 rounded-[3px] bg-wall px-3 py-2">
            <span>{r.label}</span>
            <span className="whitespace-nowrap font-semibold"><span className="sr-only">: </span>{r.value}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
