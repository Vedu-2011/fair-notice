import type { PdfCheck } from "@/lib/schema";
import { PLAIN_CHECKS } from "@/lib/schema";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

type Key = "tagged" | "hasText" | "langSet" | "titleSet";

function Row({ ok, label, yes, no }: { ok: boolean; label: string; yes: string; no: string }) {
  return (
    <li className="flex gap-2">
      <span aria-hidden="true" className={ok ? "text-found" : "text-missing"}>{ok ? "✓" : "✕"}</span>
      <span>
        <span className="sr-only">{ok ? yes : no}</span>
        {label}
      </span>
    </li>
  );
}

/** The three plain checks first, then the real-text check, then the strict PDF/UA test as a smaller line. */
export function PdfChecks({ pdf, locale = "en" }: { pdf: PdfCheck; locale?: Locale }) {
  const t = getMessages(locale).district.pdfChecks;
  const row = (key: Key) => <Row key={key} ok={pdf[key]} label={t[key]} yes={t.yes} no={t.no} />;
  return (
    <div className="space-y-2">
      <p className="font-semibold">{t.plainHeading}</p>
      <ul className="space-y-1">{PLAIN_CHECKS.map(row)}</ul>
      <p className="font-semibold">{t.alsoHeading}</p>
      <ul className="space-y-1">{row("hasText")}</ul>
      {pdf.features ? (
        <>
          <p className="font-semibold">{t.insideHeading}</p>
          <ul className="space-y-1">
            <li>{t.alt(pdf.features.alt.status, { figures: pdf.features.alt.figures, withAlt: pdf.features.alt.figuresWithAlt, images: pdf.features.alt.images ?? 0 })}</li>
            <li>{t.structure(pdf.features.structure)}</li>
          </ul>
        </>
      ) : null}
      {pdf.verapdf ? <p className="text-base text-muted-foreground">{t.strict(pdf.verapdf.passed, pdf.verapdf.failedRules)}</p> : null}
    </div>
  );
}
