import type { Locale } from "@/lib/i18n/locale";
import { DUFF_QUOTES, KIMMONS_QUOTE, LAZAR_2017 } from "@/lib/content/expert-quote";
import { getMessages } from "@/messages";

const LINK = "font-semibold text-primary underline";

/**
 * "What experts told me, and what I changed". Named and quoted only with written permission: Royce Kimmons (Dec 17 2026)
 * and the PDF Association CEO (he reviewed and approved the exact words, Dec 23 2026). Everyone else is described by field only.
 */
export function ExpertsSection({ locale, read }: { locale: Locale; read: string | null }) {
  const { research, method } = getMessages(locale);
  const w = research.experts;
  const q = KIMMONS_QUOTE;
  return (
    <section aria-labelledby="experts-heading" id="experts" className="scroll-mt-6 space-y-4">
      <h2 id="experts-heading" className="text-3xl sm:text-4xl">{w.heading}</h2>
      <p className="max-w-[65ch]">{w.intro}</p>

      <figure id="experts-quote" className="max-w-[70ch] space-y-3 border-l-[6px] border-primary py-1 pl-5">
        <blockquote lang="en" className="font-serif text-xl">“{q.text}”</blockquote>
        {method.ai.expertTranslation ? (
          <>
            <p className="text-muted-foreground">{method.ai.expertTranslationLabel}</p>
            <p className="font-serif text-lg">“{method.ai.expertTranslation}”</p>
          </>
        ) : null}
        <figcaption>{method.ai.expertAttribution(q.name, q.org)}</figcaption>
      </figure>
      <p className="max-w-[65ch]">{w.kimmonsAdvice}</p>
      <p className="max-w-[65ch]">{w.kimmonsChanged(read)}</p>

      <figure id="experts-quote-pdf" className="max-w-[70ch] space-y-3 border-l-[6px] border-primary py-1 pl-5">
        {DUFF_QUOTES.texts.map((t) => (
          <blockquote key={t} lang="en" className="font-serif text-xl">“{t}”</blockquote>
        ))}
        {w.duffTranslations.some(Boolean) ? (
          <>
            <p className="text-muted-foreground">{w.duffTranslationLabel}</p>
            {w.duffTranslations.map((t) => (
              <p key={t} className="font-serif text-lg">“{t}”</p>
            ))}
          </>
        ) : null}
        <figcaption lang="en">{DUFF_QUOTES.credit}</figcaption>
      </figure>
      <p className="max-w-[65ch]">{w.duffChanged}</p>

      <ul className="space-y-4">
        {w.others.map((o) => (
          <li key={o.who} className="max-w-[65ch] space-y-2 rounded-md bg-muted p-5">
            <h3 className="text-xl">{o.who}</h3>
            <p><span className="font-semibold">{w.saidLabel}</span> {o.said}</p>
            <p><span className="font-semibold">{w.changedLabel}</span> {o.changed}</p>
          </li>
        ))}
      </ul>

      <p className="max-w-[65ch]">
        {w.plainChecks}{" "}
        <cite lang="en" className="not-italic">{LAZAR_2017.text}</cite>{" "}
        <a href={LAZAR_2017.url} className={LINK} rel="noopener noreferrer">doi:{LAZAR_2017.doi}</a>
      </p>
      <p className="max-w-[65ch]">{w.thanks}</p>
    </section>
  );
}
