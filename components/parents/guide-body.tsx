import Link from "next/link";
import { fillGuide, GUIDES, GUIDE_CODES, GUIDE_EN, type GuideMeta, type GuideText } from "@/lib/content/parent-guides";
import { guideStats, type GuideStats } from "@/lib/data/guide-stats";

const TZ = "America/Los_Angeles";

function day(iso: string, htmlLang: string): string {
  return new Intl.DateTimeFormat(htmlLang, { timeZone: TZ, month: "long", day: "numeric", year: "numeric" }).format(new Date(iso));
}

function numbersLine(text: GuideText, stats: GuideStats, language: string, htmlLang: string): string {
  return fillGuide(text.numbers, {
    language,
    schools: new Intl.NumberFormat("en-US").format(stats.schools),
    districts: new Intl.NumberFormat("en-US").format(stats.districts),
    found: stats.found,
    notFound: stats.notFound,
    cantTell: stats.cantTell,
    from: day(stats.from, htmlLang),
    to: day(stats.to, htmlLang),
  });
}

// English words that name things on the English site. Inside a translation they get lang="en" so a screen reader says them in English.
const ENGLISH_PHRASES = /(Not found online|Found|Can't tell|Each required language, in detail|How it works|Fair Notice)/g;

function withEnglish(text: string, translated: boolean): React.ReactNode {
  if (!translated) return text;
  return text.split(ENGLISH_PHRASES).map((part, i) =>
    i % 2 === 1 ? <span key={i} lang="en">{part}</span> : part,
  );
}

function Steps({ items, ordered, translated }: { items: string[]; ordered: boolean; translated: boolean }) {
  const Tag = ordered ? "ol" : "ul";
  return (
    <Tag className={`mt-4 max-w-[65ch] space-y-3 pl-6 ${ordered ? "list-decimal" : "list-disc"} marker:font-semibold`}>
      {items.map((t) => (
        <li key={t} className="pl-1">{withEnglish(t, translated)}</li>
      ))}
    </Tag>
  );
}

/**
 * One parent guide: the English original (guide = "en") or a translation. Translations show the machine-translation label first.
 * Words that name things on the English site (Found, Not found online, Can't tell) stay in English on purpose.
 */
export function GuideBody({ guide }: { guide: GuideMeta | "en" }) {
  const isEn = guide === "en";
  const htmlLang = isEn ? "en" : guide.htmlLang;
  const raw = isEn ? GUIDE_EN : guide.text;
  // Only the English page uses {language}; each translation names its own language in its own words.
  const language = isEn ? "your language" : guide.dataLanguage;
  const f = (s: string) => fillGuide(s, { language });
  const lines = isEn
    ? GUIDE_CODES.flatMap((c) => {
        const g = GUIDES[c];
        const stats = guideStats(g);
        return stats ? [{ code: c, text: numbersLine(GUIDE_EN, stats, g.dataLanguage, "en"), language: g.dataLanguage }] : [];
      })
    : [];
  const ownStats = isEn ? null : guideStats(guide);

  return (
    <article className="space-y-10">
      <header className="space-y-4">
        <h1 className="max-w-[24ch] font-serif text-4xl font-bold leading-tight sm:text-5xl">{f(raw.title)}</h1>
        {isEn ? null : (
          <p role="note" className="max-w-[65ch] rounded-[3px] bg-secondary px-4 py-3 text-lg">{f(raw.machineLabel)}</p>
        )}
        <p className="max-w-[65ch] text-xl">{f(raw.lead)}</p>
      </header>

      <section aria-labelledby="law">
        <h2 id="law" className="font-serif text-3xl font-bold">{raw.lawHeading}</h2>
        <Steps items={raw.law.map(f)} ordered={false} translated={!isEn} />
      </section>

      <section aria-labelledby="check">
        <h2 id="check" className="font-serif text-3xl font-bold">{raw.checkHeading}</h2>
        <Steps items={raw.check.map(f)} ordered translated={!isEn} />
        <p className="mt-5">
          <Link href="/" lang="en" className="inline-block rounded-[3px] bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground no-underline hover:underline">
            <span lang={htmlLang}>{raw.openSite}</span>
          </Link>
        </p>
      </section>

      <section aria-labelledby="ask">
        <h2 id="ask" className="font-serif text-3xl font-bold">{raw.askHeading}</h2>
        <Steps items={raw.ask.map(f)} ordered={false} translated={!isEn} />
      </section>

      <section aria-labelledby="numbers">
        <h2 id="numbers" className="font-serif text-3xl font-bold">
          {fillGuide(raw.numbersHeading, { language: isEn ? "Chinese, Vietnamese and Armenian" : language })}
        </h2>
        {isEn ? (
          <ul className="mt-4 max-w-[65ch] list-disc space-y-3 pl-6">
            {lines.map((l) => (
              <li key={l.code} className="pl-1">
                {l.text}
                {l.language === "Chinese" && GUIDE_EN.numbersNote ? <> {GUIDE_EN.numbersNote}</> : null}
              </li>
            ))}
          </ul>
        ) : ownStats ? (
          <>
            <p className="mt-4 max-w-[65ch]">{withEnglish(numbersLine(raw, ownStats, language, htmlLang), !isEn)}</p>
            {raw.numbersNote ? <p className="mt-3 max-w-[65ch] text-muted-foreground">{raw.numbersNote}</p> : null}
          </>
        ) : null}
      </section>

      <section aria-labelledby="sources">
        <h2 id="sources" className="font-serif text-3xl font-bold">{raw.sourcesHeading}</h2>
        <p className="mt-4 max-w-[65ch]">{withEnglish(f(raw.sources), !isEn)}</p>
        <p className="mt-3">
          <a href="/method" className="text-primary underline">{withEnglish(raw.methodLink, !isEn)}</a>
        </p>
      </section>
    </article>
  );
}

