"use client";

import { useEffect, useId, useRef, useState } from "react";
import { fillLetter, LETTER_ID, type RequestLetter } from "@/lib/content/request-letters";
import type { Locale } from "@/lib/i18n/locale";
import { district as en } from "@/messages/en/district";
import { district as es } from "@/messages/es/district";

/** Only this component's words are loaded in the browser, not every page's messages. */
const WORDS = { en: en.request, es: es.request };

/**
 * `missing` holds language names already in the page's language. `locale` is left out on English pages (it defaults
 * to "en"). On Spanish pages the picker starts on the Spanish request.
 */
type Props = { districtName: string; required: RequestLetter[]; other: RequestLetter[]; missing: string[]; locale?: Locale };

const COPIED_MS = 4000;

function translationNote(l: RequestLetter, t: (typeof WORDS)["en"]): string | null {
  if (!l.machineTranslated) return null;
  return l.check.by === "words" ? t.machineWords : t.machineText;
}

export function RequestBox({ districtName, required, other, missing, locale = "en" }: Props) {
  const t = WORDS[locale];
  const all = [...required, ...other];
  const first = locale === "es" && all.some((l) => l.lang === "es") ? "es" : all[0]?.lang;
  const [lang, setLang] = useState(first ?? "en");
  const [status, setStatus] = useState("");
  const selectId = useId();
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // "Go to the request" on a language card links to #letter-<code>, so the box opens on that language's letter.
  // Older links said ?lang=<code>; they still work.
  useEffect(() => {
    const open = (asked: string | null) => {
      if (asked && [...required, ...other].some((l) => l.lang === asked)) setLang(asked);
    };
    const fromHash = () => {
      const { hash } = window.location;
      return hash.startsWith(`#${LETTER_ID}`) ? hash.slice(LETTER_ID.length + 1) : null;
    };
    const onHashChange = () => open(fromHash());
    open(fromHash() ?? new URLSearchParams(window.location.search).get("lang"));
    window.addEventListener("hashchange", onHashChange);
    return () => window.removeEventListener("hashchange", onHashChange);
  }, [required, other]);
  const letter = all.find((l) => l.lang === lang) ?? all[0];
  if (!letter) return null;
  const text = `${letter.subject}\n\n${fillLetter(letter, districtName)}`;
  const note = translationNote(letter, t);

  function pick(next: string) {
    setLang(next);
    // The address no longer matches the letter, so drop its language: the same "Go to the request" link then works again.
    if (window.location.hash.startsWith(`#${LETTER_ID}`)) window.history.replaceState(null, "", "#do-heading");
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setStatus(t.copied);
    } catch {
      setStatus(t.copyFailed);
    }
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setStatus(""), COPIED_MS);
  }

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <label htmlFor={selectId} className="block text-xl font-semibold">{t.pickerLabel}</label>
        <select
          id={selectId}
          value={letter.lang}
          onChange={(e) => pick(e.target.value)}
          className="w-full rounded-md border-2 border-input bg-card px-4 py-3 text-lg sm:w-auto"
        >
          {required.length > 0 ? (
            <optgroup label={t.mustUse}>
              {required.map((l) => <option key={l.lang} value={l.lang}>{t.letterLabel(l.lang, l.label)}</option>)}
            </optgroup>
          ) : null}
          <optgroup label={required.length > 0 ? t.other : t.all}>
            {other.map((l) => <option key={l.lang} value={l.lang}>{t.letterLabel(l.lang, l.label)}</option>)}
          </optgroup>
        </select>
        {missing.length > 0 ? (
          <p>{t.missingLead}{t.joinMissing(missing)}{t.missingTail}</p>
        ) : null}
      </div>
      {note ? <p className="font-semibold">{note}</p> : null}
      <div lang={letter.lang} dir={letter.dir} className="print-letter whitespace-pre-wrap rounded-md bg-card p-5 text-lg">
        <p className="font-semibold">{letter.subject}</p>
        <p className="mt-3">{fillLetter(letter, districtName)}</p>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={copy} className="rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground hover:opacity-90">
          {t.copy}
        </button>
        <button type="button" onClick={() => window.print()} className="rounded-md bg-card px-5 py-3 text-lg font-semibold text-primary shadow-[0_1px_2px_rgb(29_27_24/0.08),0_4px_12px_-6px_rgb(29_27_24/0.25)] hover:bg-muted">
          {t.print}
        </button>
        <p role="status" aria-live="polite" className="text-lg">{status}</p>
      </div>
    </div>
  );
}
