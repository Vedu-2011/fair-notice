import { readFileSync } from "node:fs";
import path from "node:path";
import { ImageResponse } from "next/og";
import { getData } from "@/lib/data/load";
import { languageFacts } from "@/lib/data/facts";
import { formatNumber } from "@/lib/content/format";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

export const SHARE_SIZE = { width: 1200, height: 630 };

// The same colors as app/globals.css (the picture is drawn outside the page, so it cannot read the CSS).
const PAPER = "#f8f5ee";
const INK = "#1d1b18";
const TEAL = "#0b5650";
const GRAY = "#3d4450";

const FONT_DIR = path.join(process.cwd(), "assets", "fonts");
const font = (file: string) => readFileSync(path.join(FONT_DIR, file));

/** The link-preview picture: the site's question and the headline number, both from the same data the home page uses. */
export function shareImage(locale: Locale): ImageResponse {
  const m = getMessages(locale);
  const facts = languageFacts(getData());
  return new ImageResponse(
    (
      <div style={{ width: "100%", height: "100%", display: "flex", flexDirection: "column", justifyContent: "space-between", background: PAPER, color: INK, padding: "60px 72px", fontFamily: "Atkinson" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, fontSize: 32, fontWeight: 700, color: TEAL }}>
          <svg width="40" height="40" viewBox="0 0 32 32">
            <rect width="32" height="32" rx="7" fill={TEAL} />
            <path d="M9 6h10l5 5v15H9z" fill={PAPER} />
            <path d="M19 6v5h5" fill="#c9dcd6" />
            <rect x="12" y="15" width="9" height="2" fill={TEAL} />
            <rect x="12" y="19.5" width="6" height="2" fill="#9c3412" />
          </svg>
          {m.common.siteName}
        </div>
        <div style={{ display: "flex", fontFamily: "Source Serif", fontSize: 58, fontWeight: 700, lineHeight: 1.12, maxWidth: 1000 }}>
          {m.home.title}
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          {facts && facts.required > 0 ? (
            <div style={{ display: "flex", alignItems: "center", gap: 28, borderTop: `6px solid ${INK}`, paddingTop: 22 }}>
              <div style={{ display: "flex", fontFamily: "Source Serif", fontSize: 84, fontWeight: 700, color: TEAL, lineHeight: 1 }}>
                {m.common.share.found(formatNumber(facts.found, locale), formatNumber(facts.required, locale))}
              </div>
              <div style={{ display: "flex", fontSize: 30, lineHeight: 1.25, maxWidth: 520 }}>{m.common.share.line}</div>
            </div>
          ) : (
            <div style={{ display: "flex", fontSize: 30, borderTop: `6px solid ${INK}`, paddingTop: 22 }}>{m.common.description}</div>
          )}
          <div style={{ display: "flex", fontSize: 24, color: GRAY }}>{m.common.share.note}</div>
        </div>
      </div>
    ),
    {
      ...SHARE_SIZE,
      fonts: [
        { name: "Atkinson", data: font("AtkinsonHyperlegibleNext-Regular.ttf"), weight: 400, style: "normal" },
        { name: "Atkinson", data: font("AtkinsonHyperlegibleNext-Bold.ttf"), weight: 700, style: "normal" },
        { name: "Source Serif", data: font("SourceSerif4-Bold.ttf"), weight: 700, style: "normal" },
      ],
    },
  );
}
