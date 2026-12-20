import { stickerFor } from "@/components/home/door";
import { PostedSheet, SheetSticker } from "@/components/site/posted-sheet";
import type { DoorView } from "@/lib/data/lead-story";
import { formatNumber, plural } from "@/lib/content/format";
import { type Locale } from "@/lib/i18n/locale";
import { PLAIN_CHECKS, THRESHOLD_PERCENT } from "@/lib/schema";
import { getMessages } from "@/messages";

type Words = ReturnType<typeof getMessages>;

/** The panel each step's picture sits on: a light card, the same paper and ink as the rest of the site. */
const PANEL = "rounded-[10px] bg-paper p-6 text-foreground shadow-[0_24px_48px_-24px_rgb(10_20_30/0.45)] sm:p-8";

/** Step 1: the languages the state's school counts say this district owes. */
function OwedShot({ door, m }: { door: DoorView; m: Words }) {
  return (
    <div className={PANEL}>
      <p className="font-display text-2xl font-bold">{door.name}</p>
      <ul className="mt-5 space-y-3">
        {door.required.map((r) => (
          <li key={r.language} className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-[6px] bg-foreground/[0.05] px-4 py-3">
            <span className="text-xl font-bold">{m.words.language(r.language)}</span>
            <span className="text-base">{m.district.parent.requiredAt(r.schools.length, THRESHOLD_PERCENT)}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Step 2: what the website search turned up, one label per language, in the same words as everywhere else. */
function SearchShot({ door, m, src }: { door: DoorView; m: Words; src?: string }) {
  return (
    <div className={`${PANEL} grid grid-cols-[minmax(0,7rem)_minmax(0,1fr)] items-center gap-6`}>
      <PostedSheet src={src} tilt={-1.5} />
      <ul className="space-y-3">
        <li className="flex flex-wrap items-center justify-between gap-2">
          <span className="text-lg font-bold">{m.words.language("English")}</span>
          <SheetSticker label={{ text: m.words.verdict.Found, tone: "found" }} />
        </li>
        {door.required.map((r) => (
          <li key={r.language} className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-lg font-bold">{m.words.language(r.language)}</span>
            <SheetSticker label={stickerFor(r, m.words)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Step 3: the three plain checks on the posted English PDF. */
function PdfShot({ door, m, locale }: { door: DoorView; m: Words; locale: Locale }) {
  const pdf = door.english?.pdf;
  if (!pdf) return null;
  return (
    <div className={PANEL}>
      <p className="font-display text-2xl font-bold">
        {m.words.language("English")} PDF{" "}
        <span className="text-lg font-normal">{plural(pdf.pages, m.home.page[0], m.home.page[1], locale)}</span>
      </p>
      <ul className="mt-5 space-y-3">
        {PLAIN_CHECKS.map((key) => {
          const ok = pdf[key];
          return (
            <li key={key} className="flex items-center justify-between gap-4 rounded-[6px] bg-foreground/[0.05] px-4 py-3">
              <span className="text-lg font-semibold">{m.home.plainCheck[key]}</span>
              <span className={`grid size-8 shrink-0 place-items-center rounded-[6px] text-lg font-bold text-white ${ok ? "bg-found" : "bg-ink"}`}>{ok ? "✓" : "✗"}</span>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/**
 * How it works, with the app's real pieces for one district. On laptops (with motion) the section pins and scrolling steps
 * through it; everywhere else the three steps simply stack. The pictures are decoration (inert, hidden from screen readers):
 * each step's sentence says it, and the district page has every detail.
 */
export function HowItWorks({ door, thumbs, locale }: { door: DoorView | null; thumbs: Set<string>; locale: Locale }) {
  if (!door?.english?.pdf) return null;
  const m = getMessages(locale);
  const steps = m.method.steps;
  const src = thumbs.has(door.english.id) ? `/thumbs/${door.english.id}.webp` : undefined;
  const shots = [
    <OwedShot key="owed" door={door} m={m} />,
    <SearchShot key="search" door={door} m={m} src={src} />,
    <PdfShot key="pdf" door={door} m={m} locale={locale} />,
  ];
  return (
    <section aria-labelledby="steps-heading" data-steps className="how-steps">
      <div className="how-steps-inner">
        <h2 id="steps-heading" className="text-3xl sm:text-4xl">{m.method.stepsLabel}</h2>
        <ol className="how-steps-list">
          {steps.map((step, i) => (
            <li key={step} className="how-step">
              <p data-step-text className="how-step-text font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
                <span aria-hidden="true" className="mb-3 block font-sans text-lg font-bold tracking-normal text-primary">{formatNumber(i + 1, locale)}</span>
                {step}
              </p>
              <div data-step-shot aria-hidden="true" inert className="how-step-shot">
                {shots[i]}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
