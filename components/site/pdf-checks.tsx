import type { PdfCheck } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

const ROW_KEYS: ("tagged" | "hasText" | "langSet" | "titleSet")[] = ["hasText", "tagged", "langSet", "titleSet"];

/** The four simple checks, and the strict PDF/UA test in one line. The summary sentence lives next to the file link. */
export function PdfChecks({ pdf, locale = "en" }: { pdf: PdfCheck; locale?: Locale }) {
  const t = getMessages(locale).district.pdfChecks;
  return (
    <div className="space-y-2">
      <ul className="space-y-1">
        {ROW_KEYS.map((key) => (
          <li key={key} className="flex gap-2">
            <span aria-hidden="true" className={pdf[key] ? "text-found" : "text-missing"}>{pdf[key] ? "✓" : "✕"}</span>
            <span>
              <span className="sr-only">{pdf[key] ? t.yes : t.no}</span>
              {t[key]}
            </span>
          </li>
        ))}
      </ul>
      {pdf.verapdf ? (
        <p>
          {t.strict(pdf.verapdf.passed, pdf.verapdf.failedRules)}
        </p>
      ) : null}
    </div>
  );
}
