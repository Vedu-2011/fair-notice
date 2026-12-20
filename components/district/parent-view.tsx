import { StatusMark } from "@/components/site/status-mark";
import { EmptySpace, PostedSheet } from "@/components/site/posted-sheet";
import type { RequiredLanguage } from "@/lib/data/derive";
import { letterLangFor } from "@/lib/content/request-letters";
import type { Locale } from "@/lib/i18n/locale";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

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

function FilePage({
  notice,
  label,
  thumbs,
  locale,
}: {
  notice: Notice;
  label: string;
  thumbs: Set<string>;
  locale: Locale;
}) {
  const p = getMessages(locale).district.parent;
  return (
    <figure className="space-y-4">
      {/* The real first page, taped up; plain paper with a "Found" label when I have no picture of it. */}
      <PostedSheet
        src={thumbs.has(notice.id) ? `/thumbs/${notice.id}.webp` : undefined}
        alt={thumbs.has(notice.id) ? p.picture(label) : undefined}
        sticker={thumbs.has(notice.id) ? undefined : { text: getMessages(locale).words.verdict.Found, tone: "found" }}
        tilt={-1.2}
      />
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

const TONE: Record<EmptyTone, { mark: string; shape: "cross" | "question" | "check" }> = {
  missing: { mark: "text-ink", shape: "cross" },
  unknown: { mark: "text-unknown", shape: "question" },
  found: { mark: "text-found", shape: "check" },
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
    <figure className="space-y-4">
      <EmptySpace sticker={{ text, tone }} surface="wall" />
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

type ParentViewProps = {
  required: RequiredLanguage[];
  english: Notice | null;
  thumbs: Set<string>;
  locale: Locale;
};

/**
 * "What a parent gets": the English notice next to the language a parent could not find, side by side.
 * Built only from stored data: the picture is the first page of the file I found; a missing file is an empty page.
 */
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
  const verdict = target.finding?.verdict ?? null;
  const name = m.words.language(target.language);
  const inSentence = m.words.languageInSentence(target.language);
  const found = verdict === "Found" ? newest(target.notices) : null;
  const missing = verdict !== "Found";
  const others = required
    .filter((r) => r !== target && r.finding?.verdict === "Not found online")
    .map((r) => m.words.languageInSentence(r.language));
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
  const code = letterLangFor(target.language);
  const detail = p.requiredAt(target.schools.length, THRESHOLD_PERCENT);

  return (
    <div className="space-y-6 rounded-[3px] bg-wall p-5 sm:p-8">
      <h3 className="text-2xl sm:text-3xl">
        {missing ? p.heading(inSentence) : p.headingFound}
      </h3>
      <div className="grid gap-6 md:grid-cols-[minmax(0,30rem)_minmax(0,1fr)] md:items-center md:gap-10">
        <div className="grid grid-cols-2 gap-5 sm:gap-8">
          {english ? (
            <FilePage
              notice={english}
              label={p.english}
              thumbs={thumbs}
              locale={locale}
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
        <div className="space-y-5">
          {others.length > 0 ? (
            <p className="text-lg">{p.alsoMissing(others.join(", "))}</p>
          ) : null}
          {missing ? (
            <p>
              <a
                href={code ? `?lang=${code}#do-heading` : "#do-heading"}
                className="inline-block rounded-[3px] bg-primary px-5 py-3 text-lg font-semibold text-primary-foreground no-underline shadow-[inset_0_-3px_0_var(--door-deep)] transition-colors hover:bg-door-deep active:translate-y-px"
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
