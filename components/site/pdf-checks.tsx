import type { PdfCheck } from "@/lib/schema";

const ROWS: { key: "tagged" | "hasText" | "langSet" | "titleSet"; label: string }[] = [
  { key: "hasText", label: "Has real text (not just pictures of pages)" },
  { key: "tagged", label: "Has tags that tell a screen reader the reading order" },
  { key: "langSet", label: "Says which language it is in" },
  { key: "titleSet", label: "Has a title" },
];

/** The four simple checks, and the strict PDF/UA test in one line. The summary sentence lives next to the file link. */
export function PdfChecks({ pdf }: { pdf: PdfCheck }) {
  return (
    <div className="space-y-2">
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
          Strict test (PDF/UA): {pdf.verapdf.passed ? "passed" : `not passed, ${pdf.verapdf.failedRules} ${pdf.verapdf.failedRules === 1 ? "rule" : "rules"} broken`}.
        </p>
      ) : null}
    </div>
  );
}
