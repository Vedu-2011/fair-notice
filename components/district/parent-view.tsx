import Image from "next/image";
import { StatusMark } from "@/components/site/status-mark";
import type { RequiredLanguage } from "@/lib/data/derive";
import { letterLangFor } from "@/lib/content/request-letters";
import type { Locale } from "@/lib/i18n/locale";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

/** Size the thumbnails were drawn at (scripts/thumbs/make-thumbs.py): letter-shaped, 180 px wide. */
const THUMB = { width: 180, height: 233 } as const;

const SHEET =
  "relative aspect-[8.5/11] w-full overflow-hidden rounded-sm shadow-[0_1px_2px_rgb(29_27_24/0.08),0_10px_24px_-12px_rgb(29_27_24/0.35)]";

/** A missing page: faint stripes, so it reads as "nothing here" without any border. */
const EMPTY_STRIPES =
  "repeating-linear-gradient(135deg, var(--muted) 0 10px, var(--background) 10px 20px)";

const ORDER: Record<string, number> = {
  "Not found online": 0,
  "Can't tell": 1,
  Found: 2,
};

/** Required languages with the ones a parent could not find first (Not found online, then Can't tell), else as listed. */
export function pickOrder(required: RequiredLanguage[]): RequiredLanguage[] {
  const rank = (r: RequiredLanguage) => ORDER[r.finding?.verdict ?? ""] ?? 3;
  return [...required].sort((a, b) => rank(a) - rank(b));
}

function newest(list: Notice[]): Notice | null {
  return (
    [...list].sort(
      (a, b) =>
        (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "") ||
        a.id.localeCompare(b.id),
    )[0] ?? null
  );
}

/** A page with nothing on it but a short faint pattern of lines, for a file I found but have no picture of. */
function DrawnPage() {
  return (
    <div
      aria-hidden="true"
      className="flex h-full flex-col gap-2 bg-card p-[12%]"
    >
      <span className="mb-2 h-2 w-3/4 rounded-full bg-muted-foreground/40" />
      {Array.from({ length: 9 }, (_, i) => (
        <span
          key={i}
          className={`h-1 rounded-full bg-muted ${i % 3 === 2 ? "w-2/3" : "w-full"}`}
        />
      ))}
    </div>
  );
}

function FilePage({
  notice,
  label,
  thumbs,
  locale,
  first,
}: {
  notice: Notice;
  label: string;
  thumbs: Set<string>;
  locale: Locale;
  /** On the first screen: load the picture right away. */
  first?: boolean;
}) {
  const p = getMessages(locale).district.parent;
  return (
    <figure className="space-y-3">
      <div className={SHEET}>
        {thumbs.has(notice.id) ? (
          <Image
            src={`/thumbs/${notice.id}.webp`}
            width={THUMB.width}
            height={THUMB.height}
            alt={p.picture(label)}
            unoptimized
            preload={first}
            className="h-full w-full bg-white object-cover object-top"
          />
        ) : (
          <DrawnPage />
        )}
      </div>
      <figcaption>
        <span className="flex items-center gap-2 text-lg font-semibold">
          <span className="text-found">
            <StatusMark shape="check" />
          </span>
          {label}
        </span>
        <span className="block text-base text-muted-foreground">
          {p.fileLine(
            notice.kind === "handbook" ? "handbook" : "annual",
            notice.schoolYear,
            notice.pdf?.pages ?? null,
          )}
        </span>
      </figcaption>
    </figure>
  );
}

/** How an empty page reads: a cross for "not found", a question mark for "can't tell" or "not checked", a check for a Found with no file to show. */
type EmptyTone = "missing" | "unknown" | "found";

const TONE: Record<EmptyTone, { box: string; mark: string; shape: "cross" | "question" | "check" }> = {
  missing: { box: "bg-card text-ink", mark: "text-ink", shape: "cross" },
  unknown: { box: "bg-unknown-bg text-unknown", mark: "text-unknown", shape: "question" },
  found: { box: "bg-found-bg text-found", mark: "text-found", shape: "check" },
};

function EmptyPage({
  text,
  label,
  detail,
  tone,
}: {
  text: string;
  label: string;
  detail: string;
  tone: EmptyTone;
}) {
  const t = TONE[tone];
  return (
    <figure className="space-y-3">
      <div
        className={`${SHEET} flex items-center justify-center p-4`}
        style={{ background: EMPTY_STRIPES }}
      >
        <p
          className={`rounded-md px-2 py-2 text-center font-serif text-base font-semibold leading-snug sm:px-3 sm:text-xl ${t.box}`}
        >
          {text}
        </p>
      </div>
      <figcaption>
        <span className="flex items-center gap-2 text-lg font-semibold">
          <span className={t.mark}>
            <StatusMark shape={t.shape} />
          </span>
          {label}
        </span>
        <span className="block text-base text-muted-foreground">{detail}</span>
      </figcaption>
    </figure>
  );
}

type NoticePairProps = {
  target: RequiredLanguage;
  english: Notice | null;
  thumbs: Set<string>;
  locale: Locale;
  first?: boolean;
};

/**
 * The English notice next to one required language, side by side (district page and home page).
 * Built only from stored data: the picture is the first page of the file I found; a missing file is an empty page.
 */
export function NoticePair({ target, english, thumbs, locale, first }: NoticePairProps) {
  const m = getMessages(locale);
  const p = m.district.parent;
  const verdict = target.finding?.verdict ?? null;
  const name = m.words.language(target.language);
  const inSentence = m.words.languageInSentence(target.language);
  const found = verdict === "Found" ? newest(target.notices) : null;
  // Every verdict gets its own words: an unchecked language is never shown as "not found", and a Found with no stored
  // file (a link-only Found) says Found instead of showing an empty "not found" page.
  const emptyText =
    verdict === "Not found online"
      ? p.notFound(inSentence)
      : verdict === "Can't tell"
        ? p.cantTell(inSentence)
        : verdict === "Found"
          ? target.finding?.evidenceBasis === "link-only"
            ? m.words.foundLinkOnly
            : m.words.verdict.Found
          : m.words.notCheckedYet;
  const emptyTone: EmptyTone = verdict === "Not found online" ? "missing" : verdict === "Found" ? "found" : "unknown";
  const detail = p.requiredAt(target.schools.length, THRESHOLD_PERCENT);

  return (
    <div className="grid grid-cols-2 gap-5 sm:gap-8">
      {english ? (
        <FilePage
          notice={english}
          label={p.english}
          thumbs={thumbs}
          locale={locale}
          first={first}
        />
      ) : (
        <EmptyPage
          text={p.noEnglish}
          label={p.english}
          detail=""
          tone="missing"
        />
      )}
      {found ? (
        <FilePage
          notice={found}
          label={name}
          thumbs={thumbs}
          locale={locale}
          first={first}
        />
      ) : (
        <EmptyPage
          text={emptyText}
          label={name}
          detail={detail}
          tone={emptyTone}
        />
      )}
    </div>
  );
}

type ParentViewProps = {
  required: RequiredLanguage[];
  english: Notice | null;
  thumbs: Set<string>;
  locale: Locale;
};

/** "What a parent gets": the two pages, what else is missing, and the way to the request letter. */
export function ParentView({
  required,
  english,
  thumbs,
  locale,
}: ParentViewProps) {
  const m = getMessages(locale);
  const p = m.district.parent;
  const target = pickOrder(required)[0];
  if (!target) return null;
  const inSentence = m.words.languageInSentence(target.language);
  const missing = target.finding?.verdict !== "Found";
  const others = required
    .filter((r) => r !== target && r.finding?.verdict === "Not found online")
    .map((r) => m.words.languageInSentence(r.language));
  const code = letterLangFor(target.language);

  return (
    <div className="space-y-5 rounded-lg bg-muted p-5 sm:p-8">
      <h3 className="text-2xl sm:text-3xl">
        {missing ? p.heading(inSentence) : p.headingFound}
      </h3>
      <div className="grid gap-6 md:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] md:items-center md:gap-10">
        <NoticePair target={target} english={english} thumbs={thumbs} locale={locale} />
        <div className="space-y-5">
          {others.length > 0 ? (
            <p className="text-lg">{p.alsoMissing(others.join(", "))}</p>
          ) : null}
          {missing ? (
            <p>
              <a
                href={code ? `?lang=${code}#do-heading` : "#do-heading"}
                className="inline-block rounded-md bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground no-underline hover:opacity-90"
              >
                {p.askFor(inSentence)}
              </a>
            </p>
          ) : null}
          <p className="max-w-[45ch] text-base text-muted-foreground">
            {p.otherWays}
          </p>
        </div>
      </div>
    </div>
  );
}
