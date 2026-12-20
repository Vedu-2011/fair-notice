import Link from "next/link";
import { NoticeStage } from "@/components/home/notice-stage";
import { EmptySpace, PostedSheet, type SheetLabel } from "@/components/site/posted-sheet";
import type { RequiredLanguage } from "@/lib/data/derive";
import type { DoorView } from "@/lib/data/lead-story";
import { formatNumber } from "@/lib/content/format";
import { localePath, type Locale } from "@/lib/i18n/locale";
import { THRESHOLD_PERCENT, type Notice } from "@/lib/schema";
import { getMessages } from "@/messages";

/** At most this many required languages hang next to the English sheet; the rest are counted in words. */
const MAX_SHEETS = 3;
/** Small hand-taped angles, in degrees, one per sheet from the left. */
const TILTS = [-1.6, 1.2, -0.9, 1.7];

type Words = ReturnType<typeof getMessages>;

function newest(list: Notice[]): Notice | null {
  return [...list].sort((a, b) => (b.schoolYear ?? "").localeCompare(a.schoolYear ?? "") || a.id.localeCompare(b.id))[0] ?? null;
}

export function stickerFor(r: RequiredLanguage, w: Words["words"]): SheetLabel {
  const v = r.finding?.verdict;
  if (v === "Not found online") return { text: w.verdict[v], tone: "missing" };
  if (v === "Can't tell") return { text: w.verdict[v], tone: "unknown" };
  if (v === "Found") return { text: r.finding?.evidenceBasis === "link-only" ? w.foundLinkOnly : w.verdict.Found, tone: "found" };
  return { text: w.notCheckedYet, tone: "unknown" };
}

function Caption({ title, detail }: { title: string; detail: string }) {
  return (
    <p className="mt-4 leading-tight">
      <span className="block text-lg font-bold">{title}</span>
      {/* The file line and the school count stay for screen readers; the district page shows them to everyone. */}
      {detail ? <span className="sr-only">{detail}</span> : null}
    </p>
  );
}

/** One required language: its real first page when I found the notice and have a picture, else the empty space. */
function LanguageSheet({ r, thumbs, tilt, m }: { r: RequiredLanguage; thumbs: Set<string>; tilt: number; m: Words }) {
  const p = m.district.parent;
  const name = m.words.language(r.language);
  const file = r.finding?.verdict === "Found" ? newest(r.notices) : null;
  if (file) {
    const pic = thumbs.has(file.id);
    return (
      <>
        <PostedSheet src={pic ? `/thumbs/${file.id}.webp` : undefined} alt={pic ? p.picture(name) : undefined} sticker={pic ? undefined : stickerFor(r, m.words)} tilt={tilt} />
        <Caption title={name} detail={`${m.words.verdict.Found}. ${p.fileLine(file.kind === "handbook" ? "handbook" : "annual", file.schoolYear, file.pdf?.pages ?? null)}`} />
      </>
    );
  }
  return (
    <>
      <EmptySpace sticker={stickerFor(r, m.words)} surface="door" />
      <Caption title={name} detail={p.requiredAt(r.schools.length, THRESHOLD_PERCENT)} />
    </>
  );
}

/**
 * The home hero's artifact: one real district's door. The English notice hangs as its real first page; every language the
 * district owes hangs next to it, or is an empty dashed space with a red "Not found online" label. Above them, the count.
 */
export function Door({ door, thumbs, locale, stage = false }: { door: DoorView; thumbs: Set<string>; locale: Locale; stage?: boolean }) {
  const m = getMessages(locale);
  const p = m.district.parent;
  const h = m.home.door;
  const found = door.required.filter((r) => r.finding?.verdict === "Found").length;
  const shown = door.required.slice(0, MAX_SHEETS);
  const extra = door.required.length - shown.length;
  const english = door.english;
  const englishPic = english ? thumbs.has(english.id) : false;
  // The 3D notice's back pages: every language the law asks for, with what I found, in the same words as the stickers.
  const backs = door.required.map((r) => {
    const s = stickerFor(r, m.words);
    return { language: m.words.language(r.language), label: s.text, tone: s.tone };
  });
  const sheets = (
      <ul className={`grid gap-4 pt-3 sm:gap-7 ${shown.length >= 3 ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-3"}`}>
          <li className="pin" style={{ "--i": 4 } as React.CSSProperties}>
            {english ? (
              <>
                <PostedSheet src={englishPic ? `/thumbs/${english.id}.webp` : undefined} alt={englishPic ? p.picture(p.english) : undefined} sticker={englishPic ? undefined : { text: m.words.verdict.Found, tone: "found" }} tilt={TILTS[0]} />
                <Caption title={p.english} detail={p.fileLine(english.kind === "handbook" ? "handbook" : "annual", english.schoolYear, english.pdf?.pages ?? null)} />
              </>
            ) : (
              <>
                <EmptySpace sticker={{ text: m.words.verdict["Not found online"], tone: "missing" }} surface="door" />
                <Caption title={p.english} detail={p.noEnglish} />
              </>
            )}
          </li>
          {shown.map((r, i) => (
            <li key={r.language} className="pin" style={{ "--i": 5 + i } as React.CSSProperties}>
              <LanguageSheet r={r} thumbs={thumbs} tilt={TILTS[(i + 1) % TILTS.length]} m={m} />
            </li>
          ))}
        </ul>
  );
  return (
    <figure aria-labelledby="door-label" className="door-fig space-y-5 sm:space-y-7">
      <figcaption className="reveal space-y-2" style={{ "--i": 3 } as React.CSSProperties}>
        <p id="door-label" className="sr-only">{h.label(door.name)}</p>
        <p className="font-display text-2xl font-bold sm:text-3xl">
          <Link href={localePath(locale, `/district/${door.cds}`)} className="underline decoration-on-door/40 decoration-2 underline-offset-[6px] hover:decoration-on-door">
            {door.name}
          </Link>
        </p>
        <p className="grid grid-cols-[auto_minmax(0,1fr)] items-center gap-x-4 text-lg leading-snug sm:text-xl">
          <span className="placard-num font-display text-7xl font-extrabold leading-none sm:text-8xl">{formatNumber(found, locale)}</span>
          <span className="max-w-[22ch]">{m.district.answer.foundOf(door.required.length)}</span>
        </p>
      </figcaption>
      {stage ? (
        <NoticeStage frontSrc={english && englishPic ? `/thumbs/${english.id}.webp` : null} backs={backs}>
          {sheets}
        </NoticeStage>
      ) : (
        sheets
      )}
      {extra > 0 ? <p className="text-lg">{h.more(extra)}</p> : null}
      <p className="reveal text-base text-on-door-soft" style={{ "--i": 8 } as React.CSSProperties}>
        {h.caveat}{" "}
        <Link href={localePath(locale, "/method")} className="font-semibold text-on-door underline decoration-2 underline-offset-4">{h.howIGotThis}</Link>
      </p>
    </figure>
  );
}
