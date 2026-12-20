import type { CheckedNotice, HearItPair } from "@/lib/data/hear-it";
import { linkText } from "@/lib/data/notice-view";
import { readingLine } from "@/lib/content/readability";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages, type Messages } from "@/messages";

type Line = { lead: string; heard: string };
type Words = Messages["district"]["hearIt"];

/** One plain sentence per check: what was measured, then what a screen reader usually does because of it. */
function lines(n: CheckedNotice, t: Words): Line[] {
  const p = n.pdf;
  const out: Line[] = [];
  out.push(p.titleSet ? t.title : t.noTitle);
  if (!p.hasText) {
    out.push(t.pictures);
  } else if (p.tagged) {
    out.push(t.tags);
  } else {
    out.push(t.noTags);
  }
  out.push(p.langSet ? t.lang : t.noLang);
  return out;
}

function Side({ n, title, elsewhere, locale }: { n: CheckedNotice; title: string; elsewhere: boolean; locale: Locale }) {
  const t = getMessages(locale).district.hearIt;
  const reading = readingLine(n, locale);
  return (
    <div className="space-y-4 rounded-[3px] bg-card p-6">
      <h3 className="text-2xl">{title}</h3>
      <p>
        <a href={n.url} className="font-semibold text-primary underline" rel="noopener noreferrer">{linkText(n, locale)}</a>
        {elsewhere ? <span className="block text-muted-foreground">{t.elsewhere}</span> : null}
        {n.kind !== "annual-parent-rights" ? (
          <span className="block text-muted-foreground">{t.notYearly}</span>
        ) : null}
      </p>
      {reading ? <p>{t.reading}{reading}</p> : null}
      <ul className="space-y-3">
        {lines(n, t).map((l) => (
          <li key={l.lead} className="rounded-[3px] bg-wall p-4">
            <strong>{l.lead}</strong> {l.heard}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function HearIt({ pair, locale = "en" }: { pair: HearItPair; locale?: Locale }) {
  const t = getMessages(locale).district.hearIt;
  return (
    <section aria-labelledby="hear-heading" className="space-y-4">
      <h2 id="hear-heading" className="text-3xl sm:text-4xl">{t.heading}</h2>
      <p className="max-w-[65ch]">
        {t.intro}
      </p>
      <div className="grid gap-5 lg:grid-cols-2">
        <Side n={pair.untagged} title={t.harder} elsewhere={pair.untaggedFromElsewhere} locale={locale} />
        <Side n={pair.tagged} title={t.easier} elsewhere={pair.taggedFromElsewhere} locale={locale} />
      </div>
    </section>
  );
}
