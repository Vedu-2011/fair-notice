import type { Manifest } from "@/lib/schema";
import { formatDate } from "@/lib/content/format";
import { NOT_THE_WHOLE_STORY } from "@/lib/content/law";

/** "December 12, 2026 to December 13, 2026", or one date when the crawl took a single day. */
export function checkedDates(manifest: Manifest): string {
  return formatDate(manifest.checkedFrom) === formatDate(manifest.checkedTo)
    ? formatDate(manifest.checkedTo)
    : `${formatDate(manifest.checkedFrom)} to ${formatDate(manifest.checkedTo)}`;
}

export function SiteFooter({ manifest }: { manifest: Manifest }) {
  const checked = checkedDates(manifest);
  return (
    <footer className="mt-20 bg-secondary">
      <div className="mx-auto max-w-5xl space-y-3 px-5 py-8 text-lg">
        <p className="max-w-[65ch] font-serif text-xl font-semibold">{NOT_THE_WHOLE_STORY}</p>
        <dl className="grid gap-x-8 gap-y-1 sm:grid-cols-[auto_1fr]">
          <dt className="text-muted-foreground">Language counts</dt>
          <dd>
            {manifest.languageDataYear
              ? `${manifest.madeUp ? "Made-up numbers" : "California Department of Education"}, ${manifest.languageDataYear} school year`
              : "Not loaded yet"}
          </dd>
          <dt className="text-muted-foreground">District websites checked</dt>
          <dd>{checked}</dd>
          <dt className="text-muted-foreground">Data published</dt>
          <dd>{formatDate(manifest.publishedAt)}</dd>
        </dl>
        {manifest.madeUp ? <p className="font-semibold">This is made-up sample data.</p> : null}
      </div>
    </footer>
  );
}
