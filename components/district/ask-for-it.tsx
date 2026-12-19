"use client";

import { useEffect, useId, useRef, useState } from "react";
import { buildAskPair, CDE_DIRECTORY_URL, mailtoHref, MAX_FIELD_LENGTH, pairText, type AskLetter } from "@/lib/content/ask-letter";
import type { Locale } from "@/lib/i18n/locale";
import { district as en } from "@/messages/en/district";
import { district as es } from "@/messages/es/district";

/** Only this component's words are loaded in the browser, not every page's messages. */
const WORDS = { en: en.ask, es: es.ask };

type Props = {
  /** The district's name, as CDE writes it. */
  districtName: string;
  /** The written language of this card in English ("Spanish", "Chinese"): the language the notice is wanted in. */
  language: string;
  /** The card's language in the page's own language, for the heading ("español"). */
  languageShown: string;
  /** "2025-26": the school year of the CDE language data, or null. */
  dataYear: string | null;
  /** The district's own website, when the crawl saw one. Shown as a way to find the office; never used as an email address. */
  siteUrl: string | null;
  /** Where the request box lower on the page is (it has more languages). */
  requestHref: string;
  locale?: Locale;
};

const COPIED_MS = 4000;

function Letter({ letter, heading, lang }: { letter: AskLetter; heading: string; lang: string }) {
  return (
    <div className="ask-letter space-y-2">
      <h4 className="text-xl font-semibold" lang={lang === "en" ? "en" : undefined}>{heading}</h4>
      <div lang={letter.lang} dir="ltr" className="whitespace-pre-wrap rounded-md bg-card p-4 text-lg [overflow-wrap:anywhere]">
        <p className="font-semibold">{letter.subject}</p>
        <p className="mt-3">{letter.body}</p>
      </div>
    </div>
  );
}

/** A button on a "Not found online" or "Can't tell" card that opens a form and two side-by-side letters. Nothing is sent or stored. */
export function AskForIt({ districtName, language, languageShown, dataYear, siteUrl, requestHref, locale = "en" }: Props) {
  const t = WORDS[locale];
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [school, setSchool] = useState("");
  const [status, setStatus] = useState("");
  const panelId = useId();
  const nameId = useId();
  const schoolId = useId();
  const hintId = useId();
  const headingRef = useRef<HTMLHeadingElement>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const lettersRef = useRef<HTMLDivElement>(null);
  const timer = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timer.current), []);
  // Keyboard and screen reader users land on the heading of the form that just opened.
  useEffect(() => {
    if (open) headingRef.current?.focus();
  }, [open]);

  const pair = buildAskPair(language, { district: districtName, school, name, dataYear });
  const text = pairText(pair);

  function close() {
    setOpen(false);
    setStatus("");
    // The panel is gone, so give focus back to the button that opened it.
    window.setTimeout(() => buttonRef.current?.focus(), 0);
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

  function print() {
    // Only this panel's letters print (see "data-printing" in globals.css); the mark comes off when the print dialog closes.
    const el = lettersRef.current;
    if (!el) return;
    el.setAttribute("data-printing", "");
    window.addEventListener("afterprint", () => el.removeAttribute("data-printing"), { once: true });
    window.print();
  }

  if (!open) {
    return (
      <p>
        <button
          ref={buttonRef}
          type="button"
          aria-expanded="false"
          aria-controls={panelId}
          onClick={() => setOpen(true)}
          className="rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground hover:opacity-90"
        >
          {t.button}
        </button>
      </p>
    );
  }

  return (
    <div id={panelId} role="region" aria-labelledby={`${panelId}-h`} className="space-y-5 rounded-md bg-accent p-4 sm:p-6">
      <h3 id={`${panelId}-h`} ref={headingRef} tabIndex={-1} className="text-2xl font-semibold outline-none focus-visible:outline-3">
        {t.heading(languageShown)}
      </h3>
      <p className="max-w-[65ch]">{t.intro}</p>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor={nameId} className="block text-lg font-semibold">{t.nameLabel}</label>
          <input
            id={nameId}
            type="text"
            value={name}
            maxLength={MAX_FIELD_LENGTH}
            autoComplete="name"
            aria-describedby={hintId}
            onChange={(e) => setName(e.target.value)}
            className="w-full rounded-md border-2 border-input bg-card px-4 py-3 text-lg"
          />
        </div>
        <div className="space-y-1">
          <label htmlFor={schoolId} className="block text-lg font-semibold">{t.schoolLabel}</label>
          <input
            id={schoolId}
            type="text"
            value={school}
            maxLength={MAX_FIELD_LENGTH}
            autoComplete="off"
            aria-describedby={hintId}
            onChange={(e) => setSchool(e.target.value)}
            className="w-full rounded-md border-2 border-input bg-card px-4 py-3 text-lg"
          />
        </div>
      </div>
      <p id={hintId} className="text-base">{t.hint}</p>

      {pair.parent ? <p className="font-semibold">{t.machine}</p> : (
        <p>
          {t.noParent(languageShown)}{" "}
          <a href={requestHref} className="text-primary underline">{t.otherLanguages}</a>
        </p>
      )}

      <div ref={lettersRef} className="print-ask grid gap-6 lg:grid-cols-2">
        {pair.parent ? <Letter letter={pair.parent} heading={t.yourLanguage} lang={pair.parent.lang} /> : null}
        <Letter letter={pair.english} heading={t.english} lang="en" />
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <button type="button" onClick={copy} className="rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground hover:opacity-90">
          {t.copy}
        </button>
        <button type="button" onClick={print} className="rounded-md bg-card px-5 py-3 text-lg font-semibold text-primary shadow-[0_1px_2px_rgb(29_27_24/0.08),0_4px_12px_-6px_rgb(29_27_24/0.25)] hover:bg-muted">
          {t.print}
        </button>
        <a href={mailtoHref(pair)} className="rounded-md bg-card px-5 py-3 text-lg font-semibold text-primary no-underline shadow-[0_1px_2px_rgb(29_27_24/0.08),0_4px_12px_-6px_rgb(29_27_24/0.25)] hover:bg-muted">
          {t.email}
        </a>
        <button type="button" onClick={close} className="rounded-md px-3 py-3 text-lg font-semibold text-primary underline">
          {t.close}
        </button>
        <p role="status" aria-live="polite" className="text-lg">{status}</p>
      </div>
      <p className="max-w-[65ch] text-base">{t.emailNote}</p>

      <div className="space-y-2 rounded-md bg-card p-4">
        <h4 className="text-xl font-semibold">{t.findHeading}</h4>
        <p>{t.findIntro}</p>
        <ul className="list-disc space-y-1 pl-6">
          {siteUrl ? (
            <li><a href={siteUrl} className="text-primary underline" rel="noopener noreferrer">{t.siteLink(districtName)}</a></li>
          ) : null}
          <li><a href={CDE_DIRECTORY_URL} className="text-primary underline" rel="noopener noreferrer">{t.directoryLink}</a></li>
        </ul>
        <p className="text-base">{t.directoryNote}</p>
      </div>
    </div>
  );
}
