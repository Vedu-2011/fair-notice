import type { EvidenceBasis, Verdict } from "@/lib/schema";
import { cn } from "@/lib/utils";
import { StatusMark, type MarkShape } from "@/components/site/status-mark";
import type { Locale } from "@/lib/i18n/locale";
import { getMessages } from "@/messages";

// "Not found online" is the one status printed in solid ink: it is the finding the site exists to show.
const STYLE: Record<Verdict, { cls: string; mark: MarkShape }> = {
  Found: { cls: "bg-found-bg text-found", mark: "check" },
  "Not found online": { cls: "bg-ink text-white [--mark-cut:var(--ink)]", mark: "cross" },
  "Can't tell": { cls: "bg-unknown-bg text-unknown", mark: "question" },
};

/** The one badge shape every status uses (verdicts here, screen-reader results in access-badge.tsx). */
export const BADGE_BASE = "inline-flex items-center gap-2 rounded-sm px-2.5 py-0.5 font-semibold";

/** Said next to a link-only "Found" wherever there is room (English; Spanish is in messages/es/words.ts). */
export const LINK_ONLY_NOTE = getMessages("en").words.linkOnlyNote;

type Props = { verdict: Verdict | null; basis?: EvidenceBasis; className?: string; locale?: Locale };

/** The verdict word is always shown; color and shape only repeat it. A link-only Found says so in words. */
export function VerdictBadge({ verdict, basis, className, locale = "en" }: Props) {
  const w = getMessages(locale).words;
  if (!verdict) {
    return (
      <span className={cn(BADGE_BASE, "bg-muted text-muted-foreground", className)}>
        <StatusMark shape="dash" />
        {w.notCheckedYet}
      </span>
    );
  }
  const s = STYLE[verdict];
  return (
    <span className={cn(BADGE_BASE, s.cls, className)}>
      <StatusMark shape={s.mark} />
      {verdict === "Found" && basis === "link-only" ? w.foundLinkOnly : w.verdict[verdict]}
    </span>
  );
}
