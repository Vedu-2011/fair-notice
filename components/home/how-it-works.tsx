import { stickerFor } from "@/components/home/door";
import { PostedSheet, SheetSticker } from "@/components/site/posted-sheet";
import type { DoorView } from "@/lib/data/lead-story";
import { plural } from "@/lib/content/format";
import { type Locale } from "@/lib/i18n/locale";
import { PLAIN_CHECKS, THRESHOLD_PERCENT } from "@/lib/schema";
import { getMessages } from "@/messages";

type Words = ReturnType<typeof getMessages>;

/** Each step's picture is the notice itself: a flat white page with a soft shadow, lit by the hall light behind it. */
const PANEL =
  "rounded-[14px] bg-white p-6 text-[#14181d] shadow-[0_1px_2px_rgb(5_12_20/0.2),0_30px_60px_-30px_rgb(5_12_20/0.7),0_0_80px_-20px_rgb(243_181_98/0.35)] sm:p-8";

function Panel({ children }: { children: React.ReactNode }) {
  return <div className={PANEL}>{children}</div>;
}

/** Step 1: the languages the state's school counts say this district owes. */
function OwedShot({ door, m }: { door: DoorView; m: Words }) {
  return (
    <Panel>
      <p className="font-display text-2xl font-bold">{door.name}</p>
      <ul className="mt-5 space-y-3">
        {door.required.map((r) => (
          <li key={r.language} className="flex flex-wrap items-baseline justify-between gap-x-4 rounded-[6px] bg-foreground/[0.05] px-4 py-3">
            <span className="text-xl font-bold">{m.words.language(r.language)}</span>
            <span className="text-base">{m.district.parent.requiredAt(r.schools.length, THRESHOLD_PERCENT)}</span>
          </li>
        ))}
      </ul>
    </Panel>
  );
}

/** Step 2: the real English first page, and what the website search turned up for each language (same labels as everywhere). */
function SearchShot({ door, m, src }: { door: DoorView; m: Words; src?: string }) {
  return (
    <div className={`${PANEL} grid grid-cols-[minmax(0,8rem)_minmax(0,1fr)] items-center gap-6`}>
      <PostedSheet src={src} />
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
    <Panel>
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
    </Panel>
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
        {/* How far through the three steps the reader is; filled by the scroll on laptops. */}
        <div aria-hidden="true" className="how-steps-rail">
          {steps.map((step) => (
            <span key={step} data-step-rail />
          ))}
        </div>
        {/* Where the 3D notice lands and turns while the steps are pinned. Empty: the canvas draws over it. */}
        <div aria-hidden="true" data-notice-anchor="steps" className="how-steps-anchor" />
        <ol className="how-steps-list">
          {steps.map((step, i) => (
            <li key={step} className="how-step">
              <p data-step-text className="how-step-text font-display text-4xl font-bold leading-[1.05] tracking-tight sm:text-5xl lg:text-6xl">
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
