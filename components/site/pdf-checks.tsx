import { screenReaderReady, type PdfCheck } from "@/lib/schema";

const ROWS: { key: "tagged" | "hasText" | "langSet" | "titleSet"; label: string }[] = [
  { key: "hasText", label: "Has real text (not just a picture of pages)" },
  { key: "tagged", label: "Has tags that tell a screen reader the reading order" },
  { key: "langSet", label: "Says which language it is in" },
  { key: "titleSet", label: "Has a title" },
];

export function PdfChecks({ pdf }: { pdf: PdfCheck }) {
  const ready = screenReaderReady(pdf);
  return (
    <div className="space-y-2">
      <p className="font-semibold">
        {ready ? "This PDF passes the basic screen reader checks." : "A screen reader probably cannot read this PDF."} ({pdf.pages} {pdf.pages === 1 ? "page" : "pages"})
      </p>
      <ul className="space-y-1">
        {ROWS.map((r) => (
          <li key={r.key} className="flex gap-2">
            <span aria-hidden="true" className={pdf[r.key] ? "text-found" : "text-missing"}>{pdf[r.key] ? "✓" : "✕"}</span>
            <span>
              <span className="sr-only">{pdf[r.key] ? "Yes: " : "No: "}</span>
              {r.label}
            </span>
          </li>
        ))}
      </ul>
      {pdf.verapdf ? (
        <p>
          PDF/UA test ({pdf.verapdf.profile}): {pdf.verapdf.passed ? "passed" : `did not pass, ${pdf.verapdf.failedRules} rules failed`}
        </p>
      ) : null}
    </div>
  );
}
