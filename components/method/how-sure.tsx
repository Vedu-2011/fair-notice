import Link from "next/link";
import type { ReactNode } from "react";
import type { AiCheck, RigorField, RigorSummary } from "@/lib/content/accuracy";
import { formatDecimal, formatNumber } from "@/lib/content/format";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

type SureWords = ReturnType<typeof getMessages>["method"]["ai"]["sure"];

function Card({ title, big, main, children }: { title: string; big: string; main: string; children: ReactNode }) {
  return (
    <li className="space-y-2 rounded-[3px] bg-wall p-5">
      <h4 className="text-xl font-bold">{title}</h4>
      <p>
        <span className="block text-4xl font-semibold tabular-nums">{big}</span>
        {main}
      </p>
      {children}
    </li>
  );
}

/**
 * "How sure I am": the 1,000-document second-reader check from public-data/live/rigor.json.
 * Every number comes from the file; the swap sentence comes from the earlier bench/rigor run when it is loaded.
 */
export function HowSure({ rigor, swap, locale }: { rigor: RigorSummary; swap: AiCheck | null; locale: Locale }) {
  const s = getMessages(locale).method.ai.sure;
  const n = (x: number) => formatNumber(x, locale);
  const pct = (x: number) => formatDecimal(x, 1, locale);
  const kappa = (x: number) => formatDecimal(x, 2, locale);
  const field = (key: RigorSummary["fields"][number]["key"]): RigorField | undefined => rigor.fields.find((f) => f.key === key)?.value;
  const lang = field("language");
  const year = field("schoolYear");
  const kind = field("kindOfDocument");
  return (
    <div id="how-sure" className="scroll-mt-6 space-y-4">
      <h3 className="pt-2 text-2xl">{s.heading}</h3>
      <p className="max-w-[65ch]">{s.intro(n(rigor.read), n(rigor.frame))}</p>
      <ul aria-label={s.cardsLabel} className="grid gap-4 lg:grid-cols-3">
        {lang ? (
          <Card title={s.language} big={`${pct(lang.bothAgreementPct)}%`} main={s.languageMain(n(lang.bothAgree), n(lang.bothAnswered), lang.bothKappa === undefined ? null : kappa(lang.bothKappa))}>
            <p>{s.languageAll(pct(lang.agreementPct), n(lang.agree), n(lang.n), kappa(lang.kappa), n(rigor.englishToCantTell))}</p>
          </Card>
        ) : null}
        {year ? (
          <Card title={s.year} big={`${pct(year.agreementPct)}%`} main={s.yearMain(n(year.agree), n(year.n), kappa(year.kappa))}>
            <p>{s.yearBoth(pct(year.bothAgreementPct), n(year.bothAgree), n(year.bothAnswered))}</p>
          </Card>
        ) : null}
        {kind ? (
          <Card title={s.kind} big={`${pct(kind.agreementPct)}%`} main={s.kindMain(n(kind.agree), n(kind.n), kappa(kind.kappa))}>
            <p className="font-semibold">{s.kindWeak}</p>
          </Card>
        ) : null}
      </ul>
      <p className="max-w-[65ch] text-muted-foreground">{s.kappa}</p>
      {swap ? (
        <p className="max-w-[65ch]">{s.swap(n(swap.read), n(swap.changedMarked), n(swap.aiDependent), swap.changedUnmarked, swap.foundChanged)}</p>
      ) : null}
      <p className="max-w-[65ch]">{s.limit}</p>
      <p>
        <Link href={`${localePath(locale, "/research")}#sure`} className="font-semibold text-primary underline">{s.more}</Link>
      </p>
    </div>
  );
}
